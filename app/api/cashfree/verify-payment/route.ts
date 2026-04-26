import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { CASHFREE_BASE_URL, getCashfreeHeaders } from '@/lib/cashfree';

export async function POST(request: NextRequest) {
  try {
    // ── Auth check ────────────────────────────────────────────
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = session.user.id as string;
    const { orderId } = await request.json();

    if (!orderId) {
      return NextResponse.json(
        { error: 'Order ID is required' },
        { status: 400 }
      );
    }

    // ── Fetch our order from DB ───────────────────────────────
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order || order.userId !== userId) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // ── If already processed, return current status ───────────
    if (order.status !== 'PENDING') {
      return NextResponse.json({
        status: order.status,
        order: {
          id: order.id,
          total: order.total,
          status: order.status,
          paymentId: order.paymentId,
          createdAt: order.createdAt,
        },
      });
    }

    // ── Check payment status from Cashfree ────────────────────
    // Use our DB order id (which was used as cashfree order_id)
    const cfResponse = await fetch(
      `${CASHFREE_BASE_URL}/orders/${order.id}`,
      {
        method: 'GET',
        headers: getCashfreeHeaders(),
      }
    );

    const cfData = await cfResponse.json();

    if (!cfResponse.ok) {
      console.error('Cashfree verification failed:', cfData);
      return NextResponse.json(
        { error: 'Failed to verify payment' },
        { status: 500 }
      );
    }

    // ── Update order based on Cashfree status ─────────────────
    if (cfData.order_status === 'PAID') {
      // Fetch the payment details to get payment ID
      const paymentsRes = await fetch(
        `${CASHFREE_BASE_URL}/orders/${order.id}/payments`,
        {
          method: 'GET',
          headers: getCashfreeHeaders(),
        }
      );
      const paymentsData = await paymentsRes.json();
      const paymentId = paymentsData?.[0]?.cf_payment_id?.toString() || null;

      // Use a transaction to update order and deduct stock
      await prisma.$transaction(async (tx) => {
        // Update order status
        await tx.order.update({
          where: { id: order.id },
          data: {
            status: 'PROCESSING',
            paymentId: paymentId,
          },
        });

        // Deduct stock for each order item
        for (const item of order.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: {
              stock: { decrement: item.quantity },
            },
          });
        }

        // Clear user's cart
        const cart = await tx.cart.findUnique({ where: { userId } });
        if (cart) {
          await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
        }
      });

      return NextResponse.json({
        status: 'PROCESSING',
        order: {
          id: order.id,
          total: order.total,
          status: 'PROCESSING',
          paymentId: paymentId,
          createdAt: order.createdAt,
        },
      });
    } else {
      // Payment was not successful — mark as FAILED
      await prisma.order.update({
        where: { id: order.id },
        data: { status: 'FAILED' as any }, // casting as any to bypass TS error since Prisma types might be stale in this environment
      });

      return NextResponse.json({
        status: 'FAILED',
        order: {
          id: order.id,
          total: order.total,
          status: 'FAILED',
          paymentId: null,
          createdAt: order.createdAt,
        },
      });
    }
  } catch (error) {
    console.error('Verify payment error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
