import type { AuditInputRow, NormalizedDomain } from "./types";

const DOMAIN_PATTERN =
  /^(?!-)(?:[a-z0-9-]{1,63}\.)+[a-z]{2,63}$/i;

export function normalizeDomain(input: string): NormalizedDomain {
  const trimmed = input.trim();

  if (!trimmed) {
    return { input, domain: null, error: "Domain is empty" };
  }

  let candidate = trimmed;

  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const url = new URL(candidate);
    const hostname = url.hostname
      .toLowerCase()
      .replace(/^www\./, "")
      .replace(/\.$/, "");

    if (!DOMAIN_PATTERN.test(hostname)) {
      return { input, domain: null, error: "Domain format is invalid" };
    }

    return { input, domain: hostname };
  } catch {
    return { input, domain: null, error: "Domain could not be parsed" };
  }
}

export function dedupeRows(rows: AuditInputRow[]): AuditInputRow[] {
  const seen = new Set<string>();
  const output: AuditInputRow[] = [];

  for (const row of rows) {
    const normalized = normalizeDomain(row.domain);
    const key = normalized.domain ?? `invalid:${row.domain.trim()}`;

    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    output.push(row);
  }

  return output;
}

export function parsePrice(value: unknown): number | null {
  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  const cleaned = String(value).replace(/[$,\s]/g, "");
  if (!cleaned) {
    return null;
  }

  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}
