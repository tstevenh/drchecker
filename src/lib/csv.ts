import Papa from "papaparse";
import type { AuditInputRow, AuditResultRow } from "./types";
import { parsePrice } from "./domain";

type RawCsvRow = Record<string, unknown>;

const DOMAIN_KEYS = ["domain", "url", "website", "site", "target", "publisher"];
const PRICE_KEYS = ["price", "cost", "fee", "amount", "placement price"];
const NICHE_KEYS = ["niche", "category", "topic", "vertical"];
const NOTES_KEYS = ["notes", "note", "comment", "comments"];

function findValue(row: RawCsvRow, keys: string[]): unknown {
  const normalizedEntries = Object.entries(row).map(([key, value]) => [
    key.trim().toLowerCase(),
    value,
  ] as const);

  for (const key of keys) {
    const match = normalizedEntries.find(([entryKey]) => entryKey === key);
    if (match) {
      return match[1];
    }
  }

  return undefined;
}

export function parseCsvToRows(csvText: string): AuditInputRow[] {
  const parsed = Papa.parse<RawCsvRow>(csvText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (header) => header.trim(),
  });

  if (parsed.errors.length > 0) {
    throw new Error(parsed.errors[0]?.message ?? "CSV could not be parsed");
  }

  return parsed.data
    .map((row) => {
      const domainValue = findValue(row, DOMAIN_KEYS);
      const priceValue = findValue(row, PRICE_KEYS);
      const nicheValue = findValue(row, NICHE_KEYS);
      const notesValue = findValue(row, NOTES_KEYS);

      return {
        domain: String(domainValue ?? "").trim(),
        price: parsePrice(priceValue),
        niche: nicheValue ? String(nicheValue).trim() : "",
        notes: notesValue ? String(notesValue).trim() : "",
      };
    })
    .filter((row) => row.domain.length > 0);
}

export function rowsToCsv(rows: AuditResultRow[]): string {
  return Papa.unparse(
    rows.map((row) => ({
      domain: row.domain,
      normalized_domain: row.normalizedDomain ?? "",
      price: row.price ?? "",
      niche: row.niche ?? "",
      dr: row.signals?.domainRating.value ?? "",
      crawl_status: row.signals?.crawl.status ?? "",
      outbound_links: row.signals?.crawl.externalLinkCount ?? "",
      nofollow_sponsored_links:
        row.signals?.crawl.sponsoredOrNofollowCount ?? "",
      score: row.score,
      verdict: row.verdict,
      reasons: row.reasons.join("; "),
      risk_flags: row.riskFlags.map((flag) => flag.code).join("; "),
      attribution: "Domain Rating by Ahrefs",
    })),
  );
}
