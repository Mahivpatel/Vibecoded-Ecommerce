import { auth } from '@/auth';
import { NextResponse } from 'next/server';

export default auth((req) => {
  const { nextUrl } = req;
  const session = req.auth;

  // Define protected admin routes
  const isAdminRoute =
    nextUrl.pathname.startsWith('/dashboard') ||
    (nextUrl.pathname.startsWith('/orders') && !nextUrl.pathname.startsWith('/my-orders')) ||
    nextUrl.pathname.startsWith('/products/new') ||
    nextUrl.pathname.startsWith('/products/edit') ||
    nextUrl.pathname.startsWith('/products/manage') ||
    nextUrl.pathname.startsWith('/categories');

  if (isAdminRoute) {
    // Not authenticated
    if (!session?.user) {
      return NextResponse.redirect(new URL('/login', nextUrl));
    }

    // Not admin role
    const userRole = (session.user as any).role;
    if (userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', nextUrl));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/orders/:path*',
    '/products/new/:path*',
    '/products/edit/:path*',
    '/products/manage/:path*',
    '/categories/:path*',
  ],
};