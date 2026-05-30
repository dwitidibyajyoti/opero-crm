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
        primaryHref="/app/deals/new"
        primaryLabel="Create deal"
      />
      <main className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <DealBoard initialDeals={deals} initialQuery={query} />
      </main>
    </>
  );
}

