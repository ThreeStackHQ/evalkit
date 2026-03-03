export interface TestCase {
  input: Record<string, unknown> | string
  expected: string
  scoring?: "exact" | "contains" | "regex" | "llm-judge"
}

export interface EvalResult {
  runId: string
  score: number
  passed: number
  failed: number
  total: number
  results: Array<{ testCase: TestCase; output: string; passed: boolean; score: number }>
}

export class EvalKit {
  private apiKey: string
  private baseUrl: string

  constructor({ apiKey, baseUrl = "https://evalkit.threestack.io" }: { apiKey: string; baseUrl?: string }) {
    if (!apiKey) throw new Error("EvalKit: apiKey is required")
    this.apiKey = apiKey
    this.baseUrl = baseUrl
  }

  async run(promptName: string, testCases: TestCase[]): Promise<EvalResult> {
    const res = await fetch(`${this.baseUrl}/api/v1/eval`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ promptName, testCases }),
    })
    if (!res.ok) throw new Error(`EvalKit: ${res.status} ${await res.text()}`)
    return res.json() as Promise<EvalResult>
  }

  async getResult(runId: string): Promise<EvalResult> {
    const res = await fetch(`${this.baseUrl}/api/v1/runs/${runId}`, {
      headers: { "Authorization": `Bearer ${this.apiKey}` },
    })
    if (!res.ok) throw new Error(`EvalKit: ${res.status} ${await res.text()}`)
    return res.json() as Promise<EvalResult>
  }
}
