import { NextResponse } from "next/server";
import { fetchDomainRating } from "@/lib/ahrefs";
import { crawlHomepage } from "@/lib/crawler";
import { dedupeRows, normalizeDomain } from "@/lib/domain";
import { persistAuditIfAuthenticated } from "@/lib/audit-persistence";
import { scoreAuditRow, summarizeResults } from "@/lib/scoring";
import type { AuditInputRow, AuditResponse, AuditSignals } from "@/lib/types";

export const maxDuration = 60;

type AuditRequest = {
  rows?: AuditInputRow[];
};

async function auditOne(row: AuditInputRow) {
  const normalized = normalizeDomain(row.domain);

  if (!normalized.domain) {
    return scoreAuditRow(row, null, null);
  }

  const [domainRating, crawl] = await Promise.all([
    fetchDomainRating(normalized.domain),
    crawlHomepage(normalized.domain),
  ]);

  const signals: AuditSignals = {
    domainRating,
    crawl,
  };

  return scoreAuditRow(row, normalized.domain, signals);
}

async function auditInBatches(rows: AuditInputRow[], batchSize = 5) {
  const results = [];

  for (let index = 0; index < rows.length; index += batchSize) {
    const batch = rows.slice(index, index + batchSize);
    const batchResults = await Promise.all(batch.map((row) => auditOne(row)));
    results.push(...batchResults);
  }

  return results;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AuditRequest;
    const rows = dedupeRows(body.rows ?? []).slice(0, 100);

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Provide at least one domain row." },
        { status: 400 },
      );
    }

    const results = await auditInBatches(rows);
    const response: AuditResponse = {
      results,
      summary: summarizeResults(results),
      attribution: "Domain Rating by Ahrefs",
    };
    response.savedAuditJobId = await persistAuditIfAuthenticated(rows, response);

    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Audit request failed.",
      },
      { status: 500 },
    );
  }
}
