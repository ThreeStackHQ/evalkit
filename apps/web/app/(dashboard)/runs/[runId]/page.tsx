"use client"

import { useState } from "react"
import type { Metadata } from "next"
import Link from "next/link"

// ─── Mock types (replace with real DB queries) ─────────────────────────────

type RunStatus = "passed" | "failed" | "running" | "queued"

interface RunResult {
  id: string
  caseInput: string
  expectedOutput: string
  actualOutput: string
  score: number
  passed: boolean
  reasoning: string
  latencyMs: number
  tags: string[]
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function truncate(str: string, max = 100): string {
  return str.length > max ? str.slice(0, max) + "…" : str
}

function scoreColor(score: number): string {
  if (score >= 80) return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
  if (score >= 50) return "bg-amber-500/10 text-amber-400 border-amber-500/20"
  return "bg-red-500/10 text-red-400 border-red-500/20"
}

function StatusBadge({ status }: { status: RunStatus }) {
  const map: Record<RunStatus, string> = {
    passed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    failed: "bg-red-500/10 text-red-400 border-red-500/20",
    running: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    queued: "bg-slate-500/10 text-slate-400 border-slate-500/20",
  }
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${map[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === "passed" ? "bg-emerald-400" : status === "failed" ? "bg-red-400" : status === "running" ? "bg-blue-400 animate-pulse" : "bg-slate-400"}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  )
}

// ─── Pass rate sparkline (SVG) ─────────────────────────────────────────────

function Sparkline({ values }: { values: number[] }) {
  const w = 120
  const h = 32
  const max = Math.max(...values, 1)
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w
    const y = h - (v / max) * h
    return `${x},${y}`
  })
  const polyline = pts.join(" ")
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline points={polyline} fill="none" stroke="#10b981" strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
      {values.map((v, i) => {
        const x = (i / (values.length - 1)) * w
        const y = h - (v / max) * h
        return <circle key={i} cx={x} cy={y} r={2} fill="#10b981" />
      })}
    </svg>
  )
}

// ─── Tooltip ───────────────────────────────────────────────────────────────

function Tooltip({ text, children }: { text: string; children: React.ReactNode }) {
  const [show, setShow] = useState(false)
  return (
    <div className="relative inline-block" onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      {children}
      {show && (
        <div className="absolute z-50 left-1/2 -translate-x-1/2 bottom-full mb-2 w-64 rounded-lg bg-slate-800 border border-slate-700 p-3 text-xs text-slate-300 shadow-xl">
          {text}
          <div className="absolute left-1/2 -translate-x-1/2 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-800" />
        </div>
      )}
    </div>
  )
}

// ─── Diff view ─────────────────────────────────────────────────────────────

function DiffView({ expected, actual }: { expected: string; actual: string }) {
  return (
    <div className="grid grid-cols-2 gap-3 mt-3">
      <div>
        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Expected</p>
        <div className="rounded-lg bg-emerald-950/40 border border-emerald-900/30 p-3 text-xs text-emerald-300 font-mono whitespace-pre-wrap leading-relaxed">
          {expected}
        </div>
      </div>
      <div>
        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Actual</p>
        <div className="rounded-lg bg-red-950/40 border border-red-900/30 p-3 text-xs text-red-300 font-mono whitespace-pre-wrap leading-relaxed">
          {actual}
        </div>
      </div>
    </div>
  )
}

// ─── Mock data ─────────────────────────────────────────────────────────────

const MOCK_RUN = {
  id: "run-demo",
  suiteName: "Summarization Suite",
  status: "failed" as RunStatus,
  passRate: 67,
  timestamp: "2026-03-03T18:45:00Z",
  passed: 4,
  failed: 2,
  total: 6,
}

const MOCK_SPARKLINE = [72, 68, 75, 80, 71, 67, 70, 74, 69, 67]

const MOCK_RESULTS: RunResult[] = [
  {
    id: "r1",
    caseInput: '{"text": "Quantum computing leverages quantum mechanical phenomena such as superposition..."}',
    expectedOutput: "Quantum computing uses quantum mechanics to process information faster than classical computers.",
    actualOutput: "Quantum computing uses quantum mechanics to process information faster than classical computers.",
    score: 95,
    passed: true,
    reasoning: "Output semantically matches expected. Key concepts (quantum mechanics, faster processing) are preserved.",
    latencyMs: 1243,
    tags: ["summarization", "science"],
  },
  {
    id: "r2",
    caseInput: '{"text": "The Roman Empire was one of the most powerful civilizations in the ancient world..."}',
    expectedOutput: "The Roman Empire was a dominant ancient civilization known for its military and governance.",
    actualOutput: "Rome was a powerful empire.",
    score: 42,
    passed: false,
    reasoning: "Output too brief — missing key attributes (military, governance structure). Fails semantic coverage threshold.",
    latencyMs: 890,
    tags: ["summarization", "history"],
  },
  {
    id: "r3",
    caseInput: '{"text": "Neural networks are computing systems inspired by the biological neural networks..."}',
    expectedOutput: "Neural networks are computing systems modeled after brain neurons for pattern recognition.",
    actualOutput: "Neural networks are computing systems modeled after brain neurons, used for machine learning and pattern recognition.",
    score: 88,
    passed: true,
    reasoning: "Slight expansion but covers all expected content. Score within threshold.",
    latencyMs: 1105,
    tags: ["summarization", "ml"],
  },
]

// ─── CSV export helper ─────────────────────────────────────────────────────

function exportCSV(results: RunResult[]) {
  const header = "ID,Input,Expected,Actual,Score,Passed,Latency(ms)"
  const rows = results.map((r) =>
    [r.id, `"${r.caseInput.replace(/"/g, '""')}"`, `"${r.expectedOutput}"`, `"${r.actualOutput}"`, r.score, r.passed, r.latencyMs].join(",")
  )
  const csv = [header, ...rows].join("\n")
  const blob = new Blob([csv], { type: "text/csv" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `evalkit-run-${MOCK_RUN.id}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// ─── Main component ────────────────────────────────────────────────────────

export default function RunDetailPage({ params }: { params: { runId: string } }) {
  const [filter, setFilter] = useState<"all" | "passed" | "failed">("all")
  const [tagFilter, setTagFilter] = useState<string>("")
  const [expandedRow, setExpandedRow] = useState<string | null>(null)

  const allTags = Array.from(new Set(MOCK_RESULTS.flatMap((r) => r.tags)))

  const filtered = MOCK_RESULTS.filter((r) => {
    if (filter === "passed" && !r.passed) return false
    if (filter === "failed" && r.passed) return false
    if (tagFilter && !r.tags.includes(tagFilter)) return false
    return true
  })

  const run = MOCK_RUN

  return (
    <div className="p-8 max-w-7xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-6">
        <Link href="/runs" className="hover:text-slate-300 transition-colors">Runs</Link>
        <span>/</span>
        <span className="text-slate-300">{params.runId}</span>
      </div>

      {/* Run header */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-xl font-bold text-white">{run.suiteName}</h1>
              <StatusBadge status={run.status} />
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-400">
              <span>Run <code className="font-mono text-xs text-slate-300">{params.runId}</code></span>
              <span>
                Pass rate:{" "}
                <span className={`font-semibold ${run.passRate >= 75 ? "text-emerald-400" : "text-red-400"}`}>
                  {run.passRate}%
                </span>
              </span>
              <span>
                {run.passed}/{run.total} cases passed
              </span>
              <span>{new Date(run.timestamp).toLocaleString()}</span>
            </div>
          </div>

          {/* Sparkline */}
          <div className="flex-shrink-0">
            <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Pass rate trend (last 10 runs)</p>
            <Sparkline values={MOCK_SPARKLINE} />
          </div>

          {/* Export */}
          <button
            type="button"
            onClick={() => exportCSV(MOCK_RESULTS)}
            className="flex-shrink-0 flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 mb-4">
        {(["all", "passed", "failed"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : "text-slate-400 border border-slate-700 hover:border-slate-600"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
        <div className="h-4 border-l border-slate-700" />
        <select
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
          className="px-3 py-1.5 rounded-lg text-xs bg-slate-900 border border-slate-700 text-slate-300 focus:outline-none focus:ring-1 focus:ring-emerald-500"
        >
          <option value="">All tags</option>
          {allTags.map((t) => (
            <option key={t} value={t}>
              #{t}
            </option>
          ))}
        </select>
      </div>

      {/* Results table */}
      <div className="rounded-xl border border-slate-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900">
              <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Input</th>
              <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Expected</th>
              <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Actual</th>
              <th className="text-center px-4 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Score</th>
              <th className="text-center px-4 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Latency</th>
              <th className="text-center px-4 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Reasoning</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <>
                <tr
                  key={r.id}
                  className={`border-b border-slate-800 bg-slate-900/50 hover:bg-slate-800/50 transition-colors cursor-pointer ${!r.passed ? "border-l-2 border-l-red-500" : ""}`}
                  onClick={() => setExpandedRow(expandedRow === r.id ? null : r.id)}
                >
                  <td className="px-4 py-3 text-slate-300 font-mono text-xs max-w-[200px]">
                    <span title={r.caseInput}>{truncate(r.caseInput)}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs max-w-[200px]">
                    <span title={r.expectedOutput}>{truncate(r.expectedOutput)}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs max-w-[200px]">
                    <span title={r.actualOutput}>{truncate(r.actualOutput)}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center justify-center px-2 py-0.5 rounded-md text-xs font-bold border ${scoreColor(r.score)}`}>
                      {r.score}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-xs text-slate-400 tabular-nums">
                    {r.latencyMs}ms
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Tooltip text={r.reasoning}>
                      <button type="button" className="p-1.5 rounded-md hover:bg-slate-700 text-slate-500 hover:text-slate-300 transition-colors">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </button>
                    </Tooltip>
                  </td>
                </tr>
                {expandedRow === r.id && !r.passed && (
                  <tr key={`${r.id}-diff`} className="border-b border-slate-800 bg-slate-950">
                    <td colSpan={6} className="px-4 py-4">
                      <DiffView expected={r.expectedOutput} actual={r.actualOutput} />
                    </td>
                  </tr>
                )}
              </>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-12 text-center text-slate-500 text-xs">
                  No results match your filters
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
