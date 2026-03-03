"use client"

import { useState } from "react"
import Link from "next/link"

// ─── Types ─────────────────────────────────────────────────────────────────

type ScoringMethod = "llm_judge" | "contains" | "exact" | "regex" | "semantic"

interface Suite {
  id: string
  name: string
  description: string
  scoringMethod: ScoringMethod
  caseCount: number
  lastRunPassRate: number | null
  trend: number[]
}

// ─── Helpers ───────────────────────────────────────────────────────────────

const SCORING_METHOD_LABELS: Record<ScoringMethod, { label: string; color: string }> = {
  llm_judge: { label: "LLM Judge", color: "bg-violet-500/10 text-violet-400 border-violet-500/20" },
  contains: { label: "Contains", color: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  exact: { label: "Exact Match", color: "bg-slate-500/10 text-slate-400 border-slate-500/20" },
  regex: { label: "Regex", color: "bg-amber-500/10 text-amber-400 border-amber-500/20" },
  semantic: { label: "Semantic", color: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
}

function MiniSparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const w = 64
  const h = 24
  const max = Math.max(...values, 1)
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w
    const y = h - (v / max) * h
    return `${x},${y}`
  })
  const last = values[values.length - 1]
  const prev = values[values.length - 2]
  const color = last >= prev ? "#10b981" : "#f87171"
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

// ─── Create Suite Modal ────────────────────────────────────────────────────

function CreateSuiteModal({ onClose, onCreated }: { onClose: () => void; onCreated: (s: Suite) => void }) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [scoringMethod, setScoringMethod] = useState<ScoringMethod>("llm_judge")
  const [threshold, setThreshold] = useState(75)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await new Promise((r) => setTimeout(r, 600))
    onCreated({
      id: `suite-${Date.now()}`,
      name,
      description,
      scoringMethod,
      caseCount: 0,
      lastRunPassRate: null,
      trend: [],
    })
    setLoading(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />

      {/* Dialog */}
      <div className="relative w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Create Eval Suite</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Suite Name *</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Summarization Quality"
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="What does this suite evaluate?"
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition resize-none"
            />
          </div>

          {/* Scoring method */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Scoring Method</label>
            <select
              value={scoringMethod}
              onChange={(e) => setScoringMethod(e.target.value as ScoringMethod)}
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            >
              {Object.entries(SCORING_METHOD_LABELS).map(([value, { label }]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          {/* Threshold slider */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Pass Threshold:{" "}
              <span className="text-emerald-400 font-semibold">{threshold}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full h-1.5 appearance-none rounded-full bg-slate-700 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-emerald-500 [&::-webkit-slider-thumb]:cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-slate-600 mt-1">
              <span>0%</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-sm font-semibold transition-colors"
            >
              {loading ? "Creating…" : "Create Suite"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Suite card ────────────────────────────────────────────────────────────

function SuiteCard({ suite }: { suite: Suite }) {
  const method = SCORING_METHOD_LABELS[suite.scoringMethod]
  return (
    <Link href={`/suites/${suite.id}`}>
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 hover:border-emerald-500/40 hover:bg-slate-800/50 transition-all cursor-pointer group">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors truncate">{suite.name}</h3>
            {suite.description && (
              <p className="text-xs text-slate-500 mt-0.5 truncate">{suite.description}</p>
            )}
          </div>
          <span className={`flex-shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${method.color}`}>
            {method.label}
          </span>
        </div>

        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <p className="text-xs text-slate-500">
              <span className="font-medium text-slate-300">{suite.caseCount}</span> test cases
            </p>
            {suite.lastRunPassRate !== null ? (
              <p className="text-xs text-slate-500">
                Last run:{" "}
                <span className={`font-semibold ${suite.lastRunPassRate >= 75 ? "text-emerald-400" : "text-red-400"}`}>
                  {suite.lastRunPassRate}%
                </span>
              </p>
            ) : (
              <p className="text-xs text-slate-600">No runs yet</p>
            )}
          </div>
          {suite.trend.length > 1 && <MiniSparkline values={suite.trend} />}
        </div>
      </div>
    </Link>
  )
}

// ─── Mock data ─────────────────────────────────────────────────────────────

const INITIAL_SUITES: Suite[] = [
  {
    id: "suite-1",
    name: "Summarization Quality",
    description: "Tests LLM summarization accuracy and brevity",
    scoringMethod: "llm_judge",
    caseCount: 24,
    lastRunPassRate: 87,
    trend: [72, 75, 80, 78, 84, 87],
  },
  {
    id: "suite-2",
    name: "JSON Extraction",
    description: "Validates structured data extraction from unstructured text",
    scoringMethod: "exact",
    caseCount: 12,
    lastRunPassRate: 58,
    trend: [90, 85, 75, 68, 62, 58],
  },
]

// ─── Page ──────────────────────────────────────────────────────────────────

export default function SuitesPage() {
  const [suites, setSuites] = useState<Suite[]>(INITIAL_SUITES)
  const [showCreate, setShowCreate] = useState(false)

  return (
    <div className="p-8 max-w-6xl">
      {showCreate && (
        <CreateSuiteModal
          onClose={() => setShowCreate(false)}
          onCreated={(s) => setSuites((prev) => [s, ...prev])}
        />
      )}

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Eval Suites</h1>
          <p className="mt-1 text-sm text-slate-400">Manage your evaluation suites and test cases</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold rounded-lg transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
          New Suite
        </button>
      </div>

      {suites.length === 0 ? (
        <div className="border border-dashed border-slate-700 rounded-xl p-16 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-slate-800 flex items-center justify-center">
            <svg className="w-6 h-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 className="text-white font-medium mb-1">No suites yet</h3>
          <p className="text-sm text-slate-500 mb-4">Create your first eval suite to start testing</p>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold rounded-lg transition-colors"
          >
            Create Suite
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {suites.map((s) => (
            <SuiteCard key={s.id} suite={s} />
          ))}
        </div>
      )}
    </div>
  )
}
