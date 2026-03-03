import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Prompts — EvalKit",
}

export default function PromptsPage() {
  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Prompts</h1>
          <p className="mt-1 text-sm text-gray-400">Manage your eval prompts and test cases</p>
        </div>
        <button
          type="button"
          className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
        >
          New Prompt
        </button>
      </div>

      {/* Empty state */}
      <div className="border border-dashed border-gray-700 rounded-xl p-16 text-center">
        <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-gray-800 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <h3 className="text-white font-medium mb-1">No prompts yet</h3>
        <p className="text-sm text-gray-500 mb-4">Create your first prompt to start running evaluations</p>
        <button
          type="button"
          className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
        >
          Create prompt
        </button>
      </div>
    </div>
  )
}
