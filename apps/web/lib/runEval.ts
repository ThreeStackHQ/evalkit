import { and, eq } from "drizzle-orm"
import { db } from "./db"
import { evalSuites, evalCases, evalRuns, evalCaseResults } from "@evalkit/db"
import { scoreOutput } from "./scorer"

export type RunCaseInput = {
  caseId: string
  actualOutput: string
}

/**
 * Execute an eval run synchronously. Scores all cases and updates the run record.
 */
export async function executeEvalRun(
  runId: string,
  suiteId: string,
  cases: RunCaseInput[]
): Promise<void> {
  // Load suite
  const [suite] = await db
    .select()
    .from(evalSuites)
    .where(eq(evalSuites.id, suiteId))
    .limit(1)

  if (!suite) {
    await db
      .update(evalRuns)
      .set({ status: "failed", completedAt: new Date() })
      .where(eq(evalRuns.id, runId))
    return
  }

  let passedCases = 0
  let llmCallCount = 0
  const results: Array<typeof evalCaseResults.$inferInsert> = []

  for (const { caseId, actualOutput } of cases) {
    const [evalCase] = await db
      .select()
      .from(evalCases)
      .where(and(eq(evalCases.id, caseId), eq(evalCases.suiteId, suiteId)))
      .limit(1)

    if (!evalCase) continue

    const scored = await scoreOutput(suite.scoringMethod, evalCase.expectedOutput, actualOutput)

    if (suite.scoringMethod === "llm_judge") {
      llmCallCount++
    }

    const passed =
      suite.scoringMethod === "llm_judge"
        ? scored.score >= suite.threshold
        : scored.passed

    if (passed) passedCases++

    results.push({
      runId,
      caseId,
      actualOutput,
      score: scored.score,
      passed,
      reasoning: scored.reasoning,
      latencyMs: scored.latencyMs,
    })
  }

  if (results.length > 0) {
    await db.insert(evalCaseResults).values(results)
  }

  const totalScored = results.length
  const passRate = totalScored > 0 ? (passedCases / totalScored) * 100 : 0
  const status = passRate >= suite.threshold ? "passed" : "failed"

  await db
    .update(evalRuns)
    .set({
      status,
      passRate: passRate.toFixed(2),
      passedCases,
      totalCases: totalScored,
      llmCallCount,
      completedAt: new Date(),
    })
    .where(eq(evalRuns.id, runId))
}
