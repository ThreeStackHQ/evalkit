"use client"

import { useState } from "react"
import Link from "next/link"

// ─── Types ─────────────────────────────────────────────────────────────────

interface TestCase {
  id: string
  input: string
  expectedOutput: string
  tags: string[]
  createdAt: string
}

// ─── GitHub Actions YAML snippet ───────────────────────────────────────────

const CI_YAML = `name: EvalKit CI
on: [push, pull_request]

jobs:
  eval:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: threestack/evalkit-action@v1
        with:
          suite-id: \${{ secrets.EVALKIT_SUITE_ID }}
          api-key: \${{ secrets.EVALKIT_API_KEY }}`

// ─── Add Case Modal ────────────────────────────────────────────────────────

function AddCaseModal({ onClose, onAdded }: { onClose: () => void; onAdded: (c: TestCase) => void }) {
  const [input, setInput] = useState("")
  const [expected, setExpected] = useState("")
  const [tags, setTags] = useState("")
  const [loading, setLoading] = useState(false)
  const [jsonError, setJsonError] = useState("")

  const validateJson = (v: string) => {
    if (!v) return
    try {
      JSON.parse(v)
      setJsonError("")
    } catch {
      setJsonError("Invalid JSON")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (jsonError) return
    try { JSON.parse(input) } catch { setJsonError("Invalid JSON"); return }
    setLoading(true)
    await new Promise((r) => setTimeout(r, 500))
    onAdded({
      id: `case-${Date.now()}`,
      input,
      expectedOutput: expected,
      tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
      createdAt: new Date().toISOString(),
    })
    setLoading(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Add Test Case</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Input JSON *
              {jsonError && <span className="ml-2 text-red-400">{jsonError}</span>}
            </label>
            <textarea
              required
              rows={4}
              value={input}
              onChange={(e) => { setInput(e.target.value); validateJson(e.target.value) }}
              placeholder={'{"text": "The quick brown fox..."}'}
              className={`w-full px-3 py-2 rounded-lg bg-slate-800 border text-white text-xs font-mono placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition resize-none ${jsonError ? "border-red-500" : "border-slate-700"}`}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Expected Output *</label>
            <textarea
              required
              rows={3}
              value={expected}
              onChange={(e) => setExpected(e.target.value)}
              placeholder="The quick brown fox jumps over the lazy dog."
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Tags (comma separated)</label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="summarization, english, long-form"
              className="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !!jsonError}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-sm font-semibold transition-colors"
            >
              {loading ? "Adding…" : "Add Case"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ─── Mock data ─────────────────────────────────────────────────────────────

const MOCK_CASES: TestCase[] = [
  {
    id: "case-1",
    input: '{"text": "Quantum computing leverages quantum mechanical phenomena..."}',
    expectedOutput: "Quantum computing uses quantum mechanics to process information faster.",
    tags: ["science", "summarization"],
    createdAt: "2026-03-01T10:00:00Z",
  },
  {
    id: "case-2",
    input: '{"text": "The Roman Empire was one of the most powerful civilizations..."}',
    expectedOutput: "The Roman Empire was a dominant ancient civilization.",
    tags: ["history", "summarization"],
    createdAt: "2026-03-01T10:05:00Z",
  },
  {
    id: "case-3",
    input: '{"text": "Neural networks are computing systems inspired by biological neural networks..."}',
    expectedOutput: "Neural networks are computing systems modeled after brain neurons.",
    tags: ["ml", "summarization"],
    createdAt: "2026-03-01T10:10:00Z",
  },
]

const MOCK_SUITE = {
  id: "suite-1",
  name: "Summarization Quality",
  scoringMethod: "LLM Judge",
}

// ─── Page ──────────────────────────────────────────────────────────────────

type Tab = "cases" | "ci"

export default function SuiteDetailPage({ params }: { params: { id: string } }) {
  const [cases, setCases] = useState<TestCase[]>(MOCK_CASES)
  const [showAddCase, setShowAddCase] = useState(false)
  const [activeTab, setActiveTab] = useState<Tab>("cases")
  const [runLoading, setRunLoading] = useState(false)
  const [runTriggered, setRunTriggered] = useState(false)
  const [editingCase, setEditingCase] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleRunNow = async () => {
    setRunLoading(true)
    try {
      await fetch(`/api/v1/suites/${params.id}/run`, { method: "POST" })
      setRunTriggered(true)
      setTimeout(() => setRunTriggered(false), 3000)
    } catch {
      // handle error
    } finally {
      setRunLoading(false)
    }
  }

  const deleteCase = (id: string) => {
    setCases((prev) => prev.filter((c) => c.id !== id))
  }

  const copyYaml = () => {
    navigator.clipboard.writeText(CI_YAML)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="p-8 max-w-6xl">
      {showAddCase && (
        <AddCaseModal
          onClose={() => setShowAddCase(false)}
          onAdded={(c) => setCases((prev) => [...prev, c])}
        />
      )}

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-slate-500 mb-6">
        <Link href="/suites" className="hover:text-slate-300 transition-colors">Suites</Link>
        <span>/</span>
        <span className="text-slate-300">{MOCK_SUITE.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">{MOCK_SUITE.name}</h1>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20">
              {MOCK_SUITE.scoringMethod}
            </span>
            <span className="text-xs text-slate-500">{cases.length} test cases</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddCase(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-medium transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Add Case
          </button>
          <button
            type="button"
            onClick={handleRunNow}
            disabled={runLoading}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              runTriggered
                ? "bg-emerald-600 text-white"
                : "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
            } disabled:opacity-50`}
          >
            {runLoading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Running…
              </>
            ) : runTriggered ? (
              <>✓ Run Triggered</>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Run Now
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 mb-6 border-b border-slate-800">
        {(["cases", "ci"] as Tab[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setActiveTab(t)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === t
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-slate-500 hover:text-slate-300"
            }`}
          >
            {t === "cases" ? "Test Cases" : "CI Integration"}
          </button>
        ))}
      </div>

      {/* Tab: Test Cases */}
      {activeTab === "cases" && (
        <div className="rounded-xl border border-slate-800 overflow-hidden">
          {cases.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-slate-500 text-sm mb-4">No test cases yet</p>
              <button
                type="button"
                onClick={() => setShowAddCase(true)}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold rounded-lg transition-colors"
              >
                Add First Case
              </button>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900">
                  <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Input</th>
                  <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Expected Output</th>
                  <th className="text-left px-4 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Tags</th>
                  <th className="text-right px-4 py-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {cases.map((c) => (
                  <tr key={c.id} className="border-b border-slate-800 bg-slate-900/50 hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 max-w-[240px]">
                      <code className="text-xs text-slate-400 font-mono truncate block max-w-full" title={c.input}>
                        {c.input.length > 80 ? c.input.slice(0, 80) + "…" : c.input}
                      </code>
                    </td>
                    <td className="px-4 py-3 max-w-[240px]">
                      <span className="text-xs text-slate-300 truncate block max-w-full" title={c.expectedOutput}>
                        {c.expectedOutput.length > 80 ? c.expectedOutput.slice(0, 80) + "…" : c.expectedOutput}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {c.tags.map((tag) => (
                          <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-400 border border-slate-700">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setEditingCase(editingCase === c.id ? null : c.id)}
                          className="p-1.5 rounded-md hover:bg-slate-700 text-slate-500 hover:text-slate-300 transition-colors"
                          title="Edit"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCase(c.id)}
                          className="p-1.5 rounded-md hover:bg-red-500/10 text-slate-500 hover:text-red-400 transition-colors"
                          title="Delete"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Tab: CI Integration */}
      {activeTab === "ci" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-sm font-semibold text-white mb-1">GitHub Actions</h3>
            <p className="text-xs text-slate-400 mb-4">
              Add this to your workflow to run evals on every push or pull request.
            </p>

            <div className="relative rounded-lg bg-slate-950 border border-slate-700 overflow-hidden">
              <div className="px-3 py-2 border-b border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                  </div>
                  <span className="text-xs text-slate-500 font-mono">.github/workflows/eval.yml</span>
                </div>
                <button
                  type="button"
                  onClick={copyYaml}
                  className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {copied ? (
                    <><svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg><span className="text-emerald-400">Copied!</span></>
                  ) : (
                    <><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>Copy</>
                  )}
                </button>
              </div>
              <pre className="p-4 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed">
                <span className="text-slate-500"># Key lines:</span>
                {"\n"}
                <span className="text-emerald-400">- uses: threestack/evalkit-action@v1</span>
                {"\n"}
                {"  with:\n"}
                {"    "}
                <span className="text-blue-400">suite-id</span>
                <span className="text-slate-300">: </span>
                <span className="text-amber-300">{"${{ secrets.EVALKIT_SUITE_ID }}"}</span>
                {"\n"}
                {"    "}
                <span className="text-blue-400">api-key</span>
                <span className="text-slate-300">: </span>
                <span className="text-amber-300">{"${{ secrets.EVALKIT_API_KEY }}"}</span>
              </pre>
            </div>
          </div>

          {/* Required secrets */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-sm font-semibold text-white mb-4">Required Secrets</h3>
            <div className="space-y-3">
              {[
                { key: "EVALKIT_SUITE_ID", value: params.id, desc: "The ID of this suite" },
                { key: "EVALKIT_API_KEY", value: "sk_live_…", desc: "Your workspace API key (Settings → API Keys)" },
              ].map((secret) => (
                <div key={secret.key} className="flex items-center gap-4 p-3 rounded-lg bg-slate-800/50 border border-slate-700">
                  <code className="text-xs font-mono text-emerald-400 flex-shrink-0">{secret.key}</code>
                  <code className="text-xs font-mono text-slate-400 flex-shrink-0">{secret.value}</code>
                  <span className="text-xs text-slate-500">{secret.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
