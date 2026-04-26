'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { productSchema } from '@/lib/validators';
import { useTransition, useState } from 'react';
import { createProductAction, updateProductAction } from '@/actions/adminProducts';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, X } from 'lucide-react';

// Infer the form type from the schema with proper overrides
type ProductFormData = z.infer<typeof productSchema>;

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  brand: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sku: string | null;
  categoryId: string;
  isFeatured: boolean;
  isActive: boolean;
  images: { url: string; altText: string | null; isPrimary: boolean }[];
  specs: { key: string; value: string }[];
  tags: string[];
}

interface ProductFormProps {
  product?: Product;
  categories: Category[];
}

export function ProductForm({ product, categories }: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema) as any,
    defaultValues: {
      name: product?.name || '',
      slug: product?.slug || '',
      description: product?.description || '',
      brand: product?.brand || '',
      price: product?.price || 0,
      compareAtPrice: product?.compareAtPrice || null,
      stock: product?.stock || 0,
      sku: product?.sku || '',
      categoryId: product?.categoryId || '',
      isFeatured: product?.isFeatured ?? false,
      isActive: product?.isActive ?? true,
      images: product?.images?.map(img => ({
        url: img.url,
        altText: img.altText || '',
        isPrimary: img.isPrimary,
      })) || [{ url: '', altText: '', isPrimary: true }],
      specs: product?.specs || [],
      tags: product?.tags || [],
    },
  });

  const {
    fields: imageFields,
    append: appendImage,
    remove: removeImage,
  } = useFieldArray({ control, name: 'images' });

  const {
    fields: specFields,
    append: appendSpec,
    remove: removeSpec,
  } = useFieldArray({ control, name: 'specs' });

  const tags = watch('tags');
  const name = watch('name');

  // Auto-generate slug from name
  const generateSlug = () => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    setValue('slug', slug);
  };

  const addTag = () => {
    const trimmedTag = tagInput.trim();
    if (trimmedTag && !tags?.includes(trimmedTag)) {
      setValue('tags', [...(tags || []), trimmedTag]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setValue('tags', (tags || []).filter((t) => t !== tagToRemove));
  };

  const onSubmit = (data: ProductFormData) => {
    setError(null);

    // Ensure at least one image is marked as primary
    if (data.images.length > 0 && !data.images.some((img) => img.isPrimary)) {
      data.images[0].isPrimary = true;
    }

    startTransition(async () => {
      const result = product
        ? await updateProductAction(product.id, data)
        : await createProductAction(data);

      if (result.success) {
        router.push('/products/manage');
        router.refresh();
      } else {
        setError(result.error || 'Something went wrong');
      }
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Basic Info */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Name *
            </label>
            <input
              type="text"
              id="name"
              {...register('name')}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none transition-all"
            />
            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-2">
              Slug *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                id="slug"
                {...register('slug')}
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none transition-all font-mono text-sm"
              />
              <button
                type="button"
                onClick={generateSlug}
                className="px-4 py-3 text-sm font-medium text-teal-600 bg-teal-50 border border-teal-200 rounded-xl hover:bg-teal-100 transition-colors"
              >
                Auto
              </button>
            </div>
            {errors.slug && <p className="mt-1 text-sm text-red-500">{errors.slug.message}</p>}
          </div>

          <div>
            <label htmlFor="brand" className="block text-sm font-medium text-gray-700 mb-2">
              Brand
            </label>
            <input
              type="text"
              id="brand"
              {...register('brand')}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none transition-all"
            />
            {errors.brand && <p className="mt-1 text-sm text-red-500">{errors.brand.message}</p>}
          </div>

          <div>
            <label htmlFor="sku" className="block text-sm font-medium text-gray-700 mb-2">
              SKU
            </label>
            <input
              type="text"
              id="sku"
              {...register('sku')}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none transition-all"
            />
            {errors.sku && <p className="mt-1 text-sm text-red-500">{errors.sku.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              {...register('description')}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none transition-all resize-none"
            />
            {errors.description && <p className="mt-1 text-sm text-red-500">{errors.description.message}</p>}
          </div>
        </div>
      </div>

      {/* Pricing & Inventory */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Pricing & Inventory</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
              Price (₹) *
            </label>
            <input
              type="number"
              id="price"
              step="0.01"
              {...register('price', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none transition-all"
            />
            {errors.price && <p className="mt-1 text-sm text-red-500">{errors.price.message}</p>}
          </div>

          <div>
            <label htmlFor="compareAtPrice" className="block text-sm font-medium text-gray-700 mb-2">
              Compare at Price (₹)
            </label>
            <input
              type="number"
              id="compareAtPrice"
              step="0.01"
              {...register('compareAtPrice', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none transition-all"
            />
            {errors.compareAtPrice && <p className="mt-1 text-sm text-red-500">{errors.compareAtPrice.message}</p>}
          </div>

          <div>
            <label htmlFor="stock" className="block text-sm font-medium text-gray-700 mb-2">
              Stock *
            </label>
            <input
              type="number"
              id="stock"
              {...register('stock', { valueAsNumber: true })}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none transition-all"
            />
            {errors.stock && <p className="mt-1 text-sm text-red-500">{errors.stock.message}</p>}
          </div>
        </div>
      </div>

      {/* Category & Status */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Category & Status</h2>
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              id="categoryId"
              {...register('categoryId')}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none transition-all bg-white"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="mt-1 text-sm text-red-500">{errors.categoryId.message}</p>}
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register('isFeatured')}
                className="w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
              />
              <span className="text-sm text-gray-700">Featured Product</span>
            </label>
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register('isActive')}
                className="w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
              />
              <span className="text-sm text-gray-700">Active (Visible in Store)</span>
            </label>
          </div>
        </div>
      </div>

      {/* Images */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Images</h2>
          <button
            type="button"
            onClick={() => appendImage({ url: '', altText: '', isPrimary: false })}
            className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-teal-600 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Image
          </button>
        </div>

        <div className="space-y-4">
          {imageFields.map((field, index) => (
            <div key={field.id} className="flex gap-4 items-start p-4 bg-gray-50 rounded-xl">
              <input
                type="radio"
                name="primaryImage"
                checked={watch(`images.${index}.isPrimary`)}
                onChange={() => {
                  // Set this image as primary and others as not primary
                  imageFields.forEach((_, i) => {
                    setValue(`images.${i}.isPrimary`, i === index);
                  });
                }}
                className="mt-3"
              />
              <div className="flex-1 grid gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">URL *</label>
                  <input
                    type="url"
                    {...register(`images.${index}.url`)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none text-sm"
                  />
                  {errors.images?.[index]?.url && (
                    <p className="mt-1 text-xs text-red-500">{errors.images[index]?.url?.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Alt Text</label>
                  <input
                    type="text"
                    {...register(`images.${index}.altText`)}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none text-sm"
                  />
                </div>
              </div>
              {imageFields.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm text-gray-500">Select the radio button to set the primary image</p>
      </div>

      {/* Specifications */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Specifications</h2>
          <button
            type="button"
            onClick={() => appendSpec({ key: '', value: '' })}
            className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-teal-600 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Spec
          </button>
        </div>

        <div className="space-y-3">
          {specFields.map((field, index) => (
            <div key={field.id} className="flex gap-4 items-center">
              <input
                type="text"
                placeholder="Key (e.g., Memory)"
                {...register(`specs.${index}.key`)}
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none text-sm"
              />
              <input
                type="text"
                placeholder="Value (e.g., 16GB)"
                {...register(`specs.${index}.value`)}
                className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => removeSpec(index)}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
          {specFields.length === 0 && (
            <p className="text-sm text-gray-500">No specifications added yet</p>
          )}
        </div>
      </div>

      {/* Tags */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Tags</h2>

        <div className="flex gap-2 mb-3">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addTag();
              }
            }}
            placeholder="Add a tag..."
            className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none text-sm"
          />
          <button
            type="button"
            onClick={addTag}
            className="px-4 py-2 text-sm font-medium text-teal-600 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors"
          >
            Add
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {(tags || []).map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="text-gray-400 hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {(tags || []).length === 0 && (
            <p className="text-sm text-gray-500">No tags added yet</p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4 pt-4">
        <button
          type="submit"
          disabled={isPending}
          className="px-6 py-3 bg-teal-600 text-white rounded-xl font-medium hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isPending ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/products/manage')}
          className="px-6 py-3 text-gray-600 hover:text-gray-900 font-medium transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}