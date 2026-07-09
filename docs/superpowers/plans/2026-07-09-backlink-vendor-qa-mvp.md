# Backlink Vendor QA MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a runnable MVP for Backlink Vendor QA: upload/paste vendor domains, enrich with Ahrefs DR and basic crawl signals, score each domain, and export an enriched CSV.

**Architecture:** Start with a Next.js App Router application and focused TypeScript domain modules. The MVP uses a local in-memory/browser workflow for immediate validation, with Convex-ready backend boundaries documented and isolated so it can be moved into Convex actions/mutations after cloud setup. Ahrefs calls are proxied through Next.js API routes to avoid browser CORS and to centralize rate-limit handling.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, shadcn-style UI primitives, Node route handlers, Vitest, PapaParse.

---

## File Structure

- Create `package.json`: scripts and dependencies.
- Create `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`: app tooling.
- Create `src/app/layout.tsx`: app shell metadata.
- Create `src/app/page.tsx`: main upload/audit UI.
- Create `src/app/globals.css`: base styling.
- Create `src/app/api/audit/route.ts`: server-side audit endpoint.
- Create `src/app/api/export/route.ts`: CSV export endpoint.
- Create `src/lib/domain.ts`: domain normalization and row parsing helpers.
- Create `src/lib/ahrefs.ts`: Ahrefs DR client with retry-after awareness.
- Create `src/lib/crawler.ts`: homepage crawl signal extraction.
- Create `src/lib/scoring.ts`: risk flags, price audit, and verdict scoring.
- Create `src/lib/csv.ts`: CSV parsing and serialization.
- Create `src/lib/types.ts`: shared app types.
- Create `src/lib/sample-data.ts`: demo vendor rows.
- Create `src/components/audit-workspace.tsx`: client-side audit workflow.
- Create `src/components/results-table.tsx`: filterable result table.
- Create `src/components/summary-cards.tsx`: audit summary.
- Create `src/components/ui/*`: small local UI components.
- Create `tests/*.test.ts`: unit tests for normalization, scoring, and CSV.
- Create `.env.example`: documents optional runtime env values.

## Task 1: Scaffold Next.js App

- [ ] Create package and config files for Next.js, TypeScript, Tailwind, ESLint, and Vitest.
- [ ] Install dependencies with `npm install`.
- [ ] Run `npm run lint` and expect the app to lint.

## Task 2: Implement Domain, CSV, and Scoring Core

- [ ] Add shared types in `src/lib/types.ts`.
- [ ] Add domain normalization in `src/lib/domain.ts`.
- [ ] Add CSV parse/export helpers in `src/lib/csv.ts`.
- [ ] Add scoring/verdict logic in `src/lib/scoring.ts`.
- [ ] Add unit tests for these modules.
- [ ] Run `npm test` and expect all tests to pass.

## Task 3: Implement Server Audit Endpoint

- [ ] Add Ahrefs client in `src/lib/ahrefs.ts`.
- [ ] Add homepage crawler in `src/lib/crawler.ts`.
- [ ] Add `POST /api/audit` to normalize input rows, enrich domains, score rows, and return JSON.
- [ ] Add conservative concurrency and per-domain error handling.
- [ ] Add `POST /api/export` to return an enriched CSV.

## Task 4: Implement UI

- [ ] Build page layout with product positioning and audit workspace.
- [ ] Add textarea/CSV upload input.
- [ ] Add sample data loader.
- [ ] Add audit progress state.
- [ ] Add summary cards and results table.
- [ ] Add CSV export button.
- [ ] Add visible Ahrefs attribution near DR values.

## Task 5: Verification

- [ ] Run `npm run lint`.
- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] If build succeeds, start `npm run dev` and provide the local URL.

## Scope Notes

This first MVP intentionally does not include Better Auth, Convex cloud persistence, paid plans, file storage, or long-running durable jobs. Those belong in the next milestone after the audit workflow is usable and verified locally. The code should keep server-side audit boundaries clean so Convex migration is straightforward.

