import { prisma } from '@/lib/prisma';
import { ProductCard } from '@/components/product/ProductCard';

export async function RelatedProducts({ 
  currentProductId, 
  categoryId 
}: { 
  currentProductId: string, 
  categoryId: string 
}) {
  const relatedProducts = await prisma.product.findMany({
    where: {
      categoryId: categoryId,
      id: { not: currentProductId },
      isActive: true,
    },
    include: {
      images: {
        where: { isPrimary: true },
        take: 1
      }
    },
    take: 4,
  });

  if (!relatedProducts || relatedProducts.length === 0) return null;

  return (
    <div className="mt-24 border-t border-gray-200 pt-16">
      <h2 className="text-2xl font-bold tracking-tight text-blue-400 mb-8">
        You Might Also Like
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {relatedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
