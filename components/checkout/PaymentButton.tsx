'use client';

import { useState } from 'react';
import { load } from '@cashfreepayments/cashfree-js';
import { Loader2, CreditCard } from 'lucide-react';

interface PaymentButtonProps {
  amount: number;
  cartItems: {
    productId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  onSuccess: (orderId: string) => void;
  onError: (message: string) => void;
}

export function PaymentButton({ amount, cartItems, onSuccess, onError }: PaymentButtonProps) {
  const [processing, setProcessing] = useState(false);

  const handlePayment = async () => {
    setProcessing(true);

    try {
      // ── Step 1: Create order on our backend ─────────────────
      const res = await fetch('/api/cashfree/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, cartItems }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create order');
      }

      const { paymentSessionId, orderId } = data;

      // ── Step 2: Load Cashfree SDK ───────────────────────────
      const cashfree = await load({ mode: 'sandbox' });

      // ── Step 3: Open Cashfree checkout ──────────────────────
      const checkoutOptions = {
        paymentSessionId,
        redirectTarget: '_self' as const,
      };

      cashfree.checkout(checkoutOptions).then(() => {
        // This fires if the checkout modal closes without redirect
        // The return_url redirect will handle success verification
        onSuccess(orderId);
      });
    } catch (err: any) {
      console.error('Payment error:', err);
      onError(err.message || 'Payment failed. Please try again.');
      setProcessing(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={processing}
      className="w-full rounded-xl bg-teal-600 px-6 py-4 text-sm font-semibold text-white shadow-md
                 hover:bg-teal-700 hover:shadow-lg active:scale-[0.98] transition-all duration-200
                 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-teal-600
                 flex items-center justify-center gap-2"
    >
      {processing ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Processing Payment…
        </>
      ) : (
        <>
          <CreditCard className="h-4 w-4" />
          Pay ₹{amount.toFixed(2)}
        </>
      )}
    </button>
  );
}
