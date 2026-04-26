import { HeroBanner } from '@/components/home/HeroBanner';
import { CategoryTiles } from '@/components/home/CategoryTiles';
import { FeaturedProducts } from '@/components/home/FeaturedProducts';

export default function Home() {
  return (
    <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
      <HeroBanner />
      <CategoryTiles />
      {/* FeaturedProducts is an async component */}
      <FeaturedProducts />
    </div>
  );
}
