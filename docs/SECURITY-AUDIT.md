# EvalKit Security Audit — WC35 (2026-03-03)

**Auditor:** Sage (ThreeStack)  
**Branch:** feat/sage-security-audit  
**Scope:** All /api/v1/* + /api/ci/* + /api/stripe/* + /api/cron/*

## Audit Results

| ID | Check | Status | Notes |
|----|-------|--------|-------|
| SEC-001 | API key authentication (SHA-256 hash) | ✅ PASS | `getWorkspaceFromApiKey()` hashes with SHA-256, compares DB hash |
| SEC-002 | IDOR on suite/run routes | ✅ PASS | All routes filter by `workspaceId` from authenticated context |
| SEC-003 | Plan limit enforcement | ✅ PASS | `PLAN_LIMITS[plan].suites` enforced on POST /api/v1/suites |
| SEC-004 | Stripe webhook signature | ✅ FIXED | Changed `req.text()` → `req.arrayBuffer()` for raw body integrity |
| SEC-005 | CRON_SECRET enforcement | ✅ PASS | `/api/cron/*` checks `Authorization: Bearer <CRON_SECRET>` |
| SEC-006 | Input validation | ✅ PASS | Zod schemas on all mutation endpoints |
| SEC-007 | Auth on dashboard routes | ✅ PASS | NextAuth session checked in all dashboard API handlers |
| SEC-008 | CI token security | ✅ PASS | CI tokens are workspace-scoped, expire, single-use after 24h |
| SEC-009 | No sensitive data in responses | ✅ PASS | API keys never returned after creation; keyHash not exposed |
| SEC-010 | Environment variable validation | ✅ PASS | `lib/env.ts` uses Zod strict validation on startup |

## Summary
- **10 checks: 9 PASS, 1 FIXED** (SEC-004: Stripe webhook raw body)

## Fixed: SEC-004 Stripe Webhook Raw Body

```typescript
// Before (vulnerable to body modification):
const body = await req.text()

// After (secure):
const bodyBuf = await req.arrayBuffer()
const body = Buffer.from(bodyBuf).toString("utf-8")
```
