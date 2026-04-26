'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { ProductFormData } from '@/lib/validators';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user as any).role !== 'ADMIN') {
    throw new Error('Unauthorized: Admin access required');
  }
  return session.user.id as string;
}

export async function getProductsAction(options?: {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  isActive?: boolean;
}) {
  try {
    await requireAdmin();

    const page = options?.page || 1;
    const limit = options?.limit || 20;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (options?.search) {
      where.OR = [
        { name: { contains: options.search, mode: 'insensitive' } },
        { brand: { contains: options.search, mode: 'insensitive' } },
        { sku: { contains: options.search, mode: 'insensitive' } },
      ];
    }

    if (options?.categoryId) {
      where.categoryId = options.categoryId;
    }

    if (options?.isActive !== undefined) {
      where.isActive = options.isActive;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          category: { select: { id: true, name: true } },
          images: { where: { isPrimary: true }, take: 1 },
          _count: { select: { orderItems: true } },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return { success: true, products, total, pages: Math.ceil(total / limit) };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getProductAction(id: string) {
  try {
    await requireAdmin();

    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true } },
        images: { orderBy: { isPrimary: 'desc' } },
        specs: true,
        tags: { include: { tag: true } },
      },
    });

    if (!product) {
      return { success: false, error: 'Product not found' };
    }

    return {
      success: true,
      product: {
        ...product,
        tags: product.tags.map((t) => t.tag.name),
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createProductAction(data: ProductFormData) {
  try {
    await requireAdmin();

    // Check if slug already exists
    const existingSlug = await prisma.product.findUnique({
      where: { slug: data.slug },
    });

    if (existingSlug) {
      return { success: false, error: 'A product with this slug already exists' };
    }

    // Check if SKU already exists (if provided)
    if (data.sku) {
      const existingSku = await prisma.product.findUnique({
        where: { sku: data.sku },
      });
      if (existingSku) {
        return { success: false, error: 'A product with this SKU already exists' };
      }
    }

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description || null,
        brand: data.brand || null,
        price: data.price,
        compareAtPrice: data.compareAtPrice || null,
        stock: data.stock,
        sku: data.sku || null,
        categoryId: data.categoryId,
        isFeatured: data.isFeatured,
        isActive: data.isActive,
        images: {
          create: data.images.map((img) => ({
            url: img.url,
            altText: img.altText || null,
            isPrimary: img.isPrimary,
          })),
        },
        specs: {
          create: data.specs.map((spec) => ({
            key: spec.key,
            value: spec.value,
          })),
        },
        tags: {
          create: data.tags.map((tagName) => ({
            tag: {
              connectOrCreate: {
                where: { name: tagName },
                create: { name: tagName },
              },
            },
          })),
        },
      },
    });

    revalidatePath('/products/manage');
    revalidatePath('/products');
    return { success: true, product };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateProductAction(id: string, data: ProductFormData) {
  try {
    await requireAdmin();

    // Check if slug already exists on another product
    const existingSlug = await prisma.product.findFirst({
      where: { slug: data.slug, NOT: { id } },
    });

    if (existingSlug) {
      return { success: false, error: 'A product with this slug already exists' };
    }

    // Check if SKU already exists on another product
    if (data.sku) {
      const existingSku = await prisma.product.findFirst({
        where: { sku: data.sku, NOT: { id } },
      });
      if (existingSku) {
        return { success: false, error: 'A product with this SKU already exists' };
      }
    }

    // Update product with transaction
    const product = await prisma.$transaction(async (tx) => {
      // Delete existing images, specs, and tag relations
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productSpec.deleteMany({ where: { productId: id } });
      await tx.productTag.deleteMany({ where: { productId: id } });

      // Update product
      return tx.product.update({
        where: { id },
        data: {
          name: data.name,
          slug: data.slug,
          description: data.description || null,
          brand: data.brand || null,
          price: data.price,
          compareAtPrice: data.compareAtPrice || null,
          stock: data.stock,
          sku: data.sku || null,
          categoryId: data.categoryId,
          isFeatured: data.isFeatured,
          isActive: data.isActive,
          images: {
            create: data.images.map((img) => ({
              url: img.url,
              altText: img.altText || null,
              isPrimary: img.isPrimary,
            })),
          },
          specs: {
            create: data.specs.map((spec) => ({
              key: spec.key,
              value: spec.value,
            })),
          },
          tags: {
            create: data.tags.map((tagName) => ({
              tag: {
                connectOrCreate: {
                  where: { name: tagName },
                  create: { name: tagName },
                },
              },
            })),
          },
        },
      });
    });

    revalidatePath('/products/manage');
    revalidatePath('/products');
    revalidatePath(`/products/${data.slug}`);
    return { success: true, product };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteProductAction(id: string) {
  try {
    await requireAdmin();

    // Check if product has been ordered
    const orderItems = await prisma.orderItem.count({
      where: { productId: id },
    });

    if (orderItems > 0) {
      // Soft delete - just mark as inactive
      await prisma.product.update({
        where: { id },
        data: { isActive: false },
      });
    } else {
      // Hard delete
      await prisma.product.delete({ where: { id } });
    }

    revalidatePath('/products/manage');
    revalidatePath('/products');
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}