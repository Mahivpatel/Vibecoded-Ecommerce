'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/hooks/useCart';

export function CartIconBadge() {
  const { count } = useCart();

  return (
    <Link
      href="/cart"
      className="group flex items-center p-2 text-gray-600 hover:text-teal-600 transition-colors rounded-full hover:bg-gray-100 relative"
      aria-label="Shopping Cart"
    >
      <ShoppingCart className="h-6 w-6" />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-teal-600 text-[10px] font-bold text-white shadow-sm ring-2 ring-white animate-[scaleIn_0.2s_ease-out]">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}
