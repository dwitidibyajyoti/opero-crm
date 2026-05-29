import { DealBoard } from "@/components/crm/DealBoard";
import { Topbar } from "@/components/crm/Topbar";
import { getDeals } from "@/lib/api/deals";

export default async function DealsPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params?.q ?? "";
  const deals = await getDeals(query).catch(() => []);

  return (
    <>
      <Topbar
        title="Deals"
        subtitle="Lead → Contacted → Proposal Sent → Won → Lost. Drag to update stage."
        primaryHref="/app/deals/new"
        primaryLabel="Create deal"
      />
      <main className="mx-auto w-full max-w-7xl px-6 py-10 lg:px-8">
        <DealBoard initialDeals={deals} initialQuery={query} />
      </main>
    </>
  );
}

