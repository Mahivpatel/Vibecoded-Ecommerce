'use client';

import Image from 'next/image';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart, type CartItem } from '@/hooks/useCart';

interface CartItemCardProps {
  item: CartItem;
}

export function CartItemCard({ item }: CartItemCardProps) {
  const { updateQuantity, removeItem, loading } = useCart();

  const lineTotal = item.price * item.quantity;
  const isLowStock = item.stock <= 3 && item.stock > 0;
  const isMaxed = item.quantity >= item.stock;

  return (
    <div className="group flex gap-4 sm:gap-6 p-4 sm:p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300">
      {/* Product Image */}
      <div className="relative h-24 w-24 sm:h-28 sm:w-28 flex-shrink-0 overflow-hidden rounded-xl bg-gray-50">
        <Image
          src={item.image}
          alt={item.name}
          fill
          className="object-cover"
          sizes="112px"
        />
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col justify-between min-w-0">
        <div className="flex justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-semibold text-gray-900 truncate">
              {item.name}
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              ₹{item.price.toFixed(2)} each
            </p>
            {isLowStock && (
              <p className="mt-1 text-xs font-medium text-amber-600">
                Only {item.stock} left in stock
              </p>
            )}
          </div>
          <p className="text-sm sm:text-base font-bold text-gray-900 whitespace-nowrap">
            ₹{lineTotal.toFixed(2)}
          </p>
        </div>

        {/* Quantity Controls */}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1 bg-gray-50 rounded-full p-1 border border-gray-200">
            <button
              onClick={() => updateQuantity(item.productId, item.quantity - 1)}
              disabled={loading || item.quantity <= 1}
              className="h-8 w-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-white hover:shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Decrease quantity"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-10 text-center text-sm font-semibold text-gray-900 select-none">
              {item.quantity}
            </span>
            <button
              onClick={() => updateQuantity(item.productId, item.quantity + 1)}
              disabled={loading || isMaxed}
              className="h-8 w-8 flex items-center justify-center rounded-full text-gray-600 hover:bg-white hover:shadow-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Increase quantity"
              title={isMaxed ? 'Maximum stock reached' : undefined}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            onClick={() => removeItem(item.productId)}
            disabled={loading}
            className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-red-500 transition-colors disabled:opacity-40"
            aria-label="Remove item"
          >
            <Trash2 className="h-4 w-4" />
            <span className="hidden sm:inline">Remove</span>
          </button>
        </div>
      </div>
    </div>
  );
}
