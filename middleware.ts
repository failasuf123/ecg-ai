import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  console.log("🔥 Middleware running at:", request.nextUrl.pathname);

  const accessToken = request.cookies.get('access_token')?.value;
  const { pathname } = request.nextUrl;

  console.log('🧠 Middleware triggered for:', pathname);

  // Routes that require authentication
  const protectedRoutes = ['/dashboard', '/complete-profile', '/register-hospital'];
  const isProtectedRoute = protectedRoutes.some(route =>
    pathname.startsWith(route)
  );

  // Public routes
  const publicRoutes = ['/'];
  const isPublicRoute = publicRoutes.includes(pathname);

  // Redirect to login if accessing protected route without token
  if (isProtectedRoute && !accessToken) {
    const loginUrl = new URL('/', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect to dashboard if accessing public route with token
  if (isPublicRoute && accessToken) {
    const dashboardUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/:path*'], // ✅ pastikan semua path dicek middleware
};
