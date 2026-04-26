import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { CASHFREE_BASE_URL, getCashfreeHeaders } from '@/lib/cashfree';

interface CartItemPayload {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export async function POST(request: NextRequest) {
  try {
    // ── Auth check ────────────────────────────────────────────
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'You must be logged in to place an order' },
        { status: 401 }
      );
    }

    const userId = session.user.id as string;
    const body = await request.json();
    const { amount, cartItems } = body as {
      amount: number;
      cartItems: CartItemPayload[];
    };

    if (!amount || amount <= 0 || !cartItems?.length) {
      return NextResponse.json(
        { error: 'Invalid order data' },
        { status: 400 }
      );
    }

    // ── Fetch user details for Cashfree ───────────────────────
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // ── Create a PENDING order in our DB first ────────────────
    const dbOrder = await prisma.order.create({
      data: {
        userId,
        total: amount,
        status: 'PENDING',
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            priceAtPurchase: item.price,
          })),
        },
      },
    });

    // ── Call Cashfree Create Order API ─────────────────────────
    const cashfreePayload = {
      order_id: dbOrder.id,
      order_amount: amount,
      order_currency: 'INR',
      customer_details: {
        customer_id: user.id,
        customer_name: user.name || 'Customer',
        customer_email: user.email,
        customer_phone: '9999999999', // placeholder for sandbox
      },
      order_meta: {
        return_url: `${process.env.NEXT_PUBLIC_BASE_URL}/payment/success?order_id=${dbOrder.id}`,
      },
    };

    const cfResponse = await fetch(`${CASHFREE_BASE_URL}/orders`, {
      method: 'POST',
      headers: getCashfreeHeaders(),
      body: JSON.stringify(cashfreePayload),
    });

    const cfData = await cfResponse.json();

    if (!cfResponse.ok) {
      // Clean up the pending order if Cashfree fails
      await prisma.order.delete({ where: { id: dbOrder.id } });
      console.error('Cashfree order creation failed:', cfData);
      return NextResponse.json(
        { error: 'Failed to create payment session' },
        { status: 500 }
      );
    }

    // ── Save cashfreeOrderId back to our order ────────────────
    await prisma.order.update({
      where: { id: dbOrder.id },
      data: { cashfreeOrderId: cfData.cf_order_id?.toString() } as any,
    });

    return NextResponse.json({
      paymentSessionId: cfData.payment_session_id,
      cfOrderId: cfData.cf_order_id,
      orderId: dbOrder.id,
    });
  } catch (error: any) {
    console.error('Create order error stack:', error.stack || error);
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    );
  }
}
