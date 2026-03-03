import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Settings — EvalKit",
}

export default function SettingsPage() {
  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="mt-1 text-sm text-gray-400">Manage your workspace and account settings</p>
      </div>

      {/* API Keys */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">API Keys</h2>
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <p className="text-sm text-gray-400 mb-4">
            Use API keys to authenticate the EvalKit SDK in your CI/CD pipeline.
          </p>
          <div className="border border-dashed border-gray-700 rounded-lg p-8 text-center">
            <p className="text-sm text-gray-500 mb-3">No API keys yet</p>
            <button
              type="button"
              className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
            >
              Create API key
            </button>
          </div>
        </div>
      </section>

      {/* Billing */}
      <section className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4">Billing</h2>
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white">Free Plan</p>
              <p className="text-xs text-gray-500 mt-0.5">Up to 100 test cases, 50 runs/month</p>
            </div>
            <button
              type="button"
              className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors"
            >
              Upgrade
            </button>
          </div>
        </div>
      </section>

      {/* Workspace */}
      <section>
        <h2 className="text-lg font-semibold text-white mb-4">Workspace</h2>
        <div className="rounded-xl border border-gray-800 bg-gray-900 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Workspace name</label>
            <input
              type="text"
              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-white text-sm focus:outline-none focus:border-violet-500"
              placeholder="My Workspace"
              readOnly
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Slug</label>
            <input
              type="text"
              className="w-full px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-500 text-sm focus:outline-none"
              placeholder="my-workspace"
              readOnly
            />
          </div>
        </div>
      </section>
    </div>
  )
}
