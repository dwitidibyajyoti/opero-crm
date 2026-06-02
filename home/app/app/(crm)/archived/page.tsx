import { ArchivedDealsList } from "@/components/crm/ArchivedDealsList";
import { Topbar } from "@/components/crm/Topbar";
import { getDeals } from "@/lib/api/deals";
import { getClients } from "@/lib/api/clients";
import { getDealStages } from "@/lib/api/deal-stages";

export const dynamic = "force-dynamic";

export default async function ArchivedDealsPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params?.q ?? "";

  const pageLimit = 15;
  const [deals, stages, clients] = await Promise.all([
    getDeals(query, true, pageLimit, 0).catch(() => []),
    getDealStages().catch(() => []),
    getClients().catch(() => []),
  ]);

  return (
    <>
      <Topbar
        title="Archived Deals"
        subtitle="View, search, restore or permanently delete your archived deals."
      />
      <main className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8 relative animate-in fade-in duration-300">
        {/* Mobile Page Header */}
        <div className="flex flex-col mb-4 lg:hidden">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">CRM</p>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight text-foreground">Archived Deals</h1>
        </div>

        <ArchivedDealsList
          deals={deals}
          stages={stages}
          clients={clients}
          query={query}
          pageLimit={pageLimit}
        />
      </main>
    </>
  );
}
