import { NextRequest, NextResponse } from "next/server";

const protectedRoutes = [
  "/questions",
  "/messages",
  "/leaderboard",
  "/users",
  "/profile",
  "/certificates",
  "/dashboard",
  "/events",
  "/settings",
  "/bookmarks",
  "/topics",
  "/instructor",
  "/admin",
];

const authRoutes = [
  "/login",
  "/register",
  "/verify-otp",
];

function isProtectedRoute(pathname: string) {
  return protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function isAuthRoute(pathname: string) {
  return authRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

export function proxy(request: NextRequest) {
  const token =
    request.cookies.get("cortex_access_token")?.value ||
    request.cookies.get("cortex_auth")?.value ||
    request.cookies.get("authjs.session-token")?.value ||
    request.cookies.get("__Secure-authjs.session-token")?.value ||
    request.cookies.get("next-auth.session-token")?.value ||
    request.cookies.get("__Secure-next-auth.session-token")?.value;

  const { pathname } = request.nextUrl;

  // If user has valid token and visits login/register/verify-otp, redirect to questions feed
  if (token && isAuthRoute(pathname)) {
    return NextResponse.redirect(new URL("/questions", request.url));
  }

  // If unauthenticated user accesses protected routes, redirect to login
  if (!token && isProtectedRoute(pathname)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|Logo.svg|Logo_Notext.svg).*)",
  ],
};
