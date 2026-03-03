import { NextRequest, NextResponse } from "next/server"
import { SignJWT } from "jose"
import { getWorkspaceFromApiKey } from "@/lib/apiAuth"
import { env } from "@/lib/env"

export async function POST(req: NextRequest) {
  const auth = await getWorkspaceFromApiKey(req)
  if (!auth.ok) return auth.error

  const secret = new TextEncoder().encode(env.NEXTAUTH_SECRET)

  const token = await new SignJWT({
    workspaceId: auth.workspace.id,
    type: "ci" as const,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret)

  return NextResponse.json({ token, expiresIn: 3600 })
}
