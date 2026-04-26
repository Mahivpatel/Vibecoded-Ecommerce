import { prisma } from '@/lib/prisma';

// ─── Types ──────────────────────────────────────────────────────
export interface CartWithItems {
  id: string;
  items: CartItemWithProduct[];
}

export interface CartItemWithProduct {
  id: string;
  productId: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    price: number;
    stock: number;
    images: { url: string; altText: string | null }[];
  };
}

export interface GuestCartPayload {
  productId: string;
  quantity: number;
}

// ─── Helpers ────────────────────────────────────────────────────
const cartInclude = {
  items: {
    include: {
      product: {
        select: {
          id: true,
          name: true,
          price: true,
          stock: true,
          images: { where: { isPrimary: true }, select: { url: true, altText: true } },
        },
      },
    },
  },
} as const;

// ─── Get or create cart for authenticated user ──────────────────
export async function getOrCreateCart(userId: string) {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: cartInclude,
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: cartInclude,
    });
  }

  return cart;
}

// ─── Fetch cart ─────────────────────────────────────────────────
export async function getDbCart(userId: string): Promise<CartWithItems> {
  const cart = await getOrCreateCart(userId);
  return {
    id: cart.id,
    items: cart.items as CartItemWithProduct[],
  };
}

// ─── Stock validation ───────────────────────────────────────────
export async function validateStock(
  productId: string,
  requestedQty: number
): Promise<{ valid: boolean; available: number; maxQty: number }> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { stock: true },
  });

  if (!product) {
    return { valid: false, available: 0, maxQty: 0 };
  }

  return {
    valid: requestedQty <= product.stock,
    available: product.stock,
    maxQty: product.stock,
  };
}

// ─── Add item to DB cart ────────────────────────────────────────
export async function addToDbCart(userId: string, productId: string, qty: number) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findUnique({
      where: { id: productId },
      select: { stock: true },
    });

    if (!product) throw new Error('Product not found');
    if (product.stock <= 0) throw new Error('Product is out of stock');

    const cart = await tx.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });

    const existing = await tx.cartItem.findUnique({
      where: { cartId_productId: { cartId: cart.id, productId } },
    });

    const newQty = existing
      ? Math.min(existing.quantity + qty, product.stock)
      : Math.min(qty, product.stock);

    await tx.cartItem.upsert({
      where: { cartId_productId: { cartId: cart.id, productId } },
      create: { cartId: cart.id, productId, quantity: newQty },
      update: { quantity: newQty },
    });

    return tx.cart.findUnique({
      where: { id: cart.id },
      include: cartInclude,
    });
  });
}

// ─── Remove item from DB cart ───────────────────────────────────
export async function removeFromDbCart(userId: string, productId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) return null;

  await prisma.cartItem.deleteMany({
    where: { cartId: cart.id, productId },
  });

  return prisma.cart.findUnique({
    where: { id: cart.id },
    include: cartInclude,
  });
}

// ─── Update quantity in DB cart ─────────────────────────────────
export async function updateDbCartQty(userId: string, productId: string, quantity: number) {
  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({ where: { userId } });
    if (!cart) throw new Error('Cart not found');

    if (quantity <= 0) {
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id, productId },
      });
    } else {
      const product = await tx.product.findUnique({
        where: { id: productId },
        select: { stock: true },
      });
      if (!product) throw new Error('Product not found');

      const clampedQty = Math.min(quantity, product.stock);
      await tx.cartItem.update({
        where: { cartId_productId: { cartId: cart.id, productId } },
        data: { quantity: clampedQty },
      });
    }

    return tx.cart.findUnique({
      where: { id: cart.id },
      include: cartInclude,
    });
  });
}

// ─── Merge guest cart into DB cart ──────────────────────────────
export async function mergeGuestCartIntoDb(userId: string, guestItems: GuestCartPayload[]) {
  if (!guestItems.length) return getDbCart(userId);

  return prisma.$transaction(async (tx) => {
    const cart = await tx.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });

    for (const guest of guestItems) {
      const product = await tx.product.findUnique({
        where: { id: guest.productId },
        select: { stock: true },
      });
      if (!product || product.stock <= 0) continue;

      const existing = await tx.cartItem.findUnique({
        where: { cartId_productId: { cartId: cart.id, productId: guest.productId } },
      });

      const mergedQty = existing
        ? Math.min(existing.quantity + guest.quantity, product.stock)
        : Math.min(guest.quantity, product.stock);

      await tx.cartItem.upsert({
        where: { cartId_productId: { cartId: cart.id, productId: guest.productId } },
        create: { cartId: cart.id, productId: guest.productId, quantity: mergedQty },
        update: { quantity: mergedQty },
      });
    }

    const updated = await tx.cart.findUnique({
      where: { id: cart.id },
      include: cartInclude,
    });

    return {
      id: updated!.id,
      items: updated!.items as CartItemWithProduct[],
    };
  });
}
