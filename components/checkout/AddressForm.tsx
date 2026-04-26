'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { addressSchema, type AddressFormData } from '@/lib/validators';
import { MapPin } from 'lucide-react';

interface AddressFormProps {
  onSubmit: (data: AddressFormData) => void;
  defaultValues?: Partial<AddressFormData>;
  loading?: boolean;
}

export function AddressForm({ onSubmit, defaultValues, loading }: AddressFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      name: '',
      phone: '',
      address: '',
      city: '',
      zip: '',
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <div className="flex items-center gap-2 mb-2">
        <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-teal-50 text-teal-600">
          <MapPin className="h-4 w-4" />
        </div>
        <h2 className="text-lg font-bold text-gray-900">Shipping Address</h2>
      </div>

      {/* Full Name */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1.5">
          Full Name
        </label>
        <input
          id="name"
          type="text"
          placeholder="John Doe"
          {...register('name')}
          className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 ${
            errors.name
              ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
              : 'border-gray-200 focus:border-teal-400 focus:ring-teal-200'
          }`}
        />
        {errors.name && (
          <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
            <span className="inline-block h-1 w-1 rounded-full bg-red-500" />
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Phone */}
      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1.5">
          Phone Number
        </label>
        <input
          id="phone"
          type="tel"
          placeholder="+1 (555) 000-0000"
          {...register('phone')}
          className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 ${
            errors.phone
              ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
              : 'border-gray-200 focus:border-teal-400 focus:ring-teal-200'
          }`}
        />
        {errors.phone && (
          <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
            <span className="inline-block h-1 w-1 rounded-full bg-red-500" />
            {errors.phone.message}
          </p>
        )}
      </div>

      {/* Address */}
      <div>
        <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1.5">
          Street Address
        </label>
        <textarea
          id="address"
          rows={2}
          placeholder="123 Main Street, Apt 4B"
          {...register('address')}
          className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all resize-none focus:outline-none focus:ring-2 focus:ring-offset-1 ${
            errors.address
              ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
              : 'border-gray-200 focus:border-teal-400 focus:ring-teal-200'
          }`}
        />
        {errors.address && (
          <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
            <span className="inline-block h-1 w-1 rounded-full bg-red-500" />
            {errors.address.message}
          </p>
        )}
      </div>

      {/* City + ZIP (row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1.5">
            City
          </label>
          <input
            id="city"
            type="text"
            placeholder="New York"
            {...register('city')}
            className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 ${
              errors.city
                ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                : 'border-gray-200 focus:border-teal-400 focus:ring-teal-200'
            }`}
          />
          {errors.city && (
            <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
              <span className="inline-block h-1 w-1 rounded-full bg-red-500" />
              {errors.city.message}
            </p>
          )}
        </div>
        <div>
          <label htmlFor="zip" className="block text-sm font-medium text-gray-700 mb-1.5">
            ZIP Code
          </label>
          <input
            id="zip"
            type="text"
            placeholder="10001"
            {...register('zip')}
            className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 placeholder-gray-400 transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 ${
              errors.zip
                ? 'border-red-300 focus:border-red-400 focus:ring-red-200'
                : 'border-gray-200 focus:border-teal-400 focus:ring-teal-200'
            }`}
          />
          {errors.zip && (
            <p className="mt-1.5 text-xs text-red-500 flex items-center gap-1">
              <span className="inline-block h-1 w-1 rounded-full bg-red-500" />
              {errors.zip.message}
            </p>
          )}
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-teal-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-teal-700 hover:shadow-lg active:scale-[0.98] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {loading ? 'Saving...' : 'Continue to Payment'}
      </button>
    </form>
  );
}
