import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import Image from 'next/image';

export async function CategoryTiles() {
  // Fetch top-level categories that have images
  const categories = await prisma.category.findMany({
    where: { 
      parentId: null,
      imageUrl: { not: null }
    },
    take: 3,
  });

  if (categories.length === 0) return null;

  return (
    <section className="py-20 w-full">
      <div className="flex flex-col items-center mb-12 text-center">
        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-lightblue-900 mb-4">
          Shop by Category
        </h2>
        <div className="h-1 w-20 bg-teal-500 rounded-full"></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        {categories.map((category: any) => (
          <Link 
            key={category.id} 
            href={`/products?category=${category.slug}`}
            className="group relative h-[350px] sm:h-[400px] w-full rounded-2xl overflow-hidden block shadow-lg cursor-pointer transform transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl"
          >
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
              {/* Note: Using standard img for now to avoid next/image domain config issues with Unsplash */}
              <img 
                src={category.imageUrl!} 
                alt={category.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            </div>
            
            {/* Gradient Overlay for Text Readability */}
            <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300" />
            
            {/* Content */}
            <div className="absolute inset-0 z-20 p-8 flex flex-col justify-end items-start">
              <span className="px-3 py-1 mb-3 text-xs font-semibold tracking-wider text-teal-300 uppercase bg-teal-900/40 backdrop-blur-md rounded-full border border-teal-500/30">
                Explore
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2 transform transition-transform duration-300 group-hover:translate-x-2">
                {category.name}
              </h3>
              <div className="flex items-center text-white/80 font-medium text-sm transform transition-all duration-300 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0">
                View Collection 
                <svg className="w-4 h-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
