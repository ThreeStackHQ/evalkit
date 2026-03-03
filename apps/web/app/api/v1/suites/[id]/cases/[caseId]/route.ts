import { NextRequest, NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { getWorkspaceFromApiKey } from "@/lib/apiAuth"
import { evalSuites, evalCases } from "@evalkit/db"

async function verifySuiteOwnership(workspaceId: string, suiteId: string) {
  const [suite] = await db
    .select()
    .from(evalSuites)
    .where(and(eq(evalSuites.id, suiteId), eq(evalSuites.workspaceId, workspaceId)))
    .limit(1)
  return suite ?? null
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string; caseId: string } }
) {
  const auth = await getWorkspaceFromApiKey(req)
  if (!auth.ok) return auth.error

  const suite = await verifySuiteOwnership(auth.workspace.id, params.id)
  if (!suite) {
    return NextResponse.json({ error: "Suite not found" }, { status: 404 })
  }

  const [existing] = await db
    .select()
    .from(evalCases)
    .where(and(eq(evalCases.id, params.caseId), eq(evalCases.suiteId, params.id)))
    .limit(1)

  if (!existing) {
    return NextResponse.json({ error: "Case not found" }, { status: 404 })
  }

  const body = await req.json() as {
    input?: unknown
    expectedOutput?: string
    tags?: string[]
  }

  const [updated] = await db
    .update(evalCases)
    .set({
      ...(body.input !== undefined && { input: body.input }),
      ...(body.expectedOutput !== undefined && { expectedOutput: body.expectedOutput }),
      ...(body.tags !== undefined && { tags: body.tags }),
    })
    .where(eq(evalCases.id, params.caseId))
    .returning()

  return NextResponse.json({ case: updated })
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string; caseId: string } }
) {
  const auth = await getWorkspaceFromApiKey(req)
  if (!auth.ok) return auth.error

  const suite = await verifySuiteOwnership(auth.workspace.id, params.id)
  if (!suite) {
    return NextResponse.json({ error: "Suite not found" }, { status: 404 })
  }

  const [deleted] = await db
    .delete(evalCases)
    .where(and(eq(evalCases.id, params.caseId), eq(evalCases.suiteId, params.id)))
    .returning({ id: evalCases.id })

  if (!deleted) {
    return NextResponse.json({ error: "Case not found" }, { status: 404 })
  }

  return NextResponse.json({ deleted: true })
}
