import Link from "next/link";
import { Plus } from "lucide-react";
import { ClientsList } from "@/components/crm/ClientsList";
import { Topbar } from "@/components/crm/Topbar";
import { getClients } from "@/lib/api/clients";

export default async function ClientsPage({
  searchParams,
}: {
  searchParams?: Promise<{ q?: string }>;
}) {
  const params = await searchParams;
  const query = params?.q ?? "";
  

  const pageLimit = 10;
  const clients = await getClients(query, pageLimit, 0);
  return (
    <>
      <Topbar
        title="Clients"
        primaryHref="/app/clients/new"
        primaryLabel="Create client"
      />
      <main className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8 relative">
        {/* Mobile Page Header with Action */}
        <div className="flex items-center justify-between mb-4 lg:hidden">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">CRM</p>
            <h1 className="mt-0.5 text-xl font-bold tracking-tight text-foreground">Clients</h1>
          </div>
          <Link
            href="/app/clients/new"
            className="flex items-center gap-1 bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-md transition active:scale-95 border border-sky-400/20"
          >
            <Plus className="h-3.5 w-3.5" />
            Create
          </Link>
        </div>

        <ClientsList clients={clients} query={query} pageLimit={pageLimit} />
      </main>
    </>
  );
}
