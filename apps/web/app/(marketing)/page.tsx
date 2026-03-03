import type { Metadata } from "next"
import Link from "next/link"

// ─── SEO ───────────────────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: "EvalKit — CI/CD for your AI features",
  description:
    "Stop shipping model regressions. Run automated eval suites in your GitHub Actions pipeline. LLM-as-judge scoring, score trend analytics, and pass/fail gates.",
  keywords: ["AI evaluation", "CI/CD", "LLM testing", "model regression", "eval framework", "GitHub Actions"],
  authors: [{ name: "ThreeStack", url: "https://threestack.io" }],
  openGraph: {
    title: "EvalKit — CI/CD for your AI features",
    description: "Stop shipping model regressions. Eval before you push.",
    type: "website",
    url: "https://evalkit.threestack.io",
    images: [{ url: "https://evalkit.threestack.io/og.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "EvalKit — CI/CD for your AI features",
    description: "Stop shipping model regressions. Eval before you push.",
  },
  metadataBase: new URL("https://evalkit.threestack.io"),
}

// ─── Constants ─────────────────────────────────────────────────────────────

const GH_YAML = `name: EvalKit CI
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

const FEATURES = [
  {
    title: "Run Evals in CI",
    description:
      "Drop one step into your GitHub Actions workflow. Evals run on every push and PR — no infrastructure to manage.",
    icon: (
      <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
  },
  {
    title: "LLM-as-Judge Scoring",
    description:
      "Use GPT-4o-mini as an impartial judge. It evaluates outputs semantically, not just by string match — so test cases stay maintainable.",
    icon: (
      <svg className="w-6 h-6 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    title: "Score Trend Analytics",
    description:
      "Track pass rates across the last 10 runs per suite. Spot regressions before they reach users and correlate them to code changes.",
    icon: (
      <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
      </svg>
    ),
  },
]

const PLANS = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "For solo devs exploring AI evals",
    features: ["1 eval suite", "500 eval runs/month", "LLM-as-judge scoring", "GitHub Actions integration"],
    cta: "Get started",
    highlighted: false,
  },
  {
    name: "Indie",
    price: "$9",
    period: "/month",
    description: "For indie hackers shipping AI products",
    features: ["10 eval suites", "5,000 eval runs/month", "All scoring methods", "Score trend charts", "Email alerts on regression", "Slack integration"],
    cta: "Start free trial",
    highlighted: true,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "For teams running eval-driven development",
    features: ["Unlimited suites", "50,000 eval runs/month", "Custom judge models", "PR comments with results", "Priority support", "Team workspace", "Audit logs"],
    cta: "Start free trial",
    highlighted: false,
  },
]

const COMPETITORS = [
  {
    name: "EvalKit",
    price: "$9/mo",
    hosted: true,
    ci: true,
    llmJudge: true,
    trends: true,
    highlight: true,
  },
  {
    name: "LangSmith",
    price: "$39+/mo",
    hosted: true,
    ci: false,
    llmJudge: true,
    trends: true,
    highlight: false,
  },
  {
    name: "Braintrust",
    price: "Usage-based",
    hosted: true,
    ci: false,
    llmJudge: true,
    trends: true,
    highlight: false,
  },
  {
    name: "Promptfoo",
    price: "OSS / no hosted UI",
    hosted: false,
    ci: true,
    llmJudge: true,
    trends: false,
    highlight: false,
  },
]

const TESTIMONIALS = [
  {
    quote:
      "We went from guessing whether our model regressions were real to having a hard CI gate. EvalKit paid for itself in the first week.",
    name: "Maya Chen",
    role: "CTO, ScribeAI",
    avatar: "MC",
    color: "bg-blue-500",
  },
  {
    quote:
      "Setup took 5 minutes. GitHub Actions step, 3 test cases, and we had eval-gated deploys. The LLM judge is shockingly good.",
    name: "Raj Patel",
    role: "Solo founder, DraftLLM",
    avatar: "RP",
    color: "bg-violet-500",
  },
  {
    quote:
      "The trend sparklines are a killer feature — I can see exactly which PR broke our summarization score before shipping to users.",
    name: "Alex Torres",
    role: "ML Engineer, LoopAI",
    avatar: "AT",
    color: "bg-emerald-600",
  },
]

// ─── Helper components ─────────────────────────────────────────────────────

function Check({ ok }: { ok: boolean }) {
  if (ok) {
    return (
      <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
      </svg>
    )
  }
  return <span className="text-slate-600 text-xs">—</span>
}

// ─── Page ──────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="bg-slate-950 text-white">
      {/* Nav */}
      <nav className="border-b border-slate-800 sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-emerald-500 flex items-center justify-center flex-shrink-0">
              <svg className="w-3.5 h-3.5 text-slate-950" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <span className="font-semibold text-sm text-white">EvalKit</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="#pricing" className="text-xs text-slate-400 hover:text-white transition-colors">Pricing</Link>
            <Link href="#features" className="text-xs text-slate-400 hover:text-white transition-colors">Features</Link>
            <Link href="/login" className="text-xs text-slate-300 hover:text-white transition-colors">Log in</Link>
            <Link
              href="/signup"
              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-semibold rounded-lg transition-colors"
            >
              Get started free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Grid bg */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.08)_0%,transparent_60%)]" />

        <div className="relative max-w-4xl mx-auto px-6 pt-24 pb-20 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Now in public beta — free forever tier available
          </div>

          <h1 className="text-5xl font-extrabold text-white leading-tight tracking-tight mb-4">
            CI/CD for your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">
              AI features
            </span>
          </h1>
          <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Stop shipping model regressions.{" "}
            <span className="text-slate-200 font-medium">Eval before you push.</span>{" "}
            EvalKit adds eval-gated CI to your GitHub Actions in 5 minutes.
          </p>

          <div className="flex items-center justify-center gap-3 mb-16">
            <Link
              href="/signup"
              className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-xl transition-colors text-sm"
            >
              Start for free →
            </Link>
            <Link
              href="#how-it-works"
              className="px-6 py-3 border border-slate-700 hover:border-slate-600 text-slate-300 hover:text-white rounded-xl transition-colors text-sm"
            >
              See how it works
            </Link>
          </div>

          {/* YAML snippet */}
          <div id="how-it-works" className="mx-auto max-w-xl text-left rounded-xl bg-slate-900 border border-slate-700 overflow-hidden shadow-2xl">
            <div className="px-4 py-3 border-b border-slate-700 flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500/60" />
                <span className="w-3 h-3 rounded-full bg-amber-500/60" />
                <span className="w-3 h-3 rounded-full bg-emerald-500/60" />
              </div>
              <span className="text-xs text-slate-500 font-mono ml-2">.github/workflows/eval.yml</span>
            </div>
            <pre className="p-5 text-xs font-mono leading-relaxed overflow-x-auto">
              <span className="text-slate-500">{"# Add to any existing workflow:\n"}</span>
              <span className="text-emerald-400">{"- uses: threestack/evalkit-action@v1\n"}</span>
              <span className="text-slate-300">{"  with:\n"}</span>
              {"    "}
              <span className="text-blue-400">{"suite-id"}</span>
              <span className="text-slate-300">{": "}</span>
              <span className="text-amber-300">{"${{ secrets.EVALKIT_SUITE_ID }}\n"}</span>
              {"    "}
              <span className="text-blue-400">{"api-key"}</span>
              <span className="text-slate-300">{": "}</span>
              <span className="text-amber-300">{"${{ secrets.EVALKIT_API_KEY }}"}</span>
            </pre>
            <div className="px-4 py-3 border-t border-slate-700 flex items-center gap-2 bg-slate-800/50">
              <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-xs text-slate-400">Pass rate: <span className="text-emerald-400 font-semibold">94%</span> — all checks passed</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-white mb-3">Everything you need to eval with confidence</h2>
          <p className="text-slate-400 max-w-xl mx-auto">
            Built for developers who ship AI features fast and want to catch regressions before users do.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-slate-800 bg-slate-900 p-6 hover:border-emerald-500/30 transition-all">
              <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center mb-4">
                {f.icon}
              </div>
              <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-white mb-3">Simple, honest pricing</h2>
          <p className="text-slate-400">No per-seat fees. No usage surprises. Cancel anytime.</p>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl border p-6 flex flex-col ${
                plan.highlighted
                  ? "border-emerald-500/40 bg-emerald-500/5 ring-1 ring-emerald-500/20"
                  : "border-slate-800 bg-slate-900"
              }`}
            >
              {plan.highlighted && (
                <div className="text-center mb-4">
                  <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 uppercase tracking-wider">
                    Most popular
                  </span>
                </div>
              )}
              <h3 className="text-lg font-bold text-white">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mt-2 mb-1">
                <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                <span className="text-slate-400 text-sm">{plan.period}</span>
              </div>
              <p className="text-xs text-slate-500 mb-5">{plan.description}</p>
              <ul className="space-y-2 flex-1 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-slate-300">
                    <svg className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/signup"
                className={`text-center block px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  plan.highlighted
                    ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                    : "border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Comparison */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-white mb-2">How EvalKit compares</h2>
          <p className="text-slate-400 text-sm">We&apos;re the only option that&apos;s both affordable and CI-native.</p>
        </div>

        <div className="rounded-2xl border border-slate-800 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Tool</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Price</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Hosted UI</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">CI Native</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">LLM Judge</th>
                <th className="text-center px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Trends</th>
              </tr>
            </thead>
            <tbody>
              {COMPETITORS.map((c) => (
                <tr key={c.name} className={`border-b border-slate-800 ${c.highlight ? "bg-emerald-500/5" : "bg-slate-900/50"}`}>
                  <td className="px-5 py-3">
                    <span className={`text-sm font-semibold ${c.highlight ? "text-emerald-400" : "text-slate-300"}`}>
                      {c.name}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center text-xs text-slate-400">{c.price}</td>
                  <td className="px-5 py-3 text-center"><Check ok={c.hosted} /></td>
                  <td className="px-5 py-3 text-center"><Check ok={c.ci} /></td>
                  <td className="px-5 py-3 text-center"><Check ok={c.llmJudge} /></td>
                  <td className="px-5 py-3 text-center"><Check ok={c.trends} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Testimonials */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-white mb-3">Loved by AI devs</h2>
          <p className="text-slate-400">Join teams that ship AI features without the regression anxiety.</p>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-emerald-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm text-slate-300 leading-relaxed mb-5">&ldquo;{t.quote}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-full ${t.color} flex items-center justify-center text-xs font-bold text-white flex-shrink-0`}>
                  {t.avatar}
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="max-w-4xl mx-auto px-6 py-16">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-500/10 via-slate-900 to-slate-900 border border-emerald-500/20 p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-3">Start eval-gating your AI features today</h2>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">
            Free forever tier. No credit card required. Ship with confidence in 5 minutes.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-xl transition-colors"
          >
            Get started free
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-xs text-slate-600">
          <span>© 2026 ThreeStack — EvalKit</span>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-slate-400 transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-slate-400 transition-colors">Terms</Link>
            <Link href="https://github.com/ThreeStackHQ/evalkit" className="hover:text-slate-400 transition-colors">GitHub</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
