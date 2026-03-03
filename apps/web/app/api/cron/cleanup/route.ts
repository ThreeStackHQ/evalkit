import { NextRequest, NextResponse } from "next/server"

/**
 * GET /api/cron/cleanup
 *
 * Periodic cleanup job — protected by CRON_SECRET.
 * Schedule: Daily (configure in your deployment platform, e.g. Vercel Cron)
 *
 * TODO: Implement cleanup tasks:
 * 1. Delete eval_results older than 90 days for free-tier workspaces
 * 2. Delete failed eval_runs older than 30 days
 * 3. Expire old verification tokens
 * 4. Clean up orphaned alert_deliveries
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const authHeader = request.headers.get("authorization")
  const cronSecret = process.env["CRON_SECRET"]

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // TODO: Implement cleanup logic
  const result = {
    cleaned: {
      evalResults: 0,
      evalRuns: 0,
      verificationTokens: 0,
      alertDeliveries: 0,
    },
    ranAt: new Date().toISOString(),
  }

  return NextResponse.json(result, { status: 200 })
}
