import { NextRequest, NextResponse } from "next/server"

/**
 * POST /api/v1/eval
 *
 * Trigger an evaluation run via the SDK.
 * Authentication: Bearer token (API key)
 *
 * TODO: Implement full eval logic:
 * 1. Authenticate the API key (hash lookup against api_keys table)
 * 2. Resolve the prompt by name within the workspace
 * 3. Create an eval_run record with status "queued"
 * 4. Enqueue the run for background processing (Redis queue)
 * 5. Return the run ID for polling
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  const authHeader = request.headers.get("authorization")
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const { promptName, testCases } = body as { promptName?: string; testCases?: unknown[] }

  if (!promptName || typeof promptName !== "string") {
    return NextResponse.json({ error: "promptName is required" }, { status: 400 })
  }

  if (!Array.isArray(testCases) || testCases.length === 0) {
    return NextResponse.json({ error: "testCases must be a non-empty array" }, { status: 400 })
  }

  // Stub response — replace with real implementation
  return NextResponse.json(
    {
      runId: crypto.randomUUID(),
      status: "queued",
      promptName,
      total: testCases.length,
    },
    { status: 202 }
  )
}
