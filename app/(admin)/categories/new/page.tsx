import { prisma } from '@/lib/prisma';
import { CategoryForm } from '@/components/admin/CategoryForm';

export default async function NewCategoryPage() {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, slug: true },
  });

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">New Category</h1>
        <p className="text-gray-500">Create a new product category</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <CategoryForm categories={categories} />
      </div>
    </div>
  );
}