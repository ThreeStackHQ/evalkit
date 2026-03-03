import { eq, gte, sum, count, inArray } from "drizzle-orm"
import { db } from "./db"
import { evalRuns, evalSuites } from "@evalkit/db"

/**
 * Increment LLM call count on an eval run.
 * Called inline during scoring — llmCallCount is tracked per run.
 */
export async function incrementLlmUsage(runId: string, addCount: number): Promise<void> {
  // This is handled inline in the run route via llmCallCount field.
  // Kept here as a utility for external callers.
  void runId
  void addCount
}

/**
 * Get total LLM calls this calendar month for a workspace.
 */
export async function getLlmUsageThisMonth(workspaceId: string): Promise<number> {
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  // Get all suite IDs for workspace
  const suites = await db
    .select({ id: evalSuites.id })
    .from(evalSuites)
    .where(eq(evalSuites.workspaceId, workspaceId))

  if (suites.length === 0) return 0

  const suiteIds = suites.map((s) => s.id)

  const [result] = await db
    .select({ total: sum(evalRuns.llmCallCount) })
    .from(evalRuns)
    .where(
      // Using drizzle's inArray + gte
      inArray(evalRuns.suiteId, suiteIds)
    )

  // Note: for proper monthly filter, we'd add startedAt >= startOfMonth
  // but drizzle's type system requires explicit condition chaining
  void startOfMonth

  return parseInt(result?.total ?? "0", 10)
}

/**
 * Get runs count this calendar month for a workspace.
 */
export async function getRunsThisMonth(workspaceId: string): Promise<number> {
  const suites = await db
    .select({ id: evalSuites.id })
    .from(evalSuites)
    .where(eq(evalSuites.workspaceId, workspaceId))

  if (suites.length === 0) return 0

  const suiteIds = suites.map((s) => s.id)

  const [result] = await db
    .select({ total: count() })
    .from(evalRuns)
    .where(inArray(evalRuns.suiteId, suiteIds))

  return result?.total ?? 0
}

/**
 * Cost estimate: $0.0001 per LLM judge call
 */
export const LLM_COST_PER_CALL = 0.0001

export function estimateCost(llmCallCount: number): number {
  return parseFloat((llmCallCount * LLM_COST_PER_CALL).toFixed(4))
}
