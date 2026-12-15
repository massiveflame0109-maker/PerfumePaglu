import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isAdminEmail } from './lib/admin-access';
import { getSupabaseEnv, isSupabaseConfigured } from './lib/supabase/env';

function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL('/login', request.url);
  loginUrl.searchParams.set('next', request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isAccountRoute = path === '/account' || path.startsWith('/account/');
  const isAdminRoute = path === '/admin' || path.startsWith('/admin/');

  if (!isSupabaseConfigured()) {
    return isAccountRoute || isAdminRoute
      ? redirectToLogin(request)
      : NextResponse.next({ request });
  }

  const { url, key } = getSupabaseEnv();
  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if ((isAccountRoute || isAdminRoute) && !user) {
    return redirectToLogin(request);
  }

  if (isAdminRoute && user) {
    if (!isAdminEmail(user.email)) {
      return NextResponse.redirect(new URL('/account?access=denied', request.url));
    }

    const { data: adminRole, error } = await supabase
      .from('user_roles')
      .select('user_id')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (error || !adminRole) {
      return NextResponse.redirect(new URL('/account?access=denied', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};