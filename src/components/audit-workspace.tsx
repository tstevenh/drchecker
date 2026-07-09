"use client";

import { useMemo, useState } from "react";
import { Download, FileSpreadsheet, Loader2, Play, Wand2 } from "lucide-react";
import { ResultsTable } from "@/components/results-table";
import { SummaryCards } from "@/components/summary-cards";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { parseCsvToRows } from "@/lib/csv";
import { sampleVendorCsv } from "@/lib/sample-data";
import type { AuditResponse, AuditResultRow } from "@/lib/types";

type Status = "idle" | "auditing" | "done" | "error";

export function AuditWorkspace() {
  const [csvText, setCsvText] = useState(sampleVendorCsv);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<AuditResponse | null>(null);

  const rows = useMemo(() => {
    try {
      return parseCsvToRows(csvText);
    } catch {
      return [];
    }
  }, [csvText]);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setCsvText(await file.text());
  }

  async function runAudit() {
    setStatus("auditing");
    setError(null);
    setResponse(null);

    try {
      const parsedRows = parseCsvToRows(csvText);
      const auditResponse = await fetch("/api/audit", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({ rows: parsedRows }),
      });

      const data = (await auditResponse.json()) as AuditResponse & {
        error?: string;
      };

      if (!auditResponse.ok) {
        throw new Error(data.error ?? "Audit failed");
      }

      setResponse(data);
      setStatus("done");
    } catch (auditError) {
      setError(
        auditError instanceof Error ? auditError.message : "Audit failed",
      );
      setStatus("error");
    }
  }

  async function exportCsv(rowsToExport: AuditResultRow[]) {
    const exportResponse = await fetch("/api/export", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({ rows: rowsToExport }),
    });

    const blob = await exportResponse.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "backlink-vendor-audit.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
      <section className="space-y-4">
        <div className="rounded-md border border-border bg-card p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Vendor list</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Paste a CSV with domain, optional price, niche, and notes.
              </p>
            </div>
            <FileSpreadsheet className="h-5 w-5 text-muted-foreground" />
          </div>

          <div className="space-y-3">
            <Input
              type="file"
              accept=".csv,text/csv"
              onChange={(event) => handleFile(event.target.files?.[0])}
            />
            <Textarea
              value={csvText}
              spellCheck={false}
              onChange={(event) => setCsvText(event.target.value)}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setCsvText(sampleVendorCsv)}
            >
              <Wand2 className="h-4 w-4" />
              Load sample
            </Button>
            <Button
              type="button"
              onClick={runAudit}
              disabled={status === "auditing" || rows.length === 0}
            >
              {status === "auditing" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              Audit {rows.length || ""} domains
            </Button>
          </div>

          {error ? (
            <p className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}
        </div>

        <div className="rounded-md border border-border bg-card p-4 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">CSV columns recognized</p>
          <p className="mt-2">
            Domain: <code>domain</code>, <code>url</code>, <code>website</code>,
            <code> site</code>
          </p>
          <p>
            Price: <code>price</code>, <code>cost</code>, <code>fee</code>,
            <code> amount</code>
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">Audit results</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Prioritize rejections first, then negotiate questionable prices.
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            disabled={!response?.results.length}
            onClick={() => response?.results && exportCsv(response.results)}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>

        <SummaryCards summary={response?.summary ?? null} />
        <ResultsTable rows={response?.results ?? []} />
      </section>
    </div>
  );
}
