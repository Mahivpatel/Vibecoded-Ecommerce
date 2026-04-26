'use client';

import { useTransition } from 'react';
import { OrderStatus } from '@prisma/client';
import { updateOrderStatusAction } from '@/actions/adminOrders';

interface OrderStatusSelectProps {
  orderId: string;
  currentStatus: OrderStatus;
}

const statusOptions: { value: OrderStatus; label: string; color: string }[] = [
  { value: 'PENDING', label: 'Pending', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
  { value: 'PROCESSING', label: 'Processing', color: 'bg-blue-50 text-blue-700 border-blue-200' },
  { value: 'SHIPPED', label: 'Shipped', color: 'bg-purple-50 text-purple-700 border-purple-200' },
  { value: 'DELIVERED', label: 'Delivered', color: 'bg-green-50 text-green-700 border-green-200' },
  { value: 'CANCELLED', label: 'Cancelled', color: 'bg-red-50 text-red-700 border-red-200' },
  { value: 'FAILED', label: 'Failed', color: 'bg-gray-50 text-gray-700 border-gray-200' },
];

export function OrderStatusSelect({ orderId, currentStatus }: OrderStatusSelectProps) {
  const [isPending, startTransition] = useTransition();

  const handleChange = (status: OrderStatus) => {
    startTransition(async () => {
      await updateOrderStatusAction(orderId, status);
    });
  };

  const currentOption = statusOptions.find((opt) => opt.value === currentStatus);

  return (
    <select
      value={currentStatus}
      onChange={(e) => handleChange(e.target.value as OrderStatus)}
      disabled={isPending}
      className={`text-sm font-medium rounded-lg border px-2 py-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50 ${
        currentOption?.color || ''
      }`}
    >
      {statusOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}