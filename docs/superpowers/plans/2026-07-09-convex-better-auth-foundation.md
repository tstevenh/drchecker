# Convex Better Auth Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a lightweight production foundation with Convex persistence and Better Auth accounts for the Backlink Vendor QA MVP.

**Architecture:** Keep the existing Next.js audit route as the synchronous audit executor, then persist each completed audit job and row into Convex when a configured Convex deployment is available. Use Better Auth through the Convex component so auth data lives in Convex instead of adding a second database.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS, Convex, `@convex-dev/better-auth`, Better Auth email/password.

---

### Task 1: Dependencies And Environment

**Files:**
- Modify: `package.json`
- Modify: `.env.example`

- [ ] Install `convex`, `@convex-dev/better-auth`, and a compatible pinned `better-auth` version.
- [ ] Add `.env.example` variables for Convex URL, Convex site URL, local site URL, and Better Auth secret.

### Task 2: Convex Backend Foundation

**Files:**
- Create: `convex/convex.config.ts`
- Create: `convex/auth.config.ts`
- Create: `convex/auth.ts`
- Create: `convex/http.ts`
- Create: `convex/schema.ts`
- Create: `convex/audits.ts`
- Create: `convex/README.md`

- [ ] Register the Better Auth Convex component.
- [ ] Define audit job and audit row tables.
- [ ] Add mutations and queries for creating a job, saving rows, listing jobs, and loading job details.
- [ ] Keep Convex setup runnable after `npx convex dev` generates `_generated` files.

### Task 3: Next Auth And Convex Client Wiring

**Files:**
- Create: `src/app/convex-client-provider.tsx`
- Create: `src/app/api/auth/[...all]/route.ts`
- Create: `src/components/account-panel.tsx`
- Create: `src/lib/auth-client.ts`
- Create: `src/lib/auth-server.ts`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`

- [ ] Add the Better Auth client.
- [ ] Add Next route handlers that proxy Better Auth requests to Convex.
- [ ] Wrap the app in the Convex Better Auth provider when Convex env vars exist.
- [ ] Add a compact sign-in/sign-up/sign-out panel.

### Task 4: Audit Persistence Adapter

**Files:**
- Create: `src/lib/audit-persistence.ts`
- Modify: `src/app/api/audit/route.ts`

- [ ] After an audit completes, attempt to save the job and rows to Convex.
- [ ] Return the saved job ID when persistence succeeds.
- [ ] Keep audit execution usable when Convex env vars are missing.

### Task 5: Verification And Git Push

**Files:**
- Modify: `docs/product/backlink-vendor-qa-prd.md`

- [ ] Update product docs with the selected stack.
- [ ] Run tests, lint, and build.
- [ ] Initialize git if needed, commit the work, connect the GitHub remote, and push.
