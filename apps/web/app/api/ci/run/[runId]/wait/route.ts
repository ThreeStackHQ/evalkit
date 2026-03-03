import { NextRequest, NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { verifyCiToken } from "@/lib/ciAuth"
import { evalRuns, evalSuites, evalCaseResults } from "@evalkit/db"

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function GET(
  req: NextRequest,
  { params }: { params: { runId: string } }
) {
  const auth = await verifyCiToken(req)
  if (!auth.ok) return auth.error

  const { searchParams } = new URL(req.url)
  const timeoutMs = Math.min(
    120_000,
    Math.max(1000, parseInt(searchParams.get("timeoutMs") ?? "60000", 10))
  )

  const deadline = Date.now() + timeoutMs

  while (Date.now() < deadline) {
    const [run] = await db
      .select()
      .from(evalRuns)
      .where(eq(evalRuns.id, params.runId))
      .limit(1)

    if (!run) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 })
    }

    // Verify ownership via suite
    const [suite] = await db
      .select()
      .from(evalSuites)
      .where(
        and(
          eq(evalSuites.id, run.suiteId),
          eq(evalSuites.workspaceId, auth.payload.workspaceId)
        )
      )
      .limit(1)

    if (!suite) {
      return NextResponse.json({ error: "Run not found" }, { status: 404 })
    }

    if (run.status !== "running" && run.status !== "pending") {
      // Run is complete — return results
      const results = await db
        .select()
        .from(evalCaseResults)
        .where(eq(evalCaseResults.runId, run.id))

      const failedCases = results
        .filter((r) => !r.passed)
        .map((r) => ({
          caseId: r.caseId,
          score: r.score,
          reasoning: r.reasoning ?? null,
        }))

      return NextResponse.json({
        passed: run.status === "passed",
        passRate: parseFloat(run.passRate ?? "0"),
        status: run.status,
        totalCases: run.totalCases,
        passedCases: run.passedCases,
        failedCases,
      })
    }

    // Still running — wait 2s before next poll
    await sleep(2000)
  }

  // Timeout reached
  return NextResponse.json(
    { error: "Timeout waiting for eval run to complete", runId: params.runId },
    { status: 408 }
  )
}
