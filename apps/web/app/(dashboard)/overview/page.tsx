import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Overview — EvalKit",
}

const STAT_CARDS = [
  {
    label: "Total Suites",
    value: "0",
    sub: "eval suites configured",
    color: "text-white",
    icon: (
      <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
  },
  {
    label: "Runs This Week",
    value: "0",
    sub: "eval runs triggered",
    color: "text-white",
    icon: (
      <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    label: "Pass Rate (7d avg)",
    value: "—",
    sub: "across all suites",
    color: "text-emerald-400",
    icon: (
      <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    label: "Est. LLM Cost",
    value: "$0.00",
    sub: "this month",
    color: "text-amber-400",
    icon: (
      <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
]

const GH_SNIPPET = `- uses: threestack/evalkit-action@v1
  with:
    suite-id: \${{ secrets.EVALKIT_SUITE_ID }}
    api-key: \${{ secrets.EVALKIT_API_KEY }}`

export default function OverviewPage() {
  return (
    <div className="p-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Overview</h1>
        <p className="mt-1 text-sm text-slate-400">Monitor your AI eval suite health at a glance</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {STAT_CARDS.map((card) => (
          <div key={card.label} className="rounded-xl border border-slate-800 bg-slate-900 p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">{card.label}</p>
              {card.icon}
            </div>
            <p className={`text-3xl font-bold ${card.color}`}>{card.value}</p>
            <p className="text-xs text-slate-500">{card.sub}</p>
          </div>
        ))}
      </div>

      {/* Recent runs table */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 mb-8">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Recent Runs</h2>
          <Link href="/runs" className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors">
            View all →
          </Link>
        </div>

        {/* Empty state */}
        <div className="p-12 text-center">
          <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-slate-800 flex items-center justify-center">
            <svg className="w-6 h-6 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-sm font-medium text-white mb-1">No runs yet</h3>
          <p className="text-xs text-slate-500 mb-6">
            Trigger your first eval run via GitHub Actions or the SDK
          </p>

          {/* GH Actions snippet */}
          <div className="mx-auto max-w-md text-left rounded-lg bg-slate-950 border border-slate-700 overflow-hidden">
            <div className="px-3 py-2 border-b border-slate-700 flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
                <span className="w-2.5 h-2.5 rounded-full bg-slate-700" />
              </div>
              <span className="text-xs text-slate-500 font-mono">.github/workflows/eval.yml</span>
            </div>
            <pre className="p-4 text-xs font-mono text-emerald-300 overflow-x-auto leading-relaxed whitespace-pre">
{GH_SNIPPET}
            </pre>
          </div>

          <Link
            href="/suites"
            className="inline-flex items-center gap-2 mt-6 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold rounded-lg transition-colors"
          >
            Create your first suite →
          </Link>
        </div>
      </div>
    </div>
  )
}
