'use client';

import { useState,useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ShoppingBag, ChevronRight, LogIn } from 'lucide-react';
import { useCart } from '@/hooks/useCart';
import { AddressForm } from '@/components/checkout/AddressForm';
import { PaymentButton } from '@/components/checkout/PaymentButton';
import type { AddressFormData } from '@/lib/validators';

export default function CheckoutPage() {
  const { items, total, count, loading } = useCart();
  const { status } = useSession();
  const router = useRouter();
  const [addressData, setAddressData] = useState<AddressFormData | null>(null);
  const [step, setStep] = useState<'address' | 'review' | 'payment'>('address');
  const [paymentError, setPaymentError] = useState('');

  const shipping = total > 0 && total < 50 ? 5.99 : 0;
  const grandTotal = total + shipping;

  const handleAddressSubmit = (data: AddressFormData) => {
    setAddressData(data);
    setStep('review');
  };

  const handleProceedToPayment = () => {
    setPaymentError('');
    setStep('payment');
  };

  const handlePaymentSuccess = (orderId: string) => {
    router.push(`/payment/success?order_id=${orderId}`);
  };

  const handlePaymentError = (message: string) => {
    setPaymentError(message);
  };

  // ── Not logged in ─────────────────────────────────────────
  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 mb-6">
            <LogIn className="h-10 w-10 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Sign in to checkout</h1>
          <p className="text-gray-500 mb-8">You need to be logged in to place an order.</p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-teal-700 hover:shadow-lg transition-all"
          >
            <LogIn className="h-4 w-4" />
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  // ── Empty cart redirect ───────────────────────────────────
  if (!loading && items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 mb-6">
            <ShoppingBag className="h-10 w-10 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">No items to checkout</h1>
          <p className="text-gray-500 mb-8">Add items to your cart before proceeding to checkout.</p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-teal-700 hover:shadow-lg transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-sm text-gray-900 hover:text-teal-500 transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Cart
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Checkout</h1>

          {/* Step Indicator */}
          <div className="flex items-center gap-2 mt-4 text-sm">
            <span className={`font-semibold ${step === 'address' ? 'text-teal-500' : 'text-gray-900'}`}>
              Shipping
            </span>
            <ChevronRight className="h-4 w-4 text-gray-300" />
            <span className={`font-semibold ${step === 'review' ? 'text-teal-500' : 'text-gray-900'}`}>
              Review
            </span>
            <ChevronRight className="h-4 w-4 text-gray-300" />
            <span className={`font-semibold ${step === 'payment' ? 'text-teal-500' : 'text-gray-900'}`}>
              Payment
            </span>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Form / Review / Payment */}
          <div className="lg:col-span-2">
            {/* ── Address Step ──────────────────────────────── */}
            {step === 'address' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sm:p-8">
                <AddressForm onSubmit={handleAddressSubmit} defaultValues={addressData ?? undefined} />
              </div>
            )}

            {/* ── Review Step ──────────────────────────────── */}
            {step === 'review' && addressData && (
              <div className="space-y-6">
                {/* Address Summary */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-lg font-bold text-gray-900">Shipping Address</h2>
                    <button
                      onClick={() => setStep('address')}
                      className="text-sm font-medium text-teal-600 hover:text-teal-700"
                    >
                      Edit
                    </button>
                  </div>
                  <div className="text-sm text-gray-600 space-y-0.5">
                    <p className="font-medium text-gray-900">{addressData.name}</p>
                    <p>{addressData.address}</p>
                    <p>{addressData.city}, {addressData.zip}</p>
                    <p>{addressData.phone}</p>
                  </div>
                </div>

                {/* Items */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Order Items</h2>
                  <div className="divide-y divide-gray-100">
                    {items.map((item) => (
                      <div key={item.productId} className="flex items-center gap-4 py-3">
                        <div className="relative h-16 w-16 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className="object-cover"
                            sizes="64px"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold text-gray-900">
                          ₹{(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Proceed to Payment */}
                <button
                  className="w-full rounded-xl bg-teal-600 px-6 py-4 text-sm font-semibold text-white shadow-md hover:bg-teal-700 hover:shadow-lg active:scale-[0.98] transition-all duration-200"
                  onClick={handleProceedToPayment}
                >
                  Proceed to Payment — ₹{grandTotal.toFixed(2)}
                </button>
              </div>
            )}

            {/* ── Payment Step ─────────────────────────────── */}
            {step === 'payment' && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-bold text-gray-900">Payment</h2>
                    <button
                      onClick={() => setStep('review')}
                      className="text-sm font-medium text-teal-600 hover:text-teal-700"
                    >
                      Back to Review
                    </button>
                  </div>

                  <p className="text-sm text-gray-500 mb-6">
                    You will be redirected to Cashfree's secure payment page to complete your purchase.
                  </p>

                  {paymentError && (
                    <div className="mb-4 rounded-xl bg-red-50 border border-red-100 px-4 py-3 text-sm text-red-700">
                      {paymentError}
                    </div>
                  )}

                  <PaymentButton
                    amount={grandTotal}
                    cartItems={items.map((item) => ({
                      productId: item.productId,
                      name: item.name,
                      price: item.price,
                      quantity: item.quantity,
                    }))}
                    onSuccess={handlePaymentSuccess}
                    onError={handlePaymentError}
                  />

                  <p className="text-xs text-gray-400 text-center mt-4">
                    Secured by Cashfree Payments. You will be redirected to complete payment.
                  </p>
                </div>

                {/* Sandbox test info */}
                <div className="bg-amber-50 rounded-2xl border border-amber-100 p-4">
                  <p className="text-sm font-medium text-amber-800 mb-2">🧪 Sandbox Test Mode</p>
                  <div className="text-xs text-amber-700 space-y-1">
                    <p>Use these test credentials to simulate a payment:</p>
                    <p>Card: <span className="font-mono font-medium">4111 1111 1111 1111</span></p>
                    <p>Expiry: <span className="font-mono font-medium">12/25</span> &nbsp; CVV: <span className="font-mono font-medium">123</span></p>
                    <p>OTP: <span className="font-mono font-medium">123456</span></p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24 h-fit">
            <h2 className="text-lg font-bold text-gray-900 mb-5">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({count} {count === 1 ? 'item' : 'items'})</span>
                <span className="font-medium text-gray-900">₹{total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                {shipping === 0 ? (
                  <span className="font-medium text-emerald-600">Free</span>
                ) : (
                  <span className="font-medium text-gray-900">₹{shipping.toFixed(2)}</span>
                )}
              </div>
              <div className="border-t border-gray-100 pt-3">
                <div className="flex justify-between text-base font-bold text-gray-900">
                  <span>Total</span>
                  <span>₹{grandTotal.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Item thumbnails */}
            <div className="mt-5 pt-5 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-3">Items in order</p>
              <div className="flex flex-wrap gap-2">
                {items.map((item) => (
                  <div key={item.productId} className="relative h-12 w-12 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
