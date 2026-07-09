import type {
  AuditInputRow,
  AuditResultRow,
  AuditSignals,
  AuditSummary,
  AuditVerdict,
  RiskFlag,
} from "./types";

function authorityScore(dr: number | null): number {
  if (dr === null) return 0;
  if (dr >= 70) return 35;
  if (dr >= 50) return 28;
  if (dr >= 30) return 18;
  if (dr >= 15) return 10;
  return 4;
}

function pricePenalty(price: number | null | undefined, dr: number | null): number {
  if (!price || price <= 0 || dr === null) return 0;
  const pricePerDr = price / Math.max(dr, 1);

  if (pricePerDr > 12) return 24;
  if (pricePerDr > 8) return 16;
  if (pricePerDr > 5) return 8;
  return 0;
}

export function buildRiskFlags(
  row: AuditInputRow,
  signals: AuditSignals | null,
): RiskFlag[] {
  const flags: RiskFlag[] = [];

  if (!signals) {
    return [
      {
        code: "invalid_domain",
        severity: "high",
        message: "The domain could not be normalized.",
      },
    ];
  }

  const dr = signals.domainRating.value;
  const crawl = signals.crawl;

  if (crawl.error || !crawl.status || crawl.status >= 400) {
    flags.push({
      code: "crawl_failed",
      severity: "medium",
      message: "Homepage crawl failed or returned an error status.",
    });
  }

  if (crawl.externalLinkCount >= 80) {
    flags.push({
      code: "high_outbound_links",
      severity: "high",
      message: "Homepage has a very high number of external links.",
    });
  } else if (crawl.externalLinkCount >= 35) {
    flags.push({
      code: "high_outbound_links",
      severity: "medium",
      message: "Homepage has elevated external outbound links.",
    });
  }

  if (crawl.linkSellingTerms.length > 0) {
    flags.push({
      code: "link_selling_language",
      severity: "high",
      message: `Detected link-selling language: ${crawl.linkSellingTerms.join(", ")}.`,
    });
  }

  if (crawl.sponsoredOrNofollowCount >= 10) {
    flags.push({
      code: "sponsored_or_nofollow",
      severity: "medium",
      message: "Many sampled links are sponsored or nofollow.",
    });
  }

  if (dr !== null && dr < 15) {
    flags.push({
      code: "weak_authority",
      severity: "medium",
      message: "Domain Rating is weak for a paid placement.",
    });
  }

  const price = row.price ?? null;
  if (!price) {
    flags.push({
      code: "missing_price",
      severity: "low",
      message: "No placement price was provided, so price fairness was not scored.",
    });
  } else if (dr !== null && price / Math.max(dr, 1) > 8) {
    flags.push({
      code: "high_price",
      severity: "medium",
      message: "Price is high relative to Domain Rating.",
    });
  }

  return flags;
}

function riskPenalty(flags: RiskFlag[]): number {
  return flags.reduce((total, flag) => {
    if (flag.severity === "high") return total + 28;
    if (flag.severity === "medium") return total + 14;
    return total + 4;
  }, 0);
}

function verdictFromScore(score: number, flags: RiskFlag[]): AuditVerdict {
  if (flags.some((flag) => flag.severity === "high")) {
    return score >= 35 ? "review" : "reject";
  }

  if (score >= 58) return "buy";
  if (score >= 42) return "negotiate";
  if (score >= 25) return "review";
  return "reject";
}

function reasonsFor(verdict: AuditVerdict, flags: RiskFlag[], score: number): string[] {
  const reasons = flags
    .filter((flag) => flag.severity !== "low")
    .slice(0, 3)
    .map((flag) => flag.message);

  if (reasons.length > 0) {
    return reasons;
  }

  if (verdict === "buy") {
    return ["No major risk flags found in the MVP audit signals."];
  }

  if (verdict === "negotiate") {
    return ["Domain looks usable, but the quoted price or signal mix deserves negotiation."];
  }

  if (verdict === "review") {
    return ["Mixed or incomplete signals. Manual review recommended before purchase."];
  }

  return [`Low audit score (${score}). Reject unless there is strong manual context.`];
}

export function scoreAuditRow(
  row: AuditInputRow,
  normalizedDomain: string | null,
  signals: AuditSignals | null,
): AuditResultRow {
  if (!normalizedDomain || !signals) {
    const flags = buildRiskFlags(row, null);
    return {
      ...row,
      normalizedDomain,
      signals,
      score: 0,
      verdict: "reject",
      reasons: flags.map((flag) => flag.message),
      riskFlags: flags,
    };
  }

  const flags = buildRiskFlags(row, signals);
  const dr = signals.domainRating.value;
  const score = Math.max(
    0,
    Math.min(
      100,
      45 + authorityScore(dr) - riskPenalty(flags) - pricePenalty(row.price, dr),
    ),
  );
  const verdict = verdictFromScore(score, flags);

  return {
    ...row,
    normalizedDomain,
    signals,
    score,
    verdict,
    reasons: reasonsFor(verdict, flags, score),
    riskFlags: flags,
  };
}

export function summarizeResults(rows: AuditResultRow[]): AuditSummary {
  return rows.reduce<AuditSummary>(
    (summary, row) => {
      summary.total += 1;
      summary.completed += row.signals ? 1 : 0;
      summary[row.verdict] += 1;
      return summary;
    },
    {
      total: 0,
      completed: 0,
      buy: 0,
      negotiate: 0,
      review: 0,
      reject: 0,
    },
  );
}
