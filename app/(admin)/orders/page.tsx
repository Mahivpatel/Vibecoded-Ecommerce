import { prisma } from '@/lib/prisma';
import { OrderStatusSelect } from '@/components/admin/OrderStatusSelect';
import { OrderStatus } from '@prisma/client';
import Link from 'next/link';

interface OrdersPageProps {
  searchParams: Promise<{ status?: string; page?: string }>;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const params = await searchParams;
  const statusFilter = params.status as OrderStatus | undefined;
  const page = parseInt(params.page || '1');
  const limit = 20;
  const skip = (page - 1) * limit;

  // Build where clause
  const where = statusFilter ? { status: statusFilter } : {};

  // Fetch orders and counts
  const [orders, total, statusCounts] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        items: {
          include: {
            product: {
              select: { id: true, name: true },
            },
          },
        },
      },
    }),
    prisma.order.count({ where }),
    prisma.order.groupBy({
      by: ['status'],
      _count: { status: true },
    }),
  ]);

  const pages = Math.ceil(total / limit);

  // Create status counts map
  const statusCountMap = Object.fromEntries(
    statusCounts.map((s) => [s.status, s._count.status])
  );

  const statusFilters: { value: OrderStatus | ''; label: string; count: number }[] = [
    { value: '', label: 'All Orders', count: Object.values(statusCountMap).reduce((a, b) => a + b, 0) },
    { value: 'PENDING', label: 'Pending', count: statusCountMap['PENDING'] || 0 },
    { value: 'PROCESSING', label: 'Processing', count: statusCountMap['PROCESSING'] || 0 },
    { value: 'SHIPPED', label: 'Shipped', count: statusCountMap['SHIPPED'] || 0 },
    { value: 'DELIVERED', label: 'Delivered', count: statusCountMap['DELIVERED'] || 0 },
    { value: 'CANCELLED', label: 'Cancelled', count: statusCountMap['CANCELLED'] || 0 },
    { value: 'FAILED', label: 'Failed', count: statusCountMap['FAILED'] || 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
        <p className="text-gray-500">Manage and track all customer orders</p>
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap gap-2">
        {statusFilters.map((filter) => (
          <Link
            key={filter.value}
            href={filter.value ? `/orders?status=${filter.value}` : '/orders'}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              (statusFilter || '') === filter.value
                ? 'bg-teal-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            {filter.label}
            <span className="ml-2 px-2 py-0.5 rounded-full bg-black/10 text-xs">
              {filter.count}
            </span>
          </Link>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {orders.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500">No orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Items
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-mono text-gray-600">
                        {order.id.slice(0, 8)}...
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {order.user.name || 'Guest'}
                      </div>
                      <div className="text-sm text-gray-500">{order.user.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-600">
                        {order.items.map((item, idx) => (
                          <div key={item.id}>
                            {item.product.name} × {item.quantity}
                            {idx < order.items.length - 1 && ', '}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ₹{order.total.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <OrderStatusSelect
                        orderId={order.id}
                        currentStatus={order.status}
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} orders
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={`/orders${statusFilter ? `?status=${statusFilter}` : ''}${page > 2 ? `&page=${page - 1}` : ''}`}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 bg-white border border-gray-200 rounded-lg"
                >
                  Previous
                </Link>
              )}
              {page < pages && (
                <Link
                  href={`/orders?${statusFilter ? `status=${statusFilter}&` : ''}page=${page + 1}`}
                  className="px-4 py-2 text-sm font-medium text-white bg-teal-600 hover:bg-teal-700 rounded-lg"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}