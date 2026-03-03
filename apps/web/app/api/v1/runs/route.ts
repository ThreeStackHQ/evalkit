import { NextRequest, NextResponse } from "next/server"
import { eq, desc, inArray } from "drizzle-orm"
import { db } from "@/lib/db"
import { getWorkspaceFromApiKey } from "@/lib/apiAuth"
import { evalRuns, evalSuites } from "@evalkit/db"

export async function GET(req: NextRequest) {
  const auth = await getWorkspaceFromApiKey(req)
  if (!auth.ok) return auth.error

  const { searchParams } = new URL(req.url)
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)))
  const offset = (page - 1) * limit

  // Get all suite IDs for this workspace
  const suites = await db
    .select({ id: evalSuites.id })
    .from(evalSuites)
    .where(eq(evalSuites.workspaceId, auth.workspace.id))

  if (suites.length === 0) {
    return NextResponse.json({ runs: [], page, limit, total: 0 })
  }

  const suiteIds = suites.map((s) => s.id)

  const runs = await db
    .select()
    .from(evalRuns)
    .where(inArray(evalRuns.suiteId, suiteIds))
    .orderBy(desc(evalRuns.startedAt))
    .limit(limit)
    .offset(offset)

  return NextResponse.json({ runs, page, limit })
}
