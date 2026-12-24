import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";
import { readToken } from "@/lib/tokens";

/** Early redirect only. Every admin page, action and API route also checks the session itself. */
export async function proxy(request: NextRequest) {
  const session = await readToken("admin-session", request.cookies.get(SESSION_COOKIE)?.value);
  return session ? NextResponse.next() : NextResponse.redirect(new URL("/admin", request.url));
}
export const config = { matcher: ["/admin/:path+"] };
