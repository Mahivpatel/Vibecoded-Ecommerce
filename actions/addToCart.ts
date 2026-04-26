'use server';

import { auth } from '@/auth';
import {
  addToDbCart,
  removeFromDbCart,
  updateDbCartQty,
  getDbCart,
  mergeGuestCartIntoDb,
  type GuestCartPayload,
} from '@/lib/cart';

// ─── Helper: get current user id ────────────────────────────────
async function requireUserId(): Promise<string> {
  const session = await auth();
  if (!session?.user?.id) throw new Error('Not authenticated');
  return session.user.id as string;
}

// ─── Add to Cart ────────────────────────────────────────────────
export async function addToCartAction(productId: string, quantity: number = 1) {
  try {
    const userId = await requireUserId();
    const cart = await addToDbCart(userId, productId, quantity);
    return { success: true, cart };
  } catch (error: any) {
    return { success: false, error: error.message ?? 'Failed to add item' };
  }
}

// ─── Remove from Cart ───────────────────────────────────────────
export async function removeFromCartAction(productId: string) {
  try {
    const userId = await requireUserId();
    const cart = await removeFromDbCart(userId, productId);
    return { success: true, cart };
  } catch (error: any) {
    return { success: false, error: error.message ?? 'Failed to remove item' };
  }
}

// ─── Update Quantity ────────────────────────────────────────────
export async function updateCartQtyAction(productId: string, quantity: number) {
  try {
    const userId = await requireUserId();
    const cart = await updateDbCartQty(userId, productId, quantity);
    return { success: true, cart };
  } catch (error: any) {
    return { success: false, error: error.message ?? 'Failed to update quantity' };
  }
}

// ─── Fetch Cart ─────────────────────────────────────────────────
export async function fetchCartAction() {
  try {
    const userId = await requireUserId();
    const cart = await getDbCart(userId);
    return { success: true, cart };
  } catch (error: any) {
    return { success: false, error: error.message ?? 'Failed to fetch cart' };
  }
}

// ─── Merge Guest Cart on Login ──────────────────────────────────
export async function mergeCartAction(guestItems: GuestCartPayload[]) {
  try {
    const userId = await requireUserId();
    const cart = await mergeGuestCartIntoDb(userId, guestItems);
    return { success: true, cart };
  } catch (error: any) {
    return { success: false, error: error.message ?? 'Failed to merge cart' };
  }
}
