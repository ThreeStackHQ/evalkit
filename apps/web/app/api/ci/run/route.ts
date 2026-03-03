import { NextRequest, NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { verifyCiToken } from "@/lib/ciAuth"
import { evalSuites, evalRuns } from "@evalkit/db"
import { executeEvalRun } from "@/lib/runEval"

export async function POST(req: NextRequest) {
  const auth = await verifyCiToken(req)
  if (!auth.ok) return auth.error

  const body = await req.json() as {
    suiteId?: string
    cases?: Array<{ caseId: string; actualOutput: string }>
  }

  if (!body.suiteId || !body.cases || body.cases.length === 0) {
    return NextResponse.json(
      { error: "suiteId and cases are required" },
      { status: 400 }
    )
  }

  // Verify suite belongs to workspace
  const [suite] = await db
    .select()
    .from(evalSuites)
    .where(
      and(
        eq(evalSuites.id, body.suiteId),
        eq(evalSuites.workspaceId, auth.payload.workspaceId)
      )
    )
    .limit(1)

  if (!suite) {
    return NextResponse.json({ error: "Suite not found" }, { status: 404 })
  }

  // Create run record
  const [run] = await db
    .insert(evalRuns)
    .values({
      suiteId: suite.id,
      status: "running",
      totalCases: body.cases.length,
      passedCases: 0,
    })
    .returning()

  if (!run) {
    return NextResponse.json({ error: "Failed to create eval run" }, { status: 500 })
  }

  // Execute scoring asynchronously (fire and forget)
  void executeEvalRun(run.id, suite.id, body.cases)

  return NextResponse.json({ runId: run.id }, { status: 202 })
}
