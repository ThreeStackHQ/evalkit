import { NextRequest, NextResponse } from "next/server"
import { eq, count } from "drizzle-orm"
import { db } from "@/lib/db"
import { getWorkspaceFromApiKey, PLAN_LIMITS } from "@/lib/apiAuth"
import { evalSuites } from "@evalkit/db"

export async function GET(req: NextRequest) {
  const auth = await getWorkspaceFromApiKey(req)
  if (!auth.ok) return auth.error

  const suites = await db
    .select()
    .from(evalSuites)
    .where(eq(evalSuites.workspaceId, auth.workspace.id))
    .orderBy(evalSuites.createdAt)

  return NextResponse.json({ suites })
}

export async function POST(req: NextRequest) {
  const auth = await getWorkspaceFromApiKey(req)
  if (!auth.ok) return auth.error

  // Enforce plan limits
  const [{ value: suiteCount }] = await db
    .select({ value: count() })
    .from(evalSuites)
    .where(eq(evalSuites.workspaceId, auth.workspace.id))

  const limit = PLAN_LIMITS[auth.workspace.plan].suites
  if (suiteCount >= limit) {
    return NextResponse.json(
      {
        error: `Plan limit reached. ${auth.workspace.plan} plan allows ${limit === Infinity ? "unlimited" : limit} suites.`,
        upgrade: auth.workspace.plan === "free" ? "indie" : "pro",
      },
      { status: 403 }
    )
  }

  const body = await req.json() as {
    name?: string
    description?: string
    scoringMethod?: "exact" | "contains" | "regex" | "llm_judge"
    threshold?: number
    callbackUrl?: string
  }

  if (!body.name) {
    return NextResponse.json({ error: "name is required" }, { status: 400 })
  }

  const [suite] = await db
    .insert(evalSuites)
    .values({
      workspaceId: auth.workspace.id,
      name: body.name,
      description: body.description ?? null,
      scoringMethod: body.scoringMethod ?? "contains",
      threshold: body.threshold ?? 80,
      callbackUrl: body.callbackUrl ?? null,
    })
    .returning()

  return NextResponse.json({ suite }, { status: 201 })
}
