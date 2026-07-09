# Backlink Vendor QA PRD

**Date:** 2026-07-09  
**Status:** Draft  
**Owner:** Founder/operator  
**Product Codename:** LinkAudit QA  
**Primary Category:** Independent backlink vendor due diligence  

## 1. Executive Summary

SEO agencies, freelancers, and in-house marketers routinely receive backlink and guest post vendor lists containing domains with inflated authority metrics, weak topical relevance, excessive outbound links, or overpriced placements. They currently evaluate these lists manually with spreadsheets, Ahrefs, Semrush, browser checks, and judgment calls. This is slow, inconsistent, and expensive.

We will build a lightweight SaaS that lets users upload a vendor CSV, enriches each domain with Domain Rating and supporting trust/risk signals, then returns clear `Buy`, `Negotiate`, `Review`, or `Reject` recommendations. The product wedge is backlink vendor due diligence. Guest post price auditing is a supporting feature inside that workflow, not the product category.

### Business Impact

- Create a paid tool for SEO agencies with immediate workflow pain and recurring usage.
- Avoid competing as a raw DR checker by selling audit workflow, risk classification, and reports.
- Avoid competing with backlink marketplaces by auditing external vendor lists instead of selling placements.
- Validate paid demand before building broader SEO platform features.

### MVP Success Metrics

- 5 paid audit orders or paid beta commitments within 14 days of launch.
- 25 uploaded vendor lists from at least 10 unique users in the first 30 days.
- At least 40% of users export a report or enriched CSV.
- At least 3 users ask for recurring monthly usage or agency/team features.
- Manual review finds fewer than 10% obviously wrong `Reject`/`Buy` verdicts on sampled rows.

## 2. Problem Definition

### 2.1 Target Customers

Primary ICP:

- Small SEO agencies buying backlinks or guest posts for clients.
- Freelance link builders managing prospect/vendor lists.
- In-house SEO managers reviewing vendor offers.

Secondary ICP:

- SaaS founders buying guest posts or launch-directory links.
- Affiliate marketers evaluating link opportunities.
- Domain investors and expired-domain buyers. This segment is not MVP focus.

### 2.2 Customer Problem

Users receive backlink or guest post lists with hundreds or thousands of domains. Vendor-supplied metrics often overemphasize DR/DA while hiding the signals that matter: topical fit, link-farm behavior, outbound-link density, sponsored/nofollow tags, obvious link-selling language, domain history, and price fairness.

Current workflow:

1. Open vendor spreadsheet.
2. Check DR/DA manually or with bulk checker.
3. Spot-check sites in browser.
4. Search for traffic, indexation, niche, spam, and price benchmarks.
5. Manually mark good/bad domains.

Impact:

- Wasted money on weak or risky placements.
- Billable hours spent on repetitive spreadsheet review.
- Inconsistent decisions across team members.
- Poor client reporting when asked why a link was accepted or rejected.

### 2.3 Market Opportunity

Raw DR checking is commoditized and risky to sell directly. Free bulk checkers already exist, and Ahrefs provides a free no-key endpoint with attribution and license restrictions. The opportunity is not data resale. The opportunity is workflow automation: turning commodity metrics plus domain checks into audit verdicts and reports.

Backlink marketplaces are adjacent, but they are not the business we are building. They answer "where can I buy placements?" This product answers "should I trust this list before I buy?" Marketplaces, cold email vendors, Fiverr sellers, BlackHatWorld sellers, agency partners, and private spreadsheets are inputs to the audit workflow.

The first reachable revenue target is $1k MRR:

- 20 customers at $49/month.
- 10 customers at $99/month.
- Or a mix of one-off audits and subscriptions.

## 3. Solution Overview

### 3.0 Selected MVP Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS.
- Auth: Better Auth email/password.
- Backend/database: Convex with the `@convex-dev/better-auth` component.
- Audit execution: the current Next.js API route remains the synchronous audit runner for the MVP, with completed audit jobs persisted to Convex for signed-in users.
- Setup note: run `npx convex dev` before using saved history so Convex can create the deployment and generate `convex/_generated`.

### 3.1 Proposed Solution

Build a CSV-based backlink vendor audit app. Users upload a list of domains and optional placement prices. The system enriches each domain with DR and supporting signals, scores each opportunity, and returns a decision-ready report.

Core value proposition:

> Upload a backlink vendor list. See which links are worth buying, overpriced, risky, or obvious junk.

Product hierarchy:

1. Main product: Backlink Vendor QA.
2. Supporting feature: Guest Post Price Auditor.
3. Supporting feature: Link farm / fake authority flags.
4. Supporting feature: Vendor list cleaner.
5. Supporting feature: Client-ready QA report.

### 3.2 MVP User Journey

```text
Sign in
  -> Create audit
  -> Upload CSV
  -> Map columns: domain, price, niche, notes
  -> Start audit
  -> Background processing enriches domains
  -> User watches progress
  -> User reviews scored table
  -> User exports enriched CSV/report
```

### 3.3 Key Capabilities

- CSV upload and column mapping.
- Domain normalization and deduplication.
- Domain Rating lookup using Ahrefs free endpoint with required attribution.
- Domain cache to avoid repeated API calls.
- Supporting signals:
  - homepage crawl status
  - page title/meta description
  - outbound external link count
  - nofollow/sponsored link detection on sampled pages
  - obvious link-selling language detection
  - Wayback first-seen/history summary where available
  - RDAP/DNS basics where available
  - optional OpenPageRank/Tranco if available
- Price scoring if a price column exists.
- Verdicts: `Buy`, `Negotiate`, `Review`, `Reject`.
- Exportable enriched CSV.
- Simple audit summary report.

### 3.4 Differentiation

Free bulk checkers return metrics. This product returns decisions and reasoning. It should feel like a junior SEO analyst reviewed the list and left defensible notes.

Backlink marketplaces sell placements. This product does not sell, broker, recommend, or fulfill backlink placements. It independently audits lists from any source and helps users reject weak or risky domains before spending money.

## 4. Scope

### 4.1 In Scope For MVP

P0:

- User authentication.
- Create audit project.
- Upload CSV up to 1,000 rows.
- Map domain and optional price columns.
- Normalize domains and remove duplicates.
- Queue background domain audits.
- Fetch Ahrefs DR and display required attribution.
- Cache domain results.
- Crawl homepage for basic signals.
- Score domains with transparent rules.
- Display progress and results table.
- Export enriched CSV.

P1:

- Generate a simple PDF or HTML audit report.
- Add configurable thresholds for DR, max price, and risk tolerance.
- Save vendor profiles/lists.
- Email when audit completes.

P2:

- Team accounts.
- White-label reports.
- Bulk recurring monitoring.
- Public API.
- Expired-domain due diligence mode.
- Competitor monitoring mode.

### 4.2 Out Of Scope

- Selling raw DR API access.
- Building a generic SEO dashboard.
- Claiming guaranteed ranking improvements.
- Full backlink-index replacement.
- Automated Google search scraping for indexation at scale.
- PBN network management.
- Real-time processing guarantees for large lists.
- Marketplace for buying/selling links.
- Marketplace inventory aggregation.
- "Cheapest guest post" search or seller comparison as a core workflow.

## 5. Requirements

### 5.1 Functional Requirements

| ID | Requirement | Priority | Notes |
| --- | --- | --- | --- |
| FR1 | User can sign up, sign in, and sign out | P0 | Better Auth + Convex integration |
| FR2 | User can create an audit | P0 | Audit contains name, status, settings |
| FR3 | User can upload CSV | P0 | Store original file |
| FR4 | User can map CSV columns | P0 | Required: domain/URL; optional: price, niche, notes |
| FR5 | System normalizes domains | P0 | Strip protocol, paths, tracking params, `www` handling |
| FR6 | System deduplicates domains | P0 | Preserve original row count and duplicate references |
| FR7 | System audits rows asynchronously | P0 | Batch processing with retry |
| FR8 | System fetches Ahrefs DR | P0 | Must show `Domain Rating by Ahrefs` attribution |
| FR9 | System handles 429 rate limits | P0 | Respect `Retry-After` header |
| FR10 | System caches domain signals | P0 | Default cache TTL: 30 days for DR, 7 days for crawl signals |
| FR11 | System crawls homepage | P0 | Basic HTTP status, title, meta, outbound links |
| FR12 | System computes risk flags | P0 | Link-selling terms, excessive outbound links, failed crawl, suspicious history |
| FR13 | System computes price verdict | P0 | If price exists: fair/expensive/very expensive |
| FR14 | User can view results table | P0 | Search, filter by verdict/risk |
| FR15 | User can export enriched CSV | P0 | Include signals, verdict, explanation |
| FR16 | System generates audit summary | P1 | Counts by verdict and top rejection reasons |
| FR17 | System emails completion notice | P1 | Resend |
| FR18 | User can save audit settings | P1 | Useful for agencies |

### 5.2 User Stories

#### US1: Upload Vendor List

As an SEO agency owner, I want to upload a vendor's backlink list so I can quickly identify which placements deserve attention.

Acceptance criteria:

- User can upload a CSV with at least 1,000 rows.
- User can map a domain column.
- Invalid rows are flagged, not silently discarded.
- Audit begins only after user confirms mapped columns.

#### US2: Review Link Quality

As a link builder, I want each domain to have a verdict and reasoning so I can avoid manual browser checks for obvious junk.

Acceptance criteria:

- Each completed row has a verdict.
- Verdict includes at least one explanation.
- User can filter to `Reject` and `Review`.
- User can override a verdict manually.

#### US3: Audit Guest Post Price

As an agency account manager, I want to know whether a quoted guest post price is reasonable so I can negotiate or reject bad offers.

Acceptance criteria:

- If a price column is mapped, system computes price-per-DR and price verdict.
- Expensive placements are flagged.
- Low-DR/high-price rows default to `Reject` or `Negotiate` depending on other signals.

#### US4: Export Client-Ready Output

As an agency, I want to export an enriched report so I can justify why I rejected or accepted vendor domains.

Acceptance criteria:

- User can export CSV.
- Export includes original columns plus enriched fields.
- Export includes Ahrefs attribution for DR fields.

### 5.3 Non-Functional Requirements

Performance:

- CSV upload accepts 1,000 rows in MVP.
- First 100 rows should begin processing within 60 seconds.
- 1,000-row audit should complete within 30 minutes under normal upstream API conditions.

Reliability:

- Domain audit jobs must be resumable.
- 429 responses must pause and retry.
- Failed domain checks should not fail the entire audit.

Security:

- Users can only access their own audits.
- Uploaded files are private.
- API keys and service credentials are never exposed client-side.

Compliance and legal:

- Ahrefs DR attribution must be displayed wherever DR is shown.
- Product must not market itself as a raw DR resale API.
- Terms must clarify that scores are decision-support, not SEO guarantees.

## 6. Scoring Model

### 6.1 MVP Verdicts

- `Buy`: strong DR plus low risk, relevant, and fairly priced.
- `Negotiate`: decent quality but price appears high.
- `Review`: incomplete data or mixed signals.
- `Reject`: weak, risky, overpriced, failed crawl, or obvious link-farm signal.

### 6.2 Example Score Components

```text
quality_score = authority_score + trust_score + relevance_score
risk_score = outbound_link_risk + link_selling_risk + crawl_risk + history_risk
price_score = price_vs_authority + price_vs_risk
final_score = quality_score - risk_score - price_penalty
```

### 6.3 MVP Risk Flags

- Homepage unreachable.
- Domain redirects to unrelated domain.
- Very high external outbound-link count.
- Repeated terms like "write for us", "guest post", "sponsored post", "casino", "CBD", "payday loan" in obvious selling context.
- Recently changed niche based on Wayback snapshots, when detectable.
- DR high but no supporting trust signal found.
- Price very high relative to DR and risk.

## 7. Technical Specification

### 7.1 Recommended Stack

- Frontend: Next.js + TypeScript + Tailwind + shadcn/ui.
- Backend/database/storage/jobs: Convex.
- Auth: Better Auth with Convex integration.
- Email: Resend.
- Payments: Polar after validation.
- Deployment: Vercel + Convex.

### 7.2 Why This Stack

Convex fits the MVP because the product is an async workflow with live progress updates. It avoids managing Postgres queues, Redis, a separate worker, and storage integration during validation.

### 7.3 High-Level Architecture

```text
Next.js UI
  -> Better Auth session
  -> Convex mutations/queries/actions
  -> Convex storage for CSV/report files
  -> Convex scheduled functions for batch processing
  -> External APIs:
      - Ahrefs DR endpoint
      - Wayback CDX/API
      - RDAP/DNS
      - OpenPageRank/Tranco where available
      - Homepage crawler
  -> Resend completion email
```

### 7.4 Core Data Model

`users`

- auth-managed user profile.

`auditJobs`

- `userId`
- `name`
- `status`: `draft`, `queued`, `processing`, `completed`, `failed`
- `originalFileId`
- `resultFileId`
- `rowCount`
- `completedCount`
- `failedCount`
- `settings`
- `createdAt`
- `updatedAt`

`auditDomains`

- `auditJobId`
- `originalRow`
- `normalizedDomain`
- `price`
- `niche`
- `status`
- `signals`
- `score`
- `verdict`
- `reasons`
- `error`
- `createdAt`
- `updatedAt`

`domainCache`

- `normalizedDomain`
- `dr`
- `drFetchedAt`
- `crawlSignals`
- `crawlFetchedAt`
- `waybackSignals`
- `waybackFetchedAt`
- `dnsSignals`
- `dnsFetchedAt`

`usageEvents`

- `userId`
- `auditJobId`
- `eventType`
- `quantity`
- `createdAt`

### 7.5 Rate Limit Strategy

Observed Ahrefs behavior from local test:

- 80 concurrent-ish requests succeeded.
- 300-request burst hit 429 after 271 successes.
- 429 included `Retry-After: 60`.

MVP strategy:

- Process in conservative batches of 50 domains.
- Cache DR for 30 days.
- On 429, pause DR processing for `Retry-After` seconds.
- Never promise instant bulk completion.
- Keep audits asynchronous.

## 8. Pricing And Packaging

### 8.1 Validation Pricing

Manual/concierge phase:

- One-off audit: $49 for up to 500 domains.
- Larger one-off audit: $99 for up to 2,000 domains.

SaaS beta:

- Free: 25 rows/day, watermarked report.
- Starter: $39/month, 1,000 audited domains/month.
- Agency: $99/month, 5,000 audited domains/month, reports, saved settings.

### 8.2 Packaging Principle

Do not sell DR checks. Sell:

- vendor QA
- price audit
- risk flags
- client/vendor report
- time saved

## 9. Go-To-Market

### 9.1 Initial Validation Plan

1. Create landing page with payment link for one-off audit.
2. Offer manual audits to 50 SEO freelancers/agencies.
3. Ask users for real vendor lists.
4. Deliver enriched CSV/report manually or semi-automatically.
5. Track willingness to pay and repeated usage requests.

### 9.2 Acquisition Channels

- Direct outreach to SEO agencies and freelancers.
- Reddit communities: r/SEO, r/bigseo, r/TechSEO, r/linkbuilding.
- SEO Facebook groups.
- X/Twitter SEO community.
- Blog posts exposing fake DR and overpriced guest post lists.
- Free lead magnet: limited backlink vendor list checker.

### 9.3 Landing Page Promise

Primary headline:

> Stop buying backlinks from worthless link farms.

Subheadline:

> Upload a vendor list and get a clear report showing which domains are worth buying, overpriced, risky, or obvious junk.

## 10. Risks And Mitigations

| Risk | Probability | Impact | Mitigation |
| --- | --- | --- | --- |
| Ahrefs changes or blocks endpoint | Medium | High | Cache aggressively, make DR one signal, support fallback authority sources |
| Legal/licensing risk from DR resale | Medium | High | Do not sell raw DR API, show attribution, sell audit workflow |
| Crawl blockers reduce signal coverage | High | Medium | Treat failed crawl as a signal, avoid overpromising, add alternate checks |
| Scoring false positives | High | Medium | Show reasons, allow manual override, use `Review` for uncertain cases |
| Users expect traffic data we cannot provide cheaply | Medium | Medium | Position as vendor QA, not Ahrefs/Semrush replacement |
| Convex usage costs grow unexpectedly | Low early, medium later | Medium | Use indexes, limit live subscriptions, cache results, revisit Postgres if needed |
| Gray-hat customer segment causes brand risk | Medium | Medium | Market to agencies/in-house buyers, not PBN operators |

## 11. Milestones

### Phase 0: Concierge Validation

Timeline: 1-2 weeks

- Landing page.
- Payment link.
- Manual/semi-automated audit spreadsheet.
- 5 paid audits target.

### Phase 1: MVP Build

Timeline: 2-4 weeks

- Auth.
- CSV upload.
- Audit job creation.
- Background batch processor.
- DR lookup and cache.
- Basic homepage crawler.
- Results table.
- CSV export.

### Phase 2: Paid Beta

Timeline: 2 weeks

- Usage limits.
- Completion email.
- Audit summary report.
- Starter subscription.
- Manual quality review of scoring output.

### Phase 3: Agency Features

Timeline: after paid signal

- Saved settings.
- Vendor profiles.
- White-label reports.
- Team access.
- Higher row limits.

## 12. Open Questions

- Should first launch sell one-off audits or subscription from day one?
- Which supporting API should be added first after Ahrefs: Wayback, OpenPageRank, RDAP, or Tranco?
- What row limit is acceptable for paid beta without creating support burden?
- Should reports be PDF, HTML share links, or enriched CSV only for MVP?
- What exact thresholds should define outbound-link risk by niche?

## 13. Do Not Build Yet

- Public cheap DR API.
- Competitor authority monitor.
- Expired domain due diligence workflow.
- PBN neighborhood mapper.
- Full SEO dashboard.
- Marketplace or vendor directory.
- Browser extension.

These can be revisited only after the vendor QA workflow shows paid demand.
