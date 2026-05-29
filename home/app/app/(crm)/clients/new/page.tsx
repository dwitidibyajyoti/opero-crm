import { ClientForm } from "@/components/crm/ClientForm";
import { Topbar } from "@/components/crm/Topbar";

export default function NewClientPage() {
  return (
    <>
      <Topbar title="Create client" subtitle="Add contact details and notes. Deals come next." />
      <main className="mx-auto w-full max-w-3xl px-6 py-10 lg:px-8">
        <ClientForm mode="create" />
      </main>
    </>
  );
}
