import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function needsSessionRefresh(pathname: string) {
  if (
    pathname === "/" ||
    pathname === "/about" ||
    pathname === "/script" ||
    pathname.startsWith("/script/") ||
    pathname === "/rehearsal" ||
    pathname.startsWith("/rehearsal/") ||
    pathname === "/shows" ||
    pathname === "/personality" ||
    pathname === "/characters" ||
    pathname.startsWith("/characters/") ||
    pathname === "/cast" ||
    pathname === "/lyrics" ||
    pathname.startsWith("/lyrics/") ||
    pathname === "/privacy"
  ) {
    return false;
  }
  return true;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get("host") || "";
  const canonicalSite = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  // Keep auth/email callbacks on the custom domain, not ephemeral Netlify deploy hosts.
  if (
    canonicalSite &&
    host.endsWith(".netlify.app") &&
    !canonicalSite.includes(".netlify.app")
  ) {
    const target = new URL(
      `${pathname}${request.nextUrl.search}`,
      canonicalSite
    );
    return NextResponse.redirect(target, 308);
  }
  const allowedAdminPaths = new Set([
    "/admin/online-orders",
    "/admin/online-orders/export",
    "/admin/online-accounts",
    "/admin/online-checkin",
    "/admin/campus-booking",
  ]);
  if (pathname.startsWith("/admin") && !allowedAdminPaths.has(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/online-orders";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (!needsSessionRefresh(pathname)) {
    return NextResponse.next({ request });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: [
    // 静态资源（含 fonts-traditional.css）不走 Auth 刷新，避免切繁体时样式请求被拖慢
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|ttf|otf|woff2?)$).*)",
  ],
};
