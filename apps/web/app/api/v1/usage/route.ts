import { NextRequest, NextResponse } from "next/server"
import { eq, count } from "drizzle-orm"
import { db } from "@/lib/db"
import { getWorkspaceFromApiKey, PLAN_LIMITS } from "@/lib/apiAuth"
import { evalSuites } from "@evalkit/db"
import { getLlmUsageThisMonth, getRunsThisMonth, estimateCost } from "@/lib/usage"

export async function GET(req: NextRequest) {
  const auth = await getWorkspaceFromApiKey(req)
  if (!auth.ok) return auth.error

  const [{ value: suitesUsed }] = await db
    .select({ value: count() })
    .from(evalSuites)
    .where(eq(evalSuites.workspaceId, auth.workspace.id))

  const suitesLimit = PLAN_LIMITS[auth.workspace.plan].suites
  const runsThisMonth = await getRunsThisMonth(auth.workspace.id)
  const llmCallsThisMonth = await getLlmUsageThisMonth(auth.workspace.id)
  const estimatedCostUsd = estimateCost(llmCallsThisMonth)

  return NextResponse.json({
    plan: auth.workspace.plan,
    suitesUsed,
    suitesLimit: suitesLimit === Infinity ? null : suitesLimit,
    runsThisMonth,
    llmCallsThisMonth,
    estimatedCostUsd,
  })
}
