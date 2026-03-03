import {
  pgTable,
  pgEnum,
  uuid,
  text,
  varchar,
  timestamp,
  boolean,
  integer,
  numeric,
  jsonb,
  primaryKey,
} from "drizzle-orm/pg-core"
import type { AdapterAccount } from "@auth/core/adapters"

// ─── Enums ────────────────────────────────────────────────────────────────

export const planEnum = pgEnum("plan", ["free", "indie", "pro"])
export const scoringMethodEnum = pgEnum("scoring_method", ["exact", "contains", "regex", "llm_judge"])
export const runStatusEnum = pgEnum("run_status", ["pending", "running", "passed", "failed"])

// ─── Workspaces ───────────────────────────────────────────────────────────

export const workspaces = pgTable("workspaces", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  plan: planEnum("plan").notNull().default("free"),
  ownerId: text("owner_id").notNull(),
  stripeCustomerId: text("stripe_customer_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// ─── NextAuth Tables ──────────────────────────────────────────────────────

export const users = pgTable("users", {
  id: text("id").notNull().primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("email_verified", { mode: "date" }),
  image: text("image"),
})

export const accounts = pgTable(
  "accounts",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccount["type"]>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("provider_account_id").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => ({
    compoundKey: primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  })
)

export const sessions = pgTable("sessions", {
  sessionToken: text("session_token").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
})

export const verificationTokens = pgTable(
  "verification_tokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull().unique(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => ({
    compoundKey: primaryKey({ columns: [vt.identifier, vt.token] }),
  })
)

// ─── Eval Suites ──────────────────────────────────────────────────────────

export const evalSuites = pgTable("eval_suites", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  scoringMethod: scoringMethodEnum("scoring_method").notNull().default("contains"),
  threshold: integer("threshold").notNull().default(80),
  callbackUrl: text("callback_url"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
})

// ─── Eval Cases ──────────────────────────────────────────────────────────

export const evalCases = pgTable("eval_cases", {
  id: uuid("id").defaultRandom().primaryKey(),
  suiteId: uuid("suite_id")
    .notNull()
    .references(() => evalSuites.id, { onDelete: "cascade" }),
  input: jsonb("input").notNull(),
  expectedOutput: text("expected_output").notNull(),
  tags: jsonb("tags").notNull().default([]),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// ─── Eval Runs ───────────────────────────────────────────────────────────

export const evalRuns = pgTable("eval_runs", {
  id: uuid("id").defaultRandom().primaryKey(),
  suiteId: uuid("suite_id")
    .notNull()
    .references(() => evalSuites.id, { onDelete: "cascade" }),
  status: runStatusEnum("status").notNull().default("pending"),
  passRate: numeric("pass_rate", { precision: 5, scale: 2 }),
  totalCases: integer("total_cases").notNull().default(0),
  passedCases: integer("passed_cases").notNull().default(0),
  llmCallCount: integer("llm_call_count").notNull().default(0),
  startedAt: timestamp("started_at", { withTimezone: true }).defaultNow().notNull(),
  completedAt: timestamp("completed_at", { withTimezone: true }),
})

// ─── Eval Case Results ───────────────────────────────────────────────────

export const evalCaseResults = pgTable("eval_case_results", {
  id: uuid("id").defaultRandom().primaryKey(),
  runId: uuid("run_id")
    .notNull()
    .references(() => evalRuns.id, { onDelete: "cascade" }),
  caseId: uuid("case_id")
    .notNull()
    .references(() => evalCases.id, { onDelete: "cascade" }),
  actualOutput: text("actual_output").notNull(),
  score: integer("score").notNull(),
  passed: boolean("passed").notNull(),
  reasoning: text("reasoning"),
  latencyMs: integer("latency_ms"),
})

// ─── Workspace API Keys ──────────────────────────────────────────────────

export const workspaceApiKeys = pgTable("workspace_api_keys", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  keyHash: varchar("key_hash", { length: 64 }).notNull(),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
})

// ─── Subscriptions ───────────────────────────────────────────────────────

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id")
    .notNull()
    .references(() => workspaces.id, { onDelete: "cascade" })
    .unique(),
  stripeSubscriptionId: text("stripe_subscription_id").notNull(),
  status: text("status").notNull(),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }).notNull(),
})
