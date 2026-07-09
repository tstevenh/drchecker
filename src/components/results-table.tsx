"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AuditResultRow, AuditVerdict } from "@/lib/types";

type ResultsTableProps = {
  rows: AuditResultRow[];
};

const verdictTone: Record<AuditVerdict, "green" | "amber" | "blue" | "red"> = {
  buy: "green",
  negotiate: "amber",
  review: "blue",
  reject: "red",
};

const filters: Array<AuditVerdict | "all"> = [
  "all",
  "buy",
  "negotiate",
  "review",
  "reject",
];

export function ResultsTable({ rows }: ResultsTableProps) {
  const [filter, setFilter] = useState<AuditVerdict | "all">("all");
  const filteredRows = useMemo(() => {
    if (filter === "all") return rows;
    return rows.filter((row) => row.verdict === filter);
  }, [filter, rows]);

  if (rows.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Audit results will appear here.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {filters.map((item) => (
          <Button
            key={item}
            type="button"
            variant={filter === item ? "primary" : "secondary"}
            className="h-8 px-3 text-xs capitalize"
            onClick={() => setFilter(item)}
          >
            {item}
          </Button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-md border border-border bg-card">
        <table className="min-w-full divide-y divide-border text-sm">
          <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Domain</th>
              <th className="px-4 py-3">DR</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Outbound</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Verdict</th>
              <th className="px-4 py-3">Reasons</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredRows.map((row) => (
              <tr key={`${row.domain}-${row.normalizedDomain}`}>
                <td className="px-4 py-3">
                  <div className="font-medium">
                    {row.normalizedDomain ?? row.domain}
                  </div>
                  {row.signals?.crawl.title ? (
                    <div className="mt-1 max-w-72 truncate text-xs text-muted-foreground">
                      {row.signals.crawl.title}
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  {row.signals?.domainRating.value ?? "—"}
                </td>
                <td className="px-4 py-3">
                  {row.price ? `$${row.price.toLocaleString()}` : "—"}
                </td>
                <td className="px-4 py-3">
                  {row.signals?.crawl.externalLinkCount ?? "—"}
                </td>
                <td className="px-4 py-3">{row.score}</td>
                <td className="px-4 py-3">
                  <Badge tone={verdictTone[row.verdict]} className="capitalize">
                    {row.verdict}
                  </Badge>
                </td>
                <td className="max-w-md px-4 py-3 text-muted-foreground">
                  {row.reasons.join(" ")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs text-muted-foreground">
        Domain Rating by Ahrefs. Verdicts are decision-support signals, not SEO guarantees.
      </p>
    </div>
  );
}
