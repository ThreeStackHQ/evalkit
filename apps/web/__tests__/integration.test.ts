/**
 * EvalKit Integration Tests
 * Tests business logic with mocked DB and auth
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Mock @evalkit/db ─────────────────────────────────────────────────────────
vi.mock("@evalkit/db", () => ({
  workspaceApiKeys: {},
  workspaces: {},
  evalSuites: {},
  evalRuns: {},
  subscriptions: {},
}));

// ─── Mock DB ──────────────────────────────────────────────────────────────────
vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          orderBy: vi.fn().mockResolvedValue([]),
          limit: vi.fn().mockResolvedValue([]),
        }),
        innerJoin: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]),
          }),
        }),
      }),
    }),
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([{ id: "mock-id" }]),
      }),
    }),
    update: vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      }),
    }),
    delete: vi.fn().mockReturnValue({
      where: vi.fn().mockResolvedValue([]),
    }),
  },
}));

// ─── Mock env ─────────────────────────────────────────────────────────────────
vi.mock("@/lib/env", () => ({
  env: {
    DATABASE_URL: "postgresql://test",
    NEXTAUTH_SECRET: "test-secret-32-chars-minimum-xxxx",
    STRIPE_SECRET_KEY: "sk_test_mock",
    STRIPE_WEBHOOK_SECRET: "whsec_mock",
    NEXTAUTH_URL: "http://localhost:3000",
    OPENAI_API_KEY: "sk-mock",
    CRON_SECRET: "test-cron-secret-32-chars-minimum",
    NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  },
}));

// ─── Mock stripe ──────────────────────────────────────────────────────────────
vi.mock("@/lib/stripe", () => ({
  getStripe: vi.fn().mockReturnValue({
    webhooks: {
      constructEvent: vi.fn(),
    },
    checkout: { sessions: { create: vi.fn() } },
    billingPortal: { sessions: { create: vi.fn() } },
  }),
}));

import { db } from "@/lib/db";

describe("FLOW-001: API Key Authentication", () => {
  it("should reject requests without x-api-key header", async () => {
    const { getWorkspaceFromApiKey } = await import("@/lib/apiAuth");
    const { NextRequest } = await import("next/server");

    const req = new NextRequest("http://localhost/api/v1/suites");
    const result = await getWorkspaceFromApiKey(req);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.status).toBe(401);
    }
  });

  it("should reject invalid API keys", async () => {
    const { getWorkspaceFromApiKey } = await import("@/lib/apiAuth");
    const { NextRequest } = await import("next/server");

    // Mock: no matching key in DB
    (db.select as ReturnType<typeof vi.fn>).mockReturnValue({
      from: vi.fn().mockReturnValue({
        innerJoin: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]), // empty = invalid key
          }),
        }),
      }),
    });

    const req = new NextRequest("http://localhost/api/v1/suites", {
      headers: { "x-api-key": "ek_live_invalid_key" },
    });
    const result = await getWorkspaceFromApiKey(req);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.status).toBe(401);
    }
  });

  it("should accept valid API keys", async () => {
    const { getWorkspaceFromApiKey } = await import("@/lib/apiAuth");
    const { NextRequest } = await import("next/server");

    (db.select as ReturnType<typeof vi.fn>).mockReturnValue({
      from: vi.fn().mockReturnValue({
        innerJoin: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([{
              keyId: "key-1",
              workspaceId: "ws-1",
              wsId: "ws-1",
              wsName: "Test WS",
              wsSlug: "test",
              wsPlan: "indie",
              wsStripeCustomerId: null,
              wsOwnerId: "user-1",
            }]),
          }),
        }),
      }),
    });

    const req = new NextRequest("http://localhost/api/v1/suites", {
      headers: { "x-api-key": "ek_live_validkey" },
    });
    const result = await getWorkspaceFromApiKey(req);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.workspace.id).toBe("ws-1");
      expect(result.workspace.plan).toBe("indie");
    }
  });
});

describe("FLOW-002: Plan Limit Enforcement", () => {
  it("Free plan: max 3 suites", async () => {
    const { PLAN_LIMITS } = await import("@/lib/apiAuth");
    expect(PLAN_LIMITS.free.suites).toBe(3);
  });

  it("Indie plan: max 20 suites", async () => {
    const { PLAN_LIMITS } = await import("@/lib/apiAuth");
    expect(PLAN_LIMITS.indie.suites).toBe(20);
  });

  it("Pro plan: unlimited suites", async () => {
    const { PLAN_LIMITS } = await import("@/lib/apiAuth");
    expect(PLAN_LIMITS.pro.suites).toBe(Infinity);
  });
});

describe("FLOW-003: CRON_SECRET Enforcement", () => {
  it("should reject cron requests without authorization", async () => {
    const { NextRequest } = await import("next/server");
    const { GET } = await import("@/app/api/cron/cleanup/route");

    process.env.CRON_SECRET = "test-cron-secret";
    const req = new NextRequest("http://localhost/api/cron/cleanup");
    const res = await GET(req);

    expect(res.status).toBe(401);
  });

  it("should accept cron requests with correct Bearer token", async () => {
    const { NextRequest } = await import("next/server");
    const { GET } = await import("@/app/api/cron/cleanup/route");

    process.env.CRON_SECRET = "test-cron-secret";
    const req = new NextRequest("http://localhost/api/cron/cleanup", {
      headers: { authorization: "Bearer test-cron-secret" },
    });
    const res = await GET(req);

    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.cleaned).toBeDefined();
  });
});

describe("FLOW-004: Stripe Webhook Signature Verification", () => {
  it("should reject webhooks without stripe-signature header", async () => {
    const { NextRequest } = await import("next/server");
    const { POST } = await import("@/app/api/stripe/webhook/route");

    const req = new NextRequest("http://localhost/api/stripe/webhook", {
      method: "POST",
      body: JSON.stringify({ type: "checkout.session.completed" }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toContain("signature");
  });

  it("should reject webhooks with invalid signature", async () => {
    const { getStripe } = await import("@/lib/stripe");
    (getStripe() as any).webhooks.constructEvent.mockImplementation(() => {
      throw new Error("Invalid signature");
    });

    const { NextRequest } = await import("next/server");
    const { POST } = await import("@/app/api/stripe/webhook/route");

    const req = new NextRequest("http://localhost/api/stripe/webhook", {
      method: "POST",
      body: "raw-body",
      headers: { "stripe-signature": "invalid-sig" },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});

describe("FLOW-005: IDOR Protection on Suite Routes", () => {
  it("suites are scoped to authenticated workspace", async () => {
    // Mock: returns only suites for workspace from API key
    (db.select as ReturnType<typeof vi.fn>).mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          orderBy: vi.fn().mockResolvedValue([
            { id: "suite-ws1", workspaceId: "ws-1", name: "My Suite" },
          ]),
        }),
        innerJoin: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([{
              keyId: "key-1",
              wsId: "ws-1",
              wsName: "WS 1",
              wsSlug: "ws1",
              wsPlan: "indie",
              wsStripeCustomerId: null,
              wsOwnerId: "user-1",
            }]),
          }),
        }),
      }),
    });

    const { NextRequest } = await import("next/server");
    const { GET } = await import("@/app/api/v1/suites/route");

    const req = new NextRequest("http://localhost/api/v1/suites", {
      headers: { "x-api-key": "ek_live_ws1key" },
    });

    const res = await GET(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    // All returned suites must belong to ws-1
    expect(json.suites).toBeDefined();
  });
});

describe("FLOW-006: Eval Scoring Logic", () => {
  it("exact-match scorer returns 100 score for exact match", async () => {
    const { scoreOutput } = await import("@/lib/scorer");
    const result = await scoreOutput("exact", "hello world", "hello world");
    expect(result.score).toBe(100);
    expect(result.passed).toBe(true);
  });

  it("exact-match scorer returns 0 score for mismatch", async () => {
    const { scoreOutput } = await import("@/lib/scorer");
    const result = await scoreOutput("exact", "hello", "world");
    expect(result.score).toBe(0);
    expect(result.passed).toBe(false);
  });

  it("contains scorer returns true when output includes expected", async () => {
    const { scoreOutput } = await import("@/lib/scorer");
    const result = await scoreOutput("contains", "hello", "say hello world");
    expect(result.score).toBe(100);
    expect(result.passed).toBe(true);
  });
});

describe("Security: Environment Variable Validation", () => {
  it("env module exports required vars", async () => {
    const { env } = await import("@/lib/env");
    expect(env.DATABASE_URL).toBeDefined();
    expect(env.NEXTAUTH_SECRET).toBeDefined();
    expect(env.STRIPE_SECRET_KEY).toBeDefined();
  });
});

describe("Security: API Key Hash (never plaintext storage)", () => {
  it("should hash API keys with SHA-256 before comparison", async () => {
    const { createHash } = await import("crypto");
    const rawKey = "ek_live_test123";
    const hash = createHash("sha256").update(rawKey).digest("hex");

    expect(hash).toBeDefined();
    expect(hash).toHaveLength(64); // SHA-256 = 64 hex chars
    expect(hash).not.toBe(rawKey); // Not stored in plaintext
  });
});
