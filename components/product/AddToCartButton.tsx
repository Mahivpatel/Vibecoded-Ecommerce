'use client';

import { useState } from 'react';
import { ShoppingCart, Check, AlertTriangle } from 'lucide-react';
import { useCart } from '@/hooks/useCart';

interface AddToCartButtonProps {
  productId: string;
  name: string;
  price: number;
  image: string;
  stock: number;
}

export function AddToCartButton({ productId, name, price, image, stock }: AddToCartButtonProps) {
  const { addItem, loading } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const outOfStock = stock <= 0;

  const handleAdd = () => {
    if (outOfStock) return;
    addItem({ productId, name, price, image, stock, quantity: qty });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Stock indicator */}
      {outOfStock ? (
        <div className="flex items-center gap-2 text-sm text-red-600">
          <AlertTriangle className="h-4 w-4" />
          Out of stock
        </div>
      ) : stock <= 5 ? (
        <p className="text-sm text-amber-600 font-medium">Only {stock} left in stock</p>
      ) : (
        <p className="text-sm text-emerald-600 font-medium">In stock</p>
      )}

      {/* Quantity selector + Add to Cart */}
      <div className="flex items-center gap-3">
        {/* Quantity */}
        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1 || outOfStock}
            className="px-3 py-2.5 text-white-900 hover:bg-gray-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            −
          </button>
          <span className="px-4 py-2.5 text-sm font-semibold text-white-900 min-w-[3rem] text-center select-none border-x border-gray-200">
            {qty}
          </span>
          <button
            onClick={() => setQty((q) => Math.min(stock, q + 1))}
            disabled={qty >= stock || outOfStock}
            className="px-3 py-2.5 text-white-900 hover:bg-gray-500 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={handleAdd}
          disabled={loading || outOfStock || added}
          className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-semibold transition-all duration-200 shadow-sm ${
            added
              ? 'bg-emerald-600 text-white'
              : outOfStock
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-teal-600 text-white hover:bg-teal-700 hover:shadow-md active:scale-[0.98]'
          } disabled:cursor-not-allowed`}
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              Added!
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </>
          )}
        </button>
      </div>
    </div>
  );
}
