'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, XCircle, Loader2, ShoppingBag, ArrowRight } from 'lucide-react';

type VerificationStatus = 'verifying' | 'success' | 'failed' | 'error';

interface OrderResult {
  id: string;
  total: number;
  status: string;
  paymentId: string | null;
  createdAt: string;
}

function PaymentVerificationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');
  const [status, setStatus] = useState<VerificationStatus>('verifying');
  const [order, setOrder] = useState<OrderResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) {
      setStatus('error');
      setError('No order ID found');
      return;
    }

    const verifyPayment = async () => {
      try {
        const res = await fetch('/api/cashfree/verify-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Verification failed');
        }

        if (data.status === 'PROCESSING' || data.status === 'SHIPPED' || data.status === 'DELIVERED') {
          setStatus('success');
          setOrder(data.order);
        } else {
          setStatus('failed');
          setOrder(data.order);
        }
      } catch (err: any) {
        setStatus('error');
        setError(err.message || 'Something went wrong');
      }
    };

    verifyPayment();
  }, [orderId]);

  return (
    <div className="max-w-md w-full">
      {/* ── Verifying ──────────────────────────────────────── */}
      {status === 'verifying' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 mb-6">
            <Loader2 className="h-8 w-8 text-teal-600 animate-spin" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Verifying Payment</h1>
          <p className="text-gray-500 text-sm">
            Please wait while we confirm your payment with Cashfree…
          </p>
        </div>
      )}

      {/* ── Success ────────────────────────────────────────── */}
      {status === 'success' && order && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 mb-6">
            <CheckCircle className="h-8 w-8 text-emerald-600" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
          <p className="text-gray-500 text-sm mb-6">
            Your order has been placed and is being processed.
          </p>

          <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Order ID</span>
              <span className="font-mono text-gray-900 text-xs">{order.id}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Amount</span>
              <span className="font-semibold text-gray-900">₹{order.total.toFixed(2)}</span>
            </div>
            {order.paymentId && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Payment ID</span>
                <span className="font-mono text-gray-900 text-xs">{order.paymentId}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Status</span>
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                Processing
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <Link
              href="/my-orders"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-teal-700 hover:shadow-lg transition-all"
            >
              <ShoppingBag className="h-4 w-4" />
              View My Orders
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 text-sm font-medium text-gray-600 hover:text-teal-600 transition-colors"
            >
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* ── Failed ─────────────────────────────────────────── */}
      {status === 'failed' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 mb-6">
            <XCircle className="h-8 w-8 text-red-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Payment Failed</h1>
          <p className="text-gray-500 text-sm mb-6">
            Your payment could not be completed. No amount has been charged.
          </p>

          <div className="flex flex-col gap-3">
            <Link
              href="/checkout"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-teal-700 hover:shadow-lg transition-all"
            >
              Try Again
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 text-sm font-medium text-gray-600 hover:text-teal-600 transition-colors"
            >
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}

      {/* ── Error ──────────────────────────────────────────── */}
      {status === 'error' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 mb-6">
            <XCircle className="h-8 w-8 text-amber-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Something Went Wrong</h1>
          <p className="text-gray-500 text-sm mb-6">{error}</p>

          <Link
            href="/my-orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-teal-700 hover:shadow-lg transition-all"
          >
            View My Orders
          </Link>
        </div>
      )}
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50/50 flex items-center justify-center px-4">
      <Suspense fallback={
        <div className="max-w-md w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-teal-50 mb-6">
            <Loader2 className="h-8 w-8 text-teal-600 animate-spin" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Loading Payment Status</h1>
          <p className="text-gray-500 text-sm">Please wait...</p>
        </div>
      }>
        <PaymentVerificationContent />
      </Suspense>
    </div>
  );
}
