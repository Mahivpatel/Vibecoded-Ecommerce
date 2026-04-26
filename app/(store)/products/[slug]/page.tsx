import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { ImageGallery } from '@/components/product/ImageGallery';
import { SpecTable } from '@/components/product/SpecTable';
import { RelatedProducts } from '@/components/product/RelatedProducts';
import { AddToCartButton } from '@/components/product/AddToCartButton';
import { Suspense } from 'react';

export default async function ProductDetailPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const product = await prisma.product.findUnique({
    where: { slug: params.slug },
    include: {
      images: true,
      specs: true,
      category: true,
      tags: { include: { tag: true } }
    }
  });

  if (!product || !product.isActive) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
        
        {/* Left Column: Images */}
        <div className="lg:max-w-lg lg:self-end w-full mb-10 lg:mb-0">
          <ImageGallery images={product.images} />
        </div>

        {/* Right Column: Product Info */}
        <div className="mt-10 px-4 sm:px-0 lg:mt-0 flex flex-col h-full">
          {/* Breadcrumbs / Category */}
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex items-center space-x-2 text-sm text-gray-400">
              <li>Products</li>
              <li>
                <svg width="16" height="20" viewBox="0 0 16 20" fill="currentColor" aria-hidden="true" className="h-5 w-4 text-gray-300">
                  <path d="M5.697 4.34L8.98 16.532h1.327L7.025 4.341H5.697z" />
                </svg>
              </li>
              <li className="font-medium text-gray-500 hover:text-blue-400 cursor-pointer">
                {product.category.name}
              </li>
            </ol>
          </nav>

          <h1 className="text-3xl font-extrabold tracking-tight text-blue-400 sm:text-4xl">
            {product.name}
          </h1>
          
          <h2 id="information-heading" className="sr-only">Product information</h2>
          <div className="mt-4 flex items-center gap-4">
            <p className="text-3xl text-blue-400 font-bold">₹{product.price.toFixed(2)}</p>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
               <p className="text-lg text-gray-500 line-through">₹{product.compareAtPrice.toFixed(2)}</p>
            )}
          </div>

          <div className="mt-6">
            <h3 className="sr-only">Description</h3>
            <p className="text-base text-gray-700 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Tags */}
          {product.tags && product.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map(pt => (
                 <span key={pt.tag.id} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-100 text-teal-800">
                   {pt.tag.name}
                 </span>
              ))}
            </div>
          )}

          {/* Add to Cart Actions */}
          <div className="mt-10 flex flex-col border-t border-gray-200 pt-10">
            <AddToCartButton
              productId={product.id}
              name={product.name}
              price={product.price}
              image={product.images.find(i => i.isPrimary)?.url ?? product.images[0]?.url ?? '/placeholder.png'}
              stock={product.stock}
            />
          </div>

          {/* Specifications */}
          <SpecTable specs={product.specs} />
          
        </div>
      </div>

      {/* Related Products */}
      <Suspense fallback={<div className="mt-24 h-96 w-full animate-pulse bg-gray-50 rounded-2xl"></div>}>
        <RelatedProducts currentProductId={product.id} categoryId={product.categoryId} />
      </Suspense>
    </div>
  );
}
