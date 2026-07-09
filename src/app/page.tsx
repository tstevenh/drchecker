import { ShieldCheck } from "lucide-react";
import { AccountPanel } from "@/components/account-panel";
import { AuditWorkspace } from "@/components/audit-workspace";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
          <div className="max-w-3xl">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <ShieldCheck className="h-4 w-4" />
              Independent backlink vendor due diligence
            </div>
            <h1 className="text-3xl font-semibold tracking-normal sm:text-4xl">
              Backlink Vendor QA
            </h1>
            <p className="mt-3 max-w-2xl text-base text-muted-foreground">
              Upload a vendor list and flag risky, overpriced, fake-looking, or
              low-quality domains before you buy placements.
            </p>
          </div>
          <div className="flex flex-col items-stretch gap-2 sm:items-end">
            <div className="rounded-md border border-border bg-card px-3 py-2 text-sm text-muted-foreground">
              Domain Rating by Ahrefs
            </div>
            <AccountPanel />
          </div>
        </header>

        <AuditWorkspace />
      </div>
    </main>
  );
}
