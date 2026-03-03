import { NextRequest, NextResponse } from "next/server"

/**
 * GET /api/v1/runs/:id
 *
 * Retrieve the result of an evaluation run.
 * Authentication: Bearer token (API key)
 *
 * TODO: Implement full result lookup:
 * 1. Authenticate the API key
 * 2. Fetch eval_run by ID
 * 3. Verify the run belongs to the authenticated workspace
 * 4. Return run details with results if completed
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  const authHeader = request.headers.get("authorization")
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = params

  if (!id || typeof id !== "string") {
    return NextResponse.json({ error: "Run ID is required" }, { status: 400 })
  }

  // Stub response — replace with real DB lookup
  return NextResponse.json(
    {
      runId: id,
      status: "queued",
      score: null,
      passed: null,
      failed: null,
      total: null,
      results: [],
    },
    { status: 200 }
  )
}
