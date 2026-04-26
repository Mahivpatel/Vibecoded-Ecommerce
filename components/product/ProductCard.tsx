import Link from 'next/link';

export function ProductCard({ product }: { product: any }) {
  const primaryImage = product.images?.[0]?.url || 'https://images.unsplash.com/photo-1587202372545-5d9e56360c77?w=500&q=80';
  
  return (
    <Link href={`/products/${product.slug}`} className="group">
      <div className="relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition-all duration-300 hover:shadow-xl hover:ring-teal-500/50 hover:-translate-y-1 h-[400px] flex flex-col">
        
        {/* Product Image Section */}
        <div className="relative h-56 w-full overflow-hidden bg-gray-100 flex-shrink-0">
          <img 
            src={primaryImage} 
            alt={product.name} 
            className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
          />
          
          {/* Tags Overlay */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="inline-flex items-center px-2 py-1 text-xs font-bold tracking-wide text-red-700 bg-red-100 rounded-md">
                SALE
              </span>
            )}
          </div>
        </div>

        {/* Product Info Section */}
        <div className="p-4 flex flex-col flex-grow justify-between">
          <div>
            <h3 className="text-xs text-gray-500 font-medium mb-1 uppercase tracking-wider">
              {product.brand}
            </h3>
            <h2 className="text-sm font-semibold text-blue-400 line-clamp-2 leading-snug group-hover:text-teal-600 transition-colors">
              {product.name}
            </h2>
          </div>
          
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-blue-400">
                ₹{product.price.toFixed(2)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-xs text-gray-400 line-through">
                  ₹{product.compareAtPrice.toFixed(2)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
