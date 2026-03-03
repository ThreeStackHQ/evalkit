import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Billing — EvalKit",
}

const PLANS = [
  { name: "Free", price: "$0", runs: "500 runs/mo", suites: "1 suite", current: true },
  { name: "Indie", price: "$9/mo", runs: "5,000 runs/mo", suites: "10 suites", current: false },
  { name: "Pro", price: "$29/mo", runs: "50,000 runs/mo", suites: "Unlimited suites", current: false },
]

export default function BillingPage() {
  return (
    <div className="p-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Billing</h1>
        <p className="mt-1 text-sm text-slate-400">Manage your plan and billing information</p>
      </div>

      {/* Current plan */}
      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Current Plan</p>
            <p className="text-xl font-bold text-white">Free</p>
            <p className="text-xs text-slate-500 mt-0.5">500 eval runs remaining this month</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-slate-700 text-slate-300 text-xs font-semibold">Free</span>
        </div>
      </div>

      {/* Plan picker */}
      <div className="grid grid-cols-3 gap-4">
        {PLANS.map((plan) => (
          <div
            key={plan.name}
            className={`rounded-xl border p-5 ${plan.current ? "border-emerald-500/40 bg-emerald-500/5" : "border-slate-800 bg-slate-900"}`}
          >
            <h3 className="font-semibold text-white mb-1">{plan.name}</h3>
            <p className="text-2xl font-bold text-white mb-3">{plan.price}</p>
            <ul className="space-y-1 mb-4 text-xs text-slate-400">
              <li>{plan.runs}</li>
              <li>{plan.suites}</li>
            </ul>
            {plan.current ? (
              <span className="block text-center text-xs font-semibold text-emerald-400 py-2">Current plan</span>
            ) : (
              <Link
                href="/signup"
                className="block text-center px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold rounded-lg transition-colors"
              >
                Upgrade
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
