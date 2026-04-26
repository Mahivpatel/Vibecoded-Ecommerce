import { prisma } from '@/lib/prisma';
import { ProductFilters } from '@/components/product/ProductFilters';
import { ProductGrid } from '@/components/product/ProductGrid';
import { Pagination } from '@/components/product/Pagination';
import { SortSelect } from '@/components/product/SortSelect';
import { Suspense } from 'react';

// Help Next.js cache the dynamic route properly
export const dynamic = 'force-dynamic';

export default async function ProductsPage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const searchParams = await props.searchParams;
  const { category, brand, minPrice, maxPrice, sort, q, page } = searchParams;
  
  const currentPage = page && typeof page === 'string' ? parseInt(page, 10) : 1;
  const limit = 12; // Items per page
  const skip = (currentPage - 1) * limit;

  // Build the Prisma where clause based on filters
  let whereClause: any = { isActive: true };

  // 1. Search Query
  if (q && typeof q === 'string') {
    whereClause.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { brand: { contains: q, mode: 'insensitive' } }
    ];
  }

  // 2. Category Filter
  if (category && typeof category === 'string') {
    whereClause.category = { slug: category };
  }

  // 3. Brand Filter
  if (brand) {
    whereClause.brand = { in: Array.isArray(brand) ? brand : [brand] };
  }

  // 4. Price Filter
  if (minPrice || maxPrice) {
    whereClause.price = {};
    if (minPrice && !isNaN(Number(minPrice))) {
      whereClause.price.gte = Number(minPrice);
    }
    if (maxPrice && !isNaN(Number(maxPrice))) {
      whereClause.price.lte = Number(maxPrice);
    }
  }

  // Determine sorting order
  let orderByClause: any = { createdAt: 'desc' }; // Default: newest
  if (sort === 'price_asc') {
    orderByClause = { price: 'asc' };
  } else if (sort === 'price_desc') {
    orderByClause = { price: 'desc' };
  }

  // Run queries in parallel
  const [products, totalProducts, categories, dbBrands] = await Promise.all([
    // Fetch products based on filters and sorting
    prisma.product.findMany({
      where: whereClause,
      include: {
        images: {
          where: { isPrimary: true },
          take: 1
        },
        category: true
      },
      orderBy: orderByClause,
      skip,
      take: limit
    }),
    
    // Get total count for pagination
    prisma.product.count({
      where: whereClause
    }),
    
    // Fetch categories for the sidebar
    prisma.category.findMany({
      orderBy: { name: 'asc' }
    }),
    
    // Fetch distinct brands for the sidebar
    prisma.product.findMany({
      where: { isActive: true },
      select: { brand: true },
      distinct: ['brand']
    })
  ]);

  const totalPages = Math.ceil(totalProducts / limit);

  // Clean up brands list
  const brands = dbBrands
    .map(b => b.brand)
    .filter((b): b is string => b !== null)
    .sort();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Page Header */}
      <div className="border-b border-gray-200 pb-5 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-blue-400 tracking-tight">
            {q ? `Search results for "${q}"` : 'All Products'}
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            {totalProducts > 0 
              ? `Showing ${(currentPage - 1) * limit + 1} to ${Math.min(currentPage * limit, totalProducts)} of ${totalProducts} ${totalProducts === 1 ? 'product' : 'products'}`
              : 'No products found'}
          </p>
        </div>
        <Suspense fallback={<div className="h-10 w-48 bg-gray-100 rounded-md animate-pulse"></div>}>
          <SortSelect />
        </Suspense>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* Sidebar Filters */}
        <div className="w-full lg:w-64 flex-shrink-0">
          <Suspense fallback={<div className="h-96 w-full bg-gray-50 rounded-lg animate-pulse"></div>}>
            <ProductFilters categories={categories} brands={brands} />
          </Suspense>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          <ProductGrid products={products} />
          {totalProducts > 0 && (
            <Pagination currentPage={currentPage} totalPages={totalPages} />
          )}
        </div>
      </div>
    </div>
  );
}
