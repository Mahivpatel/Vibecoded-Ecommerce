import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { CategoryForm } from '@/components/admin/CategoryForm';

interface EditCategoryPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCategoryPage({ params }: EditCategoryPageProps) {
  const { id } = await params;

  const [category, categories] = await Promise.all([
    prisma.category.findUnique({
      where: { id },
      include: { parent: { select: { id: true, name: true } } },
    }),
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true },
    }),
  ]);

  if (!category) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Edit Category</h1>
        <p className="text-gray-500">Update category details</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <CategoryForm category={category} categories={categories} />
      </div>
    </div>
  );
}