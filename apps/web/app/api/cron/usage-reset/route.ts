import { NextRequest, NextResponse } from "next/server"
import { timingSafeEqual } from "crypto"
import { env } from "@/lib/env"

/**
 * Monthly usage reset cron endpoint.
 * Trigger via Vercel Cron or external scheduler on the 1st of each month.
 *
 * Authorization: Bearer <CRON_SECRET>
 */
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization")
  const secret = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : (req.nextUrl.searchParams.get("secret") ?? "")

  // Timing-safe comparison to prevent timing attacks
  const secretBytes = Buffer.from(secret)
  const expectedBytes = Buffer.from(env.CRON_SECRET)

  let isValid = false
  try {
    // Pad to same length for timingSafeEqual
    if (secretBytes.length === expectedBytes.length) {
      isValid = timingSafeEqual(secretBytes, expectedBytes)
    }
  } catch {
    isValid = false
  }

  if (!isValid) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Monthly reset logic:
  // Usage is tracked by reading eval_runs with startedAt >= start of month in real time.
  // A hard reset is not needed since we query by date range.
  // However, we log the reset event for auditing purposes.

  const resetAt = new Date().toISOString()
  console.log(`[EvalKit] Monthly usage reset triggered at ${resetAt}`)

  return NextResponse.json({
    ok: true,
    message: "Monthly usage counters will reset via date-range queries",
    resetAt,
  })
}
