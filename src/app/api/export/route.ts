import { NextResponse } from "next/server";
import { rowsToCsv } from "@/lib/csv";
import type { AuditResultRow } from "@/lib/types";

type ExportRequest = {
  rows?: AuditResultRow[];
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ExportRequest;
    const csv = rowsToCsv(body.rows ?? []);

    return new NextResponse(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": "attachment; filename=\"backlink-vendor-audit.csv\"",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Export request failed.",
      },
      { status: 500 },
    );
  }
}
