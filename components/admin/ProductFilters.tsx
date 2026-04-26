'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useTransition, useRef } from 'react';

interface ProductFiltersProps {
  initialSearch: string;
  initialCategory: string;
  categories: { id: string; name: string }[];
}

export function ProductFilters({ initialSearch, initialCategory, categories }: ProductFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSearch = (value: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      params.set('page', '1');
      if (value) {
        params.set('search', value);
      } else {
        params.delete('search');
      }
      startTransition(() => {
        router.replace(`${pathname}?${params.toString()}`);
      });
    }, 400); // 400ms debounce
  };

  const handleCategory = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', '1');
    if (e.target.value) {
      params.set('category', e.target.value);
    } else {
      params.delete('category');
    }
    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`);
    });
  };

  return (
    <div className={`flex flex-wrap gap-4 ${isPending ? 'opacity-70 pointer-events-none' : ''}`}>
      {/* Search */}
      <div className="flex-1 min-w-[200px]">
        <input
          type="text"
          placeholder="Search products..."
          defaultValue={initialSearch}
          onChange={(e) => handleSearch(e.target.value)}
          className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none"
        />
      </div>

      {/* Category Filter */}
      <div className="w-48">
        <select
          defaultValue={initialCategory}
          onChange={handleCategory}
          className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-teal-200 focus:border-teal-500 outline-none bg-white"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
