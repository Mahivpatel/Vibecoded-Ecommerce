'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { OrderStatus } from '@prisma/client';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    throw new Error('Unauthorized: Admin access required');
  }
  return session.user.id as string;
}

export async function getOrdersAction(options?: {
  status?: OrderStatus;
  page?: number;
  limit?: number;
}) {
  try {
    await requireAdmin();

    const page = options?.page || 1;
    const limit = options?.limit || 20;
    const skip = (page - 1) * limit;

    const where = options?.status ? { status: options.status } : {};

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
          items: {
            include: {
              product: {
                select: { id: true, name: true, images: { where: { isPrimary: true } } },
              },
            },
          },
        },
      }),
      prisma.order.count({ where }),
    ]);

    return { success: true, orders, total, pages: Math.ceil(total / limit) };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateOrderStatusAction(orderId: string, status: OrderStatus) {
  try {
    await requireAdmin();

    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    revalidatePath('/orders');
    return { success: true, order };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getOrderStatsAction() {
  try {
    await requireAdmin();

    const stats = await prisma.order.groupBy({
      by: ['status'],
      _count: { status: true },
    });

    return { success: true, stats };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}