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
  const clients = await getClients(query);

  return (
    <>
      <Topbar
        title="Clients"
        primaryHref="/app/clients/new"
        primaryLabel="Create client"
      />
      <main className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <ClientsList clients={clients} query={query} />
      </main>
    </>
  );
}
