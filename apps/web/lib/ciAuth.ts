import { jwtVerify } from "jose"
import { NextRequest, NextResponse } from "next/server"
import { env } from "./env"

export type CiTokenPayload = {
  workspaceId: string
  type: "ci"
}

export type CiAuthResult =
  | { ok: true; payload: CiTokenPayload }
  | { ok: false; error: NextResponse }

export async function verifyCiToken(req: NextRequest): Promise<CiAuthResult> {
  const authHeader = req.headers.get("authorization")
  if (!authHeader?.startsWith("Bearer ")) {
    return {
      ok: false,
      error: NextResponse.json({ error: "Missing Bearer token" }, { status: 401 }),
    }
  }

  const token = authHeader.slice(7)
  const secret = new TextEncoder().encode(env.NEXTAUTH_SECRET)

  try {
    const { payload } = await jwtVerify(token, secret)

    if (payload["type"] !== "ci" || typeof payload["workspaceId"] !== "string") {
      return {
        ok: false,
        error: NextResponse.json({ error: "Invalid CI token" }, { status: 401 }),
      }
    }

    return {
      ok: true,
      payload: {
        workspaceId: payload["workspaceId"],
        type: "ci",
      },
    }
  } catch {
    return {
      ok: false,
      error: NextResponse.json({ error: "Invalid or expired CI token" }, { status: 401 }),
    }
  }
}
