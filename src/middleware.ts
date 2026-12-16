import { NextResponse, type NextRequest } from "next/server";
import { parseRole, sessionCookie } from "@/lib/auth/session";

// Sends signed-out visitors of /owner/* to the login screen, and signed-in ones away from it.
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const role = parseRole(request.cookies.get(sessionCookie)?.value);
  const isLogin = pathname === "/owner/login";

  if (!role && !isLogin) {
    const url = new URL("/owner/login", request.url);
    if (pathname !== "/owner") url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if (role && isLogin) return NextResponse.redirect(new URL("/owner", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/owner", "/owner/:path*"] };
