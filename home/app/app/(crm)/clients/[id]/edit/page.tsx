import { notFound } from "next/navigation";

import { ClientForm } from "@/components/crm/ClientForm";
import { Topbar } from "@/components/crm/Topbar";
import { getClient } from "@/lib/api/clients";

export default async function EditClientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const clientId = Number(id);

  if (!Number.isFinite(clientId)) {
    notFound();
  }

  const client = await getClient(clientId).catch(() => null);

  if (!client) {
    notFound();
  }

  return (
    <>
      <Topbar title="Edit client" subtitle="Update contact details and notes." />
      <main className="mx-auto w-full max-w-3xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <ClientForm
          mode="edit"
          clientId={client.id}
          initialValues={{
            name: client.name ?? "",
            company: client.company ?? "",
            phone: client.phone ?? "",
            email: client.email ?? "",
            gstin: client.gstin ?? "",
            notes: client.notes ?? "",
          }}
        />
      </main>
    </>
  );
}
