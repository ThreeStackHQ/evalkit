import { NextRequest, NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { getWorkspaceFromApiKey } from "@/lib/apiAuth"
import { evalSuites, evalCases, evalRuns, evalCaseResults } from "@evalkit/db"
import { scoreOutput } from "@/lib/scorer"

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await getWorkspaceFromApiKey(req)
  if (!auth.ok) return auth.error

  // Verify suite belongs to workspace
  const [suite] = await db
    .select()
    .from(evalSuites)
    .where(
      and(
        eq(evalSuites.id, params.id),
        eq(evalSuites.workspaceId, auth.workspace.id)
      )
    )
    .limit(1)

  if (!suite) {
    return NextResponse.json({ error: "Suite not found" }, { status: 404 })
  }

  const body = await req.json() as {
    cases?: Array<{ caseId: string; actualOutput: string }>
  }

  if (!body.cases || body.cases.length === 0) {
    return NextResponse.json({ error: "cases array is required and must not be empty" }, { status: 400 })
  }

  // Create eval_run with status=running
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

  // Score each case
  let passedCases = 0
  let llmCallCount = 0
  const results: Array<typeof evalCaseResults.$inferInsert> = []

  for (const { caseId, actualOutput } of body.cases) {
    // Look up the eval case
    const [evalCase] = await db
      .select()
      .from(evalCases)
      .where(and(eq(evalCases.id, caseId), eq(evalCases.suiteId, suite.id)))
      .limit(1)

    if (!evalCase) {
      // Skip unknown cases
      continue
    }

    const scored = await scoreOutput(
      suite.scoringMethod,
      evalCase.expectedOutput,
      actualOutput
    )

    if (suite.scoringMethod === "llm_judge") {
      llmCallCount++
    }

    // For llm_judge, override passed based on suite threshold
    const passed =
      suite.scoringMethod === "llm_judge"
        ? scored.score >= suite.threshold
        : scored.passed

    if (passed) passedCases++

    results.push({
      runId: run.id,
      caseId,
      actualOutput,
      score: scored.score,
      passed,
      reasoning: scored.reasoning,
      latencyMs: scored.latencyMs,
    })
  }

  // Insert all results
  if (results.length > 0) {
    await db.insert(evalCaseResults).values(results)
  }

  // Calculate pass rate
  const totalScored = results.length
  const passRate = totalScored > 0 ? (passedCases / totalScored) * 100 : 0
  const status = passRate >= suite.threshold ? "passed" : "failed"

  // Update run
  const [updatedRun] = await db
    .update(evalRuns)
    .set({
      status,
      passRate: passRate.toFixed(2),
      passedCases,
      totalCases: totalScored,
      llmCallCount,
      completedAt: new Date(),
    })
    .where(eq(evalRuns.id, run.id))
    .returning()

  return NextResponse.json({
    runId: run.id,
    status,
    passRate: parseFloat(passRate.toFixed(2)),
    totalCases: totalScored,
    passedCases,
    results: results.map((r) => ({
      caseId: r.caseId,
      score: r.score,
      passed: r.passed,
      reasoning: r.reasoning,
    })),
  })
}
