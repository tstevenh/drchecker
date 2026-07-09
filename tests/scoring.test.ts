import { describe, expect, it } from "vitest";
import { scoreAuditRow, summarizeResults } from "@/lib/scoring";
import type { AuditSignals } from "@/lib/types";

function signals(overrides: Partial<AuditSignals> = {}): AuditSignals {
  return {
    domainRating: {
      value: 65,
      source: "ahrefs",
      fetchedAt: "2026-07-09T00:00:00.000Z",
    },
    crawl: {
      finalUrl: "https://example.com",
      status: 200,
      title: "Example",
      metaDescription: "Example site",
      externalLinkCount: 10,
      totalLinkCount: 20,
      sponsoredOrNofollowCount: 0,
      linkSellingTerms: [],
      fetchedAt: "2026-07-09T00:00:00.000Z",
    },
    ...overrides,
  };
}

describe("scoreAuditRow", () => {
  it("returns buy for strong low-risk domains", () => {
    const result = scoreAuditRow(
      { domain: "example.com", price: 100 },
      "example.com",
      signals(),
    );

    expect(result.verdict).toBe("buy");
    expect(result.score).toBeGreaterThanOrEqual(58);
  });

  it("rejects domains with obvious link-selling language", () => {
    const result = scoreAuditRow(
      { domain: "spam.test", price: 200 },
      "spam.test",
      signals({
        crawl: {
          finalUrl: "https://spam.test",
          status: 200,
          title: "Guest posts available",
          metaDescription: "Buy sponsored post packages",
          externalLinkCount: 90,
          totalLinkCount: 100,
          sponsoredOrNofollowCount: 20,
          linkSellingTerms: ["guest post", "sponsored post"],
          fetchedAt: "2026-07-09T00:00:00.000Z",
        },
      }),
    );

    expect(result.verdict).toBe("reject");
    expect(result.riskFlags.some((flag) => flag.code === "link_selling_language")).toBe(true);
  });
});

describe("summarizeResults", () => {
  it("counts verdicts", () => {
    const rows = [
      scoreAuditRow({ domain: "a.com" }, "a.com", signals()),
      scoreAuditRow({ domain: "bad" }, null, null),
    ];

    expect(summarizeResults(rows)).toMatchObject({
      total: 2,
      buy: 1,
      reject: 1,
    });
  });
});
