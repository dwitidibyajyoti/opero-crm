import { notFound } from "next/navigation";
import { Topbar } from "@/components/crm/Topbar";
import { DealForm } from "@/components/crm/DealForm";
import { getDeal } from "@/lib/api/deals";
import { getClients } from "@/lib/api/clients";

function formatDateForInput(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default async function EditDealPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dealId = Number(id);

  if (!Number.isFinite(dealId)) {
    notFound();
  }

  const [deal, clients] = await Promise.all([
    getDeal(dealId).catch(() => null),
    getClients().catch(() => []),
  ]);

  if (!deal) {
    notFound();
  }

  return (
    <>
      <Topbar title="Edit deal" subtitle="Update value, stage, close expectations, and details." />
      <main className="mx-auto w-full max-w-3xl px-6 py-10 lg:px-8">
        <DealForm
          mode="edit"
          dealId={deal.id}
          clients={clients}
          initialValues={{
            title: deal.title ?? "",
            value: deal.value ? String(deal.value) : "",
            clientId: deal.clientId ? String(deal.clientId) : "",
            stage: deal.stage ?? "LEAD",
            startDate: formatDateForInput(deal.startDate),
            dueDate: formatDateForInput(deal.dueDate),
            description: deal.description ?? "",
            notes: deal.notes ?? "",
          }}
        />
      </main>
    </>
  );
}
