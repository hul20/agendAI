import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";

// A simple in-memory rate limiter.
// Note: On Vercel, this limits requests per-instance, not globally.
const requestCounts = new Map<string, { count: number; timestamp: number }>();

const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_MINUTE = 30;

export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // 1. Authentication Guard
  const isAuthRoute = path.startsWith("/api/auth") || path === "/login";
  const isPublicAsset = path.startsWith("/_next") || path === "/favicon.ico";

  if (!isAuthRoute && !isPublicAsset) {
    const token = request.cookies.get("agendai_session")?.value;
    const isValid = token ? await verifyToken(token) : false;

    if (!isValid) {
      if (path.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      } else {
        const loginUrl = new URL("/login", request.url);
        return NextResponse.redirect(loginUrl);
      }
    }
  }

  // 2. Rate Limiting for expensive API routes
  if (path === "/api/submit" || path === "/api/send" || path === "/api/revise") {
    const ip = request.headers.get("x-forwarded-for") || "unknown";
    const now = Date.now();
    const record = requestCounts.get(ip);

    if (!record) {
      requestCounts.set(ip, { count: 1, timestamp: now });
    } else {
      if (now - record.timestamp > RATE_LIMIT_WINDOW) {
        requestCounts.set(ip, { count: 1, timestamp: now });
      } else {
        record.count += 1;
        if (record.count > MAX_REQUESTS_PER_MINUTE) {
          return NextResponse.json(
            { error: "Too many requests. Please try again later." },
            { status: 429 }
          );
        }
      }
    }

    // Optional cleanup to prevent memory leaks in long-running instances
    if (Math.random() < 0.05) {
      for (const [key, val] of Array.from(requestCounts.entries())) {
        if (now - val.timestamp > RATE_LIMIT_WINDOW) {
          requestCounts.delete(key);
        }
      }
    }
  }

  // Allow the request to proceed and redirect root to /new
  if (path === "/") {
    return NextResponse.redirect(new URL("/new", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
