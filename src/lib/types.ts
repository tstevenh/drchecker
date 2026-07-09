export type AuditVerdict = "buy" | "negotiate" | "review" | "reject";

export type AuditInputRow = {
  domain: string;
  price?: number | null;
  niche?: string;
  notes?: string;
};

export type NormalizedDomain = {
  input: string;
  domain: string | null;
  error?: string;
};

export type DomainRatingSignal = {
  value: number | null;
  license?: string;
  source: "ahrefs";
  fetchedAt: string;
  error?: string;
  retryAfterSeconds?: number;
};

export type CrawlSignal = {
  finalUrl: string | null;
  status: number | null;
  title: string | null;
  metaDescription: string | null;
  externalLinkCount: number;
  totalLinkCount: number;
  sponsoredOrNofollowCount: number;
  linkSellingTerms: string[];
  fetchedAt: string;
  error?: string;
};

export type AuditSignals = {
  domainRating: DomainRatingSignal;
  crawl: CrawlSignal;
};

export type RiskFlag = {
  code:
    | "invalid_domain"
    | "crawl_failed"
    | "high_outbound_links"
    | "link_selling_language"
    | "weak_authority"
    | "high_price"
    | "missing_price"
    | "sponsored_or_nofollow";
  severity: "low" | "medium" | "high";
  message: string;
};

export type AuditResultRow = AuditInputRow & {
  normalizedDomain: string | null;
  signals: AuditSignals | null;
  score: number;
  verdict: AuditVerdict;
  reasons: string[];
  riskFlags: RiskFlag[];
};

export type AuditSummary = {
  total: number;
  completed: number;
  buy: number;
  negotiate: number;
  review: number;
  reject: number;
};

export type AuditResponse = {
  results: AuditResultRow[];
  summary: AuditSummary;
  attribution: string;
  savedAuditJobId?: string | null;
};
