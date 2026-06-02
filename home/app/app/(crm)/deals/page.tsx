import Link from "next/link";
import { Plus } from "lucide-react";
import { DealBoard } from "@/components/crm/DealBoard";
import { Topbar } from "@/components/crm/Topbar";
import { getDeals } from "@/lib/api/deals";
import { getDealStages } from "@/lib/api/deal-stages";

export const dynamic = "force-dynamic";

export default async function DealsPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params?.q ?? "";
  const [deals, stages] = await Promise.all([
    getDeals(query).catch(() => []),
    getDealStages().catch(() => []),
  ]);

  return (
    <>
      <Topbar
        title="Deals"
        primaryHref="/app/deals/new"
        primaryLabel="Create deal"
      />
      <main className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8 relative">
        {/* Mobile Page Header with Action */}
        <div className="flex items-center justify-between mb-4 lg:hidden">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">CRM</p>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-foreground">Deals</h1>
          </div>
          <Link
            href="/app/deals/new"
            className="flex items-center gap-1 bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-md transition active:scale-95 border border-sky-400/20"
          >
            <Plus className="h-3.5 w-3.5" />
            Create
          </Link>
        </div>

        <DealBoard initialDeals={deals} initialStages={stages} initialQuery={query} />
      </main>
    </>
  );
}

