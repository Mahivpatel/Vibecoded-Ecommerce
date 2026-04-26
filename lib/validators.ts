import { z } from 'zod';

export const addressSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be under 100 characters'),
  phone: z
    .string()
    .min(7, 'Phone number is too short')
    .max(20, 'Phone number is too long')
    .regex(/^[+]?[\d\s()-]+$/, 'Enter a valid phone number'),
  address: z
    .string()
    .min(5, 'Address must be at least 5 characters')
    .max(300, 'Address must be under 300 characters'),
  city: z
    .string()
    .min(2, 'City must be at least 2 characters')
    .max(100, 'City must be under 100 characters'),
  zip: z
    .string()
    .min(4, 'ZIP code must be at least 4 characters')
    .max(10, 'ZIP code must be under 10 characters')
    .regex(/^[a-zA-Z0-9\s-]+$/, 'Enter a valid ZIP code'),
});

export type AddressFormData = z.infer<typeof addressSchema>;

// Category Schema
export const categorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name must be under 100 characters'),
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters')
    .max(100, 'Slug must be under 100 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  parentId: z.string().optional().or(z.literal('')),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
});

export type CategoryFormData = z.infer<typeof categorySchema>;

// Product Schema
export const productSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(200, 'Name must be under 200 characters'),
  slug: z
    .string()
    .min(2, 'Slug must be at least 2 characters')
    .max(200, 'Slug must be under 200 characters')
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  description: z.string().max(2000, 'Description must be under 2000 characters').optional().or(z.literal('')),
  brand: z.string().max(100, 'Brand must be under 100 characters').optional().or(z.literal('')),
  price: z.number().min(0, 'Price must be 0 or greater'),
  compareAtPrice: z.number().min(0, 'Compare at price must be 0 or greater').optional().nullable(),
  stock: z.number().int('Stock must be a whole number').min(0, 'Stock must be 0 or greater'),
  sku: z.string().max(50, 'SKU must be under 50 characters').optional().or(z.literal('')),
  categoryId: z.string().min(1, 'Category is required'),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  images: z.array(
    z.object({
      url: z.string().url('Must be a valid URL'),
      altText: z.string().optional().or(z.literal('')),
      isPrimary: z.boolean(),
    })
  ),
  specs: z.array(
    z.object({
      key: z.string().min(1, 'Spec key is required'),
      value: z.string().min(1, 'Spec value is required'),
    })
  ),
  tags: z.array(z.string()),
});

export type ProductFormData = z.infer<typeof productSchema>;
