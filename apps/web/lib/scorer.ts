import OpenAI from "openai"
import { env } from "./env"

let _openai: OpenAI | undefined

function getOpenAI() {
  return (_openai ??= new OpenAI({ apiKey: env.OPENAI_API_KEY }))
}

export type ScoreResult = {
  score: number
  passed: boolean
  reasoning: string | null
  latencyMs: number | null
}

export async function scoreOutput(
  scoringMethod: "exact" | "contains" | "regex" | "llm_judge",
  expectedOutput: string,
  actualOutput: string
): Promise<ScoreResult> {
  switch (scoringMethod) {
    case "exact": {
      const passed = actualOutput.trim() === expectedOutput.trim()
      return { score: passed ? 100 : 0, passed, reasoning: null, latencyMs: null }
    }

    case "contains": {
      const passed = actualOutput.includes(expectedOutput)
      return { score: passed ? 100 : 0, passed, reasoning: null, latencyMs: null }
    }

    case "regex": {
      try {
        const passed = new RegExp(expectedOutput).test(actualOutput)
        return { score: passed ? 100 : 0, passed, reasoning: null, latencyMs: null }
      } catch {
        return { score: 0, passed: false, reasoning: "Invalid regex pattern", latencyMs: null }
      }
    }

    case "llm_judge": {
      const start = Date.now()
      const openai = getOpenAI()

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: `Score this output 0-100 based on how well it matches the expected output.
Expected: ${expectedOutput}
Actual: ${actualOutput}

Return ONLY valid JSON with this exact format: {"score": <number 0-100>, "reasoning": "<brief explanation>"}`,
          },
        ],
        temperature: 0,
        max_tokens: 200,
      })

      const latencyMs = Date.now() - start
      const raw = completion.choices[0]?.message?.content?.trim() ?? ""

      try {
        // Extract JSON from response (handle markdown code blocks)
        const jsonMatch = raw.match(/\{[\s\S]*\}/)
        const parsed = JSON.parse(jsonMatch?.[0] ?? raw) as { score: number; reasoning: string }
        const score = Math.max(0, Math.min(100, Math.round(parsed.score)))
        return {
          score,
          passed: score >= 70, // threshold applied at run level, 70 is a per-case default
          reasoning: parsed.reasoning ?? null,
          latencyMs,
        }
      } catch {
        return { score: 0, passed: false, reasoning: "Failed to parse LLM response", latencyMs }
      }
    }
  }
}
