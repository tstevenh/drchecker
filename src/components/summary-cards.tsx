import { AlertTriangle, CheckCircle2, CircleDollarSign, Search } from "lucide-react";
import type { AuditSummary } from "@/lib/types";

type SummaryCardsProps = {
  summary: AuditSummary | null;
};

export function SummaryCards({ summary }: SummaryCardsProps) {
  const items = [
    {
      label: "Total",
      value: summary?.total ?? 0,
      icon: Search,
    },
    {
      label: "Buy",
      value: summary?.buy ?? 0,
      icon: CheckCircle2,
    },
    {
      label: "Negotiate",
      value: summary?.negotiate ?? 0,
      icon: CircleDollarSign,
    },
    {
      label: "Reject",
      value: summary?.reject ?? 0,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-md border border-border bg-card p-4"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{item.label}</p>
            <item.icon className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="mt-2 text-2xl font-semibold">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
