'use client';

import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useTransition } from 'react';
import { create } from 'zustand';
import { useGuestCartStore, type GuestCartItem } from '@/store/cart-store';
import {
  addToCartAction,
  removeFromCartAction,
  updateCartQtyAction,
  fetchCartAction,
  mergeCartAction,
} from '@/actions/addToCart';

// ─── Unified cart item shape ────────────────────────────────────
export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  stock: number;
}

// ─── Shared Zustand store for server (authenticated) cart ───────
// This ensures ALL components calling useCart() share the same state.
interface ServerCartState {
  items: CartItem[];
  hasFetched: boolean;
  hasMerged: boolean;
  setItems: (items: CartItem[]) => void;
  setHasFetched: (v: boolean) => void;
  setHasMerged: (v: boolean) => void;
  reset: () => void;
}

const useServerCartStore = create<ServerCartState>((set) => ({
  items: [],
  hasFetched: false,
  hasMerged: false,
  setItems: (items) => set({ items }),
  setHasFetched: (v) => set({ hasFetched: v }),
  setHasMerged: (v) => set({ hasMerged: v }),
  reset: () => set({ items: [], hasFetched: false, hasMerged: false }),
}));

// ─── Helper: parse server response into CartItem[] ──────────────
function parseServerCart(cart: any): CartItem[] {
  if (!cart?.items) return [];
  return cart.items.map((item: any) => ({
    productId: item.product.id,
    name: item.product.name,
    price: item.product.price,
    image: item.product.images?.[0]?.url ?? '/placeholder.png',
    quantity: item.quantity,
    stock: item.product.stock,
  }));
}

export function useCart() {
  const { data: session, status } = useSession();
  const isAuthenticated = status === 'authenticated';
  const isLoading = status === 'loading';

  const [isPending, startTransition] = useTransition();

  // ── Server cart (shared across all hook instances) ───────────
  const serverItems = useServerCartStore((s) => s.items);
  const setServerItems = useServerCartStore((s) => s.setItems);
  const hasFetched = useServerCartStore((s) => s.hasFetched);
  const setHasFetched = useServerCartStore((s) => s.setHasFetched);
  const hasMerged = useServerCartStore((s) => s.hasMerged);
  const setHasMerged = useServerCartStore((s) => s.setHasMerged);

  // ── Guest cart state ────────────────────────────────────────
  const guestItems = useGuestCartStore((s) => s.items);
  const guestAddItem = useGuestCartStore((s) => s.addItem);
  const guestRemoveItem = useGuestCartStore((s) => s.removeItem);
  const guestUpdateQty = useGuestCartStore((s) => s.updateQuantity);
  const guestClearCart = useGuestCartStore((s) => s.clearCart);
  const guestGetTotal = useGuestCartStore((s) => s.getTotal);
  const guestGetCount = useGuestCartStore((s) => s.getCount);

  // ── Reset server cart on logout ─────────────────────────────
  const resetServerCart = useServerCartStore((s) => s.reset);
  useEffect(() => {
    if (status === 'unauthenticated') {
      resetServerCart();
    }
  }, [status, resetServerCart]);

  // ── Fetch DB cart when authenticated ────────────────────────
  useEffect(() => {
    if (isAuthenticated && !hasFetched) {
      startTransition(async () => {
        const res = await fetchCartAction();
        if (res.success && res.cart) {
          setServerItems(parseServerCart(res.cart));
        }
        setHasFetched(true);
      });
    }
  }, [isAuthenticated, hasFetched, setServerItems, setHasFetched]);

  // ── Merge guest cart into DB on login ───────────────────────
  useEffect(() => {
    if (isAuthenticated && hasFetched && !hasMerged && guestItems.length > 0) {
      const payload = guestItems.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      }));

      startTransition(async () => {
        const res = await mergeCartAction(payload);
        if (res.success && res.cart) {
          setServerItems(parseServerCart(res.cart));
          guestClearCart();
        }
        setHasMerged(true);
      });
    } else if (isAuthenticated && hasFetched && !hasMerged) {
      setHasMerged(true);
    }
  }, [isAuthenticated, hasFetched, hasMerged, guestItems, guestClearCart, setServerItems, setHasMerged]);

  // ── Unified actions ─────────────────────────────────────────
  const addItem = useCallback(
    (item: Omit<GuestCartItem, 'quantity'> & { quantity?: number }) => {
      if (isAuthenticated) {
        startTransition(async () => {
          const res = await addToCartAction(item.productId, item.quantity ?? 1);
          if (res.success && res.cart) {
            setServerItems(parseServerCart(res.cart));
          }
        });
      } else {
        guestAddItem(item);
      }
    },
    [isAuthenticated, guestAddItem, setServerItems]
  );

  const removeItem = useCallback(
    (productId: string) => {
      if (isAuthenticated) {
        startTransition(async () => {
          const res = await removeFromCartAction(productId);
          if (res.success && res.cart) {
            setServerItems(parseServerCart(res.cart));
          }
        });
      } else {
        guestRemoveItem(productId);
      }
    },
    [isAuthenticated, guestRemoveItem, setServerItems]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      if (isAuthenticated) {
        // Optimistic update: immediately update the shared store
        setServerItems(
          serverItems.map((i) =>
            i.productId === productId ? { ...i, quantity: Math.min(quantity, i.stock) } : i
          )
        );
        startTransition(async () => {
          const res = await updateCartQtyAction(productId, quantity);
          if (res.success && res.cart) {
            setServerItems(parseServerCart(res.cart));
          }
        });
      } else {
        guestUpdateQty(productId, quantity);
      }
    },
    [isAuthenticated, guestUpdateQty, setServerItems, serverItems]
  );

  // ── Derived values ─────────────────────────────────────────
  const items: CartItem[] = isAuthenticated ? serverItems : guestItems;

  const total = isAuthenticated
    ? serverItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
    : guestGetTotal();

  const count = isAuthenticated
    ? serverItems.reduce((sum, i) => sum + i.quantity, 0)
    : guestGetCount();

  return {
    items,
    addItem,
    removeItem,
    updateQuantity,
    total,
    count,
    loading: isLoading || isPending,
    isAuthenticated,
  };
}
