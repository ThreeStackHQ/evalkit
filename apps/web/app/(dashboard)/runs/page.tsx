import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Runs — EvalKit",
}

export default function RunsPage() {
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Runs</h1>
          <p className="mt-1 text-sm text-gray-400">View evaluation run history and results</p>
        </div>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Runs", value: "0", color: "text-white" },
          { label: "Passed", value: "0", color: "text-green-400" },
          { label: "Failed", value: "0", color: "text-red-400" },
          { label: "Avg Score", value: "—", color: "text-violet-400" },
        ].map((stat) => (
          <div key={stat.label} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
            <p className="text-xs text-gray-500 mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Empty state */}
      <div className="border border-dashed border-gray-700 rounded-xl p-16 text-center">
        <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gray-800 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <h3 className="text-white font-medium mb-1">No runs yet</h3>
        <p className="text-sm text-gray-500">
          Run your first evaluation using the SDK or from the UI
        </p>
      </div>
    </div>
  )
}
