import { makeFunctionReference } from "convex/server";
import { fetchOptionalAuthMutation } from "@/lib/auth-server";
import type { AuditInputRow, AuditResponse, AuditResultRow } from "@/lib/types";

type PersistAuditArgs = {
  sourceRows: unknown[];
  results: Array<{
    normalizedDomain: string | null;
    score: number;
    verdict: AuditResultRow["verdict"];
    row: unknown;
  }>;
  summary: unknown;
  attribution: string;
};

type PersistAuditResult = {
  jobId: string;
};

const saveCompletedAudit = makeFunctionReference<
  "mutation",
  PersistAuditArgs,
  PersistAuditResult
>("audits:saveCompletedAudit");

function toConvexValue(value: unknown) {
  return JSON.parse(JSON.stringify(value)) as unknown;
}

export async function persistAuditIfAuthenticated(
  sourceRows: AuditInputRow[],
  response: AuditResponse,
) {
  try {
    const result = await fetchOptionalAuthMutation(saveCompletedAudit, {
      sourceRows: toConvexValue(sourceRows) as unknown[],
      results: response.results.map((row) => ({
        normalizedDomain: row.normalizedDomain,
        score: row.score,
        verdict: row.verdict,
        row: toConvexValue(row),
      })),
      summary: toConvexValue(response.summary),
      attribution: response.attribution,
    });

    return result?.jobId ?? null;
  } catch {
    return null;
  }
}
