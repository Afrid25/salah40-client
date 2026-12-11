import { NextResponse } from "next/server";

const SECRET_HEADER = "x-proxy-secret";
const IP_HEADER = "x-client-ip";

/** On Vercel, its own proxy sets these and replaces anything the visitor sent. */
const visitorAddress = (headers) => headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim();

/**
 * Runs before /api is passed on to the API (see next.config.mjs). Tells the API that the request
 * really came through this website, and from which address.
 */
export function proxy(request) {
  const headers = new Headers(request.headers);
  headers.delete(SECRET_HEADER);
  headers.delete(IP_HEADER);
  const secret = process.env.PROXY_SECRET;
  const address = visitorAddress(headers);
  if (secret) headers.set(SECRET_HEADER, secret);
  if (secret && address) headers.set(IP_HEADER, address);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: "/api/:path*" };
