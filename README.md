# EvalKit

> CI/CD for your AI features. Write test cases in a web UI, run on every commit.

EvalKit is an LLM evaluation platform for indie AI SaaS. Test your prompts, track regressions, and ship with confidence.

## Features

- 🧪 **Test Cases UI** — Write and manage test cases from the web dashboard
- 🚀 **SDK** — Run evaluations from your CI/CD pipeline
- 📊 **Scoring** — Multiple scoring methods: exact match, contains, regex, LLM-judge
- 🔔 **Alerts** — Get notified when your prompt quality drops
- 📈 **Analytics** — Track score trends over time and across git commits

## Packages

| Package | Description |
|---|---|
| `apps/web` | Next.js 14 web dashboard |
| `packages/db` | Drizzle ORM schema + migrations |
| `packages/sdk` | JavaScript/TypeScript SDK |
| `packages/config` | Shared TypeScript & ESLint configs |

## Getting Started

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp apps/web/.env.example apps/web/.env.local

# Run database migrations
pnpm db:migrate

# Start development server
pnpm dev
```

## SDK Usage

```typescript
import { EvalKit } from "@evalkit/sdk"

const evalkit = new EvalKit({ apiKey: "ek_..." })

const result = await evalkit.run("my-prompt", [
  { input: "What is 2+2?", expected: "4", scoring: "contains" },
  { input: "Summarize this text...", expected: "short summary", scoring: "llm-judge" },
])

console.log(`Score: ${result.score} (${result.passed}/${result.total} passed)`)
```

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Database:** PostgreSQL + Drizzle ORM
- **Auth:** NextAuth.js
- **Payments:** Stripe
- **Email:** Resend
- **Monorepo:** Turborepo + pnpm workspaces

## License

MIT
