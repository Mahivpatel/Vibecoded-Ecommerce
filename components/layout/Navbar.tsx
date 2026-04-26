import Link from 'next/link';
import { SearchBar } from '@/components/search/SearchBar';
import { User } from 'lucide-react';
import { auth } from '@/auth';
import { CartIconBadge } from '@/components/layout/CartIconBadge';
import { SignOutButton } from '@/components/layout/SignOutButton';

export async function Navbar() {
  const session = await auth();
  const user = session?.user;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="text-2xl font-black tracking-tighter text-blue-400 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-600 text-white font-bold text-xl">
                E
              </div>
              <span>Tech<span className="text-teal-500">Nexus</span></span>
            </Link>
          </div>

          {/* Search Bar (Center) */}
          <div className="flex-1 max-w-2xl px-6 hidden sm:flex justify-center">
            <SearchBar />
          </div>

          {/* Right Navigation */}
          <div className="flex items-center gap-4 sm:gap-6 text-sm font-medium">
            <Link href="/products" className="text-gray-600 hover:text-teal-600 transition-colors hidden md:block">
              Products
            </Link>

            {/* Account Dropdown */}
            <div className="relative group">
              <button 
                className="flex items-center justify-center p-2 text-gray-600 hover:text-teal-600 transition-colors rounded-full hover:bg-gray-100"
                aria-label="User Account"
              >
                <User className="h-6 w-6" />
              </button>
              
              {/* Dropdown Menu */}
              <div className="invisible group-hover:visible focus-within:visible opacity-0 group-hover:opacity-100 focus-within:opacity-100 absolute right-0 mt-1 w-48 origin-top-right rounded-xl bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 transition-all duration-200 ease-out z-50 transform translate-y-1 group-hover:translate-y-0">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user ? `Hi, ${user.name || 'User'}` : 'Welcome'}
                  </p>
                  {user && (
                    <p className="text-xs text-gray-500 truncate mt-1">
                      {user.email}
                    </p>
                  )}
                </div>
                
                {user ? (
                  <div className="py-1">
                    <Link href="/profile" className="block px-4 py-2 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700">
                      My Profile
                    </Link>
                    <Link href="/my-orders" className="block px-4 py-2 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700">
                      My Orders
                    </Link>
                    {(user as any).role === 'ADMIN' && (
                      <Link href="/dashboard" className="block px-4 py-2 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700">
                        Admin Dashboard
                      </Link>
                    )}
                    <SignOutButton />
                  </div>
                ) : (
                  <div className="py-1">
                    <Link href="/login" className="block px-4 py-2 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700">
                      Sign in
                    </Link>
                    <Link href="/signup" className="block px-4 py-2 text-sm text-gray-700 hover:bg-teal-50 hover:text-teal-700">
                      Create account
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Cart Header */}
            <CartIconBadge />

            {/* Mobile Menu Button */}
            <button className="sm:hidden p-2 text-gray-600 hover:text-teal-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Search Bar */}
      <div className="sm:hidden px-4 pb-3">
        <SearchBar />
      </div>
    </nav>
  );
}
