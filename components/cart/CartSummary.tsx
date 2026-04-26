'use client';

import Link from 'next/link';
import { ShoppingBag, ArrowRight } from 'lucide-react';

interface CartSummaryProps {
  subtotal: number;
  itemCount: number;
}

export function CartSummary({ subtotal, itemCount }: CartSummaryProps) {
  const shipping = subtotal > 0 && subtotal < 50 ? 5.99 : 0;
  const total = subtotal + shipping;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24">
      <h2 className="text-lg font-bold text-gray-900 mb-5">Order Summary</h2>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Subtotal ({itemCount} {itemCount === 1 ? 'item' : 'items'})</span>
          <span className="font-medium text-gray-900">₹{subtotal.toFixed(2)}</span>
        </div>

        <div className="flex justify-between text-gray-600">
          <span>Shipping</span>
          {shipping === 0 ? (
            <span className="font-medium text-emerald-600">Free</span>
          ) : (
            <span className="font-medium text-gray-900">₹{shipping.toFixed(2)}</span>
          )}
        </div>

        {subtotal > 0 && subtotal < 50 && (
          <p className="text-xs text-emerald-600 bg-emerald-50 rounded-lg px-3 py-2">
            Add ₹{(50 - subtotal).toFixed(2)} more for free shipping!
          </p>
        )}

        <div className="border-t border-gray-100 pt-3 mt-3">
          <div className="flex justify-between text-base font-bold text-gray-900">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <Link
        href="/checkout"
        className={`mt-6 w-full flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all duration-200 shadow-md hover:shadow-lg ${
          itemCount === 0
            ? 'bg-gray-200 text-gray-400 cursor-not-allowed pointer-events-none'
            : 'bg-teal-600 text-white hover:bg-teal-700 active:scale-[0.98]'
        }`}
      >
        <ShoppingBag className="h-4 w-4" />
        Proceed to Checkout
        <ArrowRight className="h-4 w-4" />
      </Link>

      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
        Secure checkout
      </div>
    </div>
  );
}
