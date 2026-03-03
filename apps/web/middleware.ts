import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Rate limiting stub — replace with Redis-backed implementation in production.
// Consider using @upstash/ratelimit or a custom sliding window counter.
const RATE_LIMIT_WINDOW_MS = 60_000 // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 100

// In-memory store (not suitable for production / multi-instance deployments)
const requestCounts = new Map<string, { count: number; resetAt: number }>()

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown"
  )
}

export function middleware(request: NextRequest): NextResponse {
  // Only rate-limit API routes
  if (request.nextUrl.pathname.startsWith("/api/v1/")) {
    const ip = getClientIp(request)
    const now = Date.now()
    const entry = requestCounts.get(ip)

    if (!entry || now > entry.resetAt) {
      requestCounts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS })
    } else {
      entry.count++
      if (entry.count > RATE_LIMIT_MAX_REQUESTS) {
        return NextResponse.json(
          { error: "Too many requests" },
          {
            status: 429,
            headers: {
              "Retry-After": String(Math.ceil((entry.resetAt - now) / 1000)),
              "X-RateLimit-Limit": String(RATE_LIMIT_MAX_REQUESTS),
              "X-RateLimit-Remaining": "0",
              "X-RateLimit-Reset": String(Math.ceil(entry.resetAt / 1000)),
            },
          }
        )
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/api/v1/:path*"],
}
