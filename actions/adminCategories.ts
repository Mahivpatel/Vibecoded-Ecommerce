'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { CategoryFormData } from '@/lib/validators';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    throw new Error('Unauthorized: Admin access required');
  }
  return session.user.id as string;
}

export async function getCategoriesAction() {
  try {
    await requireAdmin();

    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { products: true } },
        parent: { select: { id: true, name: true } },
      },
    });

    return { success: true, categories };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getCategoryAction(id: string) {
  try {
    await requireAdmin();

    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        parent: { select: { id: true, name: true } },
      },
    });

    if (!category) {
      return { success: false, error: 'Category not found' };
    }

    return { success: true, category };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createCategoryAction(data: CategoryFormData) {
  try {
    await requireAdmin();

    // Check if slug already exists
    const existing = await prisma.category.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      return { success: false, error: 'A category with this slug already exists' };
    }

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug: data.slug,
        parentId: data.parentId || null,
        imageUrl: data.imageUrl || null,
      },
    });

    revalidatePath('/categories');
    revalidatePath('/products');
    return { success: true, category };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateCategoryAction(id: string, data: CategoryFormData) {
  try {
    await requireAdmin();

    // Check if slug already exists on another category
    const existing = await prisma.category.findFirst({
      where: { slug: data.slug, NOT: { id } },
    });

    if (existing) {
      return { success: false, error: 'A category with this slug already exists' };
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.slug,
        parentId: data.parentId || null,
        imageUrl: data.imageUrl || null,
      },
    });

    revalidatePath('/categories');
    revalidatePath('/products');
    return { success: true, category };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteCategoryAction(id: string) {
  try {
    await requireAdmin();

    // Check if category has products
    const productsCount = await prisma.product.count({
      where: { categoryId: id },
    });

    if (productsCount > 0) {
      return { success: false, error: 'Cannot delete category with products. Move or delete products first.' };
    }

    // Check if category has children
    const childrenCount = await prisma.category.count({
      where: { parentId: id },
    });

    if (childrenCount > 0) {
      return { success: false, error: 'Cannot delete category with subcategories. Delete subcategories first.' };
    }

    await prisma.category.delete({ where: { id } });

    revalidatePath('/categories');
    revalidatePath('/products');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}