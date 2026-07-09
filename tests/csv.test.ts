import { describe, expect, it } from "vitest";
import { parseCsvToRows, rowsToCsv } from "@/lib/csv";
import type { AuditResultRow } from "@/lib/types";

describe("parseCsvToRows", () => {
  it("maps common vendor CSV columns", () => {
    const rows = parseCsvToRows(`Website,Cost,Category,Notes
example.com,$99,Tech,Test row`);

    expect(rows).toEqual([
      {
        domain: "example.com",
        price: 99,
        niche: "Tech",
        notes: "Test row",
      },
    ]);
  });
});

describe("rowsToCsv", () => {
  it("includes attribution column", () => {
    const csv = rowsToCsv([
      {
        domain: "example.com",
        normalizedDomain: "example.com",
        price: 99,
        signals: null,
        score: 0,
        verdict: "reject",
        reasons: ["Invalid"],
        riskFlags: [],
      } satisfies AuditResultRow,
    ]);

    expect(csv).toContain("Domain Rating by Ahrefs");
  });
});
