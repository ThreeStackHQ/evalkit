import { NextRequest, NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { getWorkspaceFromApiKey } from "@/lib/apiAuth"
import { evalRuns, evalSuites, evalCaseResults } from "@evalkit/db"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await getWorkspaceFromApiKey(req)
  if (!auth.ok) return auth.error

  // Fetch run
  const [run] = await db
    .select()
    .from(evalRuns)
    .where(eq(evalRuns.id, params.id))
    .limit(1)

  if (!run) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 })
  }

  // Verify suite belongs to workspace
  const [suite] = await db
    .select()
    .from(evalSuites)
    .where(
      and(
        eq(evalSuites.id, run.suiteId),
        eq(evalSuites.workspaceId, auth.workspace.id)
      )
    )
    .limit(1)

  if (!suite) {
    return NextResponse.json({ error: "Run not found" }, { status: 404 })
  }

  const results = await db
    .select()
    .from(evalCaseResults)
    .where(eq(evalCaseResults.runId, run.id))

  return NextResponse.json({ run, suite, results })
}
