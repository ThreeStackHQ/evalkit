import { createHash } from "crypto"
import { eq } from "drizzle-orm"
import { NextRequest, NextResponse } from "next/server"
import { db } from "./db"
import { workspaceApiKeys, workspaces } from "@evalkit/db"

export type AuthedWorkspace = {
  id: string
  name: string
  slug: string
  plan: "free" | "indie" | "pro"
  stripeCustomerId: string | null
  ownerId: string
}

export type ApiAuthResult =
  | { ok: true; workspace: AuthedWorkspace }
  | { ok: false; error: NextResponse }

export async function getWorkspaceFromApiKey(req: NextRequest): Promise<ApiAuthResult> {
  const rawKey = req.headers.get("x-api-key")

  if (!rawKey) {
    return {
      ok: false,
      error: NextResponse.json({ error: "Missing x-api-key header" }, { status: 401 }),
    }
  }

  const keyHash = createHash("sha256").update(rawKey).digest("hex")

  const rows = await db
    .select({
      keyId: workspaceApiKeys.id,
      workspaceId: workspaceApiKeys.workspaceId,
      wsId: workspaces.id,
      wsName: workspaces.name,
      wsSlug: workspaces.slug,
      wsPlan: workspaces.plan,
      wsStripeCustomerId: workspaces.stripeCustomerId,
      wsOwnerId: workspaces.ownerId,
    })
    .from(workspaceApiKeys)
    .innerJoin(workspaces, eq(workspaceApiKeys.workspaceId, workspaces.id))
    .where(eq(workspaceApiKeys.keyHash, keyHash))
    .limit(1)

  if (!rows[0]) {
    return {
      ok: false,
      error: NextResponse.json({ error: "Invalid API key" }, { status: 401 }),
    }
  }

  const row = rows[0]

  // Update lastUsedAt in background
  void db
    .update(workspaceApiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(workspaceApiKeys.id, row.keyId))

  return {
    ok: true,
    workspace: {
      id: row.wsId,
      name: row.wsName,
      slug: row.wsSlug,
      plan: row.wsPlan,
      stripeCustomerId: row.wsStripeCustomerId,
      ownerId: row.wsOwnerId,
    },
  }
}

export const PLAN_LIMITS = {
  free: { suites: 3 },
  indie: { suites: 20 },
  pro: { suites: Infinity },
} as const
