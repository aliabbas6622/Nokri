import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { updateSession } from './src/lib/supabase/proxy';

export async function middleware(request: NextRequest) {
  // Handle dev bypass for local development
  const devBypass = request.cookies.get('__nokri_dev_bypass')?.value === 'true';
  
  // List of public paths that don't require auth
  const publicPaths = ['/login', '/auth/callback'];
  const isPublicPath = publicPaths.some(path => request.nextUrl.pathname.startsWith(path));
  
  // If dev bypass is enabled, allow all access
  if (devBypass) {
    return NextResponse.next();
  }
  
  // For protected routes, ensure user is authenticated
  if (!isPublicPath) {
    return await updateSession(request);
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
