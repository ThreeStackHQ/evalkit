import { NextRequest, NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { getWorkspaceFromApiKey } from "@/lib/apiAuth"
import { evalSuites, evalCases } from "@evalkit/db"

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await getWorkspaceFromApiKey(req)
  if (!auth.ok) return auth.error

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

  const cases = await db
    .select()
    .from(evalCases)
    .where(eq(evalCases.suiteId, suite.id))
    .orderBy(evalCases.createdAt)

  return NextResponse.json({ suite, cases })
}
