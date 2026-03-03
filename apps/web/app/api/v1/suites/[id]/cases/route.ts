import { NextRequest, NextResponse } from "next/server"
import { and, eq } from "drizzle-orm"
import { db } from "@/lib/db"
import { getWorkspaceFromApiKey } from "@/lib/apiAuth"
import { evalSuites, evalCases } from "@evalkit/db"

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
    input?: unknown
    expectedOutput?: string
    tags?: string[]
  }

  if (!body.input || !body.expectedOutput) {
    return NextResponse.json(
      { error: "input and expectedOutput are required" },
      { status: 400 }
    )
  }

  const [evalCase] = await db
    .insert(evalCases)
    .values({
      suiteId: suite.id,
      input: body.input,
      expectedOutput: body.expectedOutput,
      tags: body.tags ?? [],
    })
    .returning()

  return NextResponse.json({ case: evalCase }, { status: 201 })
}
