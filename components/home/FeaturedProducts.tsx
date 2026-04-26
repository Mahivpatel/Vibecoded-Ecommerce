import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import Image from 'next/image';

export async function FeaturedProducts() {
  const products = await prisma.product.findMany({
    where: { 
      isFeatured: true,
      isActive: true,
    },
    include: {
      images: {
        where: { isPrimary: true },
        take: 1
      },
      category: true
    },
    take: 8,
    orderBy: { createdAt: 'desc' }
  });

  if (products.length === 0) return null;

  return (
    <section className="py-20 w-full bg-gray-50/50 rounded-3xl px-6 sm:px-12 my-12">
      <div className="flex flex-col items-center mb-16 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-blue-400 mb-4">
          Featured Products
        </h2>
        <div className="h-1 w-20 bg-teal-500 rounded-full mb-4"></div>
        <p className="text-gray-900 max-w-2xl text-xl">
          Handpicked favorites curated just for you,Discover our most popular pieces.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {products.map((product: any) => {
          const primaryImage = product.images[0]?.url || 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=500&q=80';
          
          return (
            <Link key={product.id} href={`/products/${product.slug}`} className="group">
              <div className="relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition-all duration-300 hover:shadow-xl hover:ring-teal-500/50 hover:-translate-y-1 h-[420px] flex flex-col">
                
                {/* Product Image Section */}
                <div className="relative h-64 w-full overflow-hidden bg-gray-100 flex-shrink-0">
                  <img 
                    src={primaryImage} 
                    alt={product.name} 
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  
                  {/* Tags Overlay */}
                  <div className="absolute top-3 left-3 flex flex-col gap-2">
                    {product.compareAtPrice && product.compareAtPrice > product.price && (
                      <span className="inline-flex items-center px-2 py-1 text-xs font-bold font-medium tracking-wide text-red-700 bg-red-100 rounded-md">
                        SALE
                      </span>
                    )}
                  </div>
                  
                  {/* Quick Add Button Overlay */}
                  <div className="absolute inset-x-0 bottom-[-50px] flex items-center justify-center transition-all duration-300 group-hover:bottom-4 opacity-0 group-hover:opacity-100 p-4">
                    <button className="w-full bg-white/95 backdrop-blur-sm text-black font-semibold py-3 rounded-xl shadow-lg border border-gray-200 hover:bg-black hover:text-white transition-colors duration-200">
                      Quick View
                    </button>
                  </div>
                </div>

                {/* Product Info Section */}
                <div className="p-5 flex flex-col flex-grow justify-between">
                  <div>
                    <h3 className="text-sm text-gray-500 font-medium mb-1">
                      {product.category.name}
                    </h3>
                    <h2 className="text-base font-semibold text-blue-400 line-clamp-2 leading-snug group-hover:text-teal-600 transition-colors">
                      {product.name}
                    </h2>
                  </div>
                  
                  <div className="mt-4 flex items-center gap-2">
                    <span className="text-lg font-bold text-blue-400">
                      Rs.{product.price.toFixed(2)}
                    </span>
                    {product.compareAtPrice && product.compareAtPrice > product.price && (
                      <span className="text-sm text-gray-400 line-through">
                        Rs.{product.compareAtPrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
      
      <div className="mt-16 text-center">
        <Link 
          href="/products" 
          className="inline-flex items-center justify-center px-8 py-3.5 text-base font-medium text-black transition-all border-2 border-black rounded-full hover:bg-black hover:text-white"
        >
          View All Products
        </Link>
      </div>
    </section>
  );
}
