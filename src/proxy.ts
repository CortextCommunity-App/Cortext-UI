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
];

const publicOnlyRoutes = [
  "/",
  "/login",
  "/register",
];

const sessionCookieNames = [
  "authjs.session-token",
  "__Secure-authjs.session-token",
  "next-auth.session-token",  
  "__Secure-next-auth.session-token",
  "cortex_auth",
];

function isProtectedRoute(pathname: string) {
  return protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
}

function isPublicOnlyRoute(pathname: string) {
  return publicOnlyRoutes.includes(pathname);
}

function hasAuthSessionCookie(request: NextRequest) {
  const hasAuthJsCookie = sessionCookieNames.some(
    (cookieName) => request.cookies.get(cookieName)?.value,
  );
  const hasMockCookie = request.cookies.get("cortex_auth")?.value === "true";

  return hasAuthJsCookie || hasMockCookie;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isLoggedIn = hasAuthSessionCookie(request);

  if (!isLoggedIn && isProtectedRoute(pathname)) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(loginUrl);
  }

  if (isLoggedIn && isPublicOnlyRoute(pathname)) {
    return NextResponse.redirect(new URL("/questions", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/register",
    "/forgot-password",
    "/messages/:path*",
    "/leaderboard/:path*",
    "/users/:path*",
    "/questions/:path*",
    "/profile/:path*",
    "/certificates/:path*",
    "/dashboard/:path*",
    "/events/:path*",
  ],
};
