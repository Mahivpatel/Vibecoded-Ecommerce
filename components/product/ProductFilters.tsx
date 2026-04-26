'use client';

import { useRouter, useSearchParams } from 'next/navigation';

export function ProductFilters({ 
  categories, 
  brands 
}: { 
  categories: any[], 
  brands: string[] 
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = searchParams.get('category');
  const currentBrands = searchParams.getAll('brand');
  const currentMinPrice = searchParams.get('minPrice');
  const currentMaxPrice = searchParams.get('maxPrice');

  const updateFilters = (key: string, value: string | null, isArray = false) => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (isArray) {
      if (value) {
        if (params.getAll(key).includes(value)) {
          // If it exists, remove it (we have to delete all and re-add the others)
          const allValues = params.getAll(key).filter(v => v !== value);
          params.delete(key);
          allValues.forEach(v => params.append(key, v));
        } else {
          // Add it
          params.append(key, value);
        }
      }
    } else {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    }

    // Reset pagination when filters change
    params.delete('page');

    router.push(`/products?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-8">
      {/* Categories */}
      <div>
        <h3 className="font-semibold text-blue-400 mb-4">Categories</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="radio" 
              name="category"
              className="text-teal-600 focus:ring-teal-500 rounded-full"
              checked={!currentCategory}
              onChange={() => updateFilters('category', null)}
            />
            <span className="text-sm text-gray-700">All Categories</span>
          </label>
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
              <input 
                type="radio" 
                name="category"
                className="text-teal-600 focus:ring-teal-500 rounded-full"
                checked={currentCategory === cat.slug}
                onChange={() => updateFilters('category', cat.slug)}
              />
              <span className="text-sm text-gray-700">{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="font-semibold text-blue-400 mb-4">Brands</h3>
        <div className="space-y-2">
          {brands.map((brand) => (
            <label key={brand} className="flex items-center gap-2 cursor-pointer">
              <input 
                type="checkbox" 
                className="text-teal-600 focus:ring-teal-500 rounded"
                checked={currentBrands.includes(brand)}
                onChange={() => updateFilters('brand', brand, true)}
              />
              <span className="text-sm text-gray-700">{brand}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="font-semibold text-blue-400 mb-4">Price</h3>
        <div className="flex items-center gap-2">
          <input 
            type="number" 
            placeholder="Min" 
            className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-teal-500 focus:border-teal-500"
            defaultValue={currentMinPrice || ''}
            onBlur={(e) => updateFilters('minPrice', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && updateFilters('minPrice', e.currentTarget.value)}
          />
          <span className="text-gray-500">-</span>
          <input 
            type="number" 
            placeholder="Max" 
            className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-teal-500 focus:border-teal-500"
            defaultValue={currentMaxPrice || ''}
            onBlur={(e) => updateFilters('maxPrice', e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && updateFilters('maxPrice', e.currentTarget.value)}
          />
        </div>
      </div>
      
      {/* Clear Filters */}
      {(currentCategory || currentBrands.length > 0 || currentMinPrice || currentMaxPrice) && (
        <button 
          onClick={() => router.push('/products')}
          className="w-full py-2 text-sm font-medium text-teal-700 bg-teal-50 rounded-md hover:bg-teal-100 transition-colors"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
}
