import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

/**
 * Next.js 16 Proxy (replaces deprecated "middleware" convention)
 * Runs on every request matching the `config.matcher` pattern.
 * Handles Supabase session refresh + /admin route protection.
 */
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all /admin routes.
     * Excludes: _next/static, _next/image, favicon.ico, and public assets.
     */
    '/admin/:path*',
  ],
};
