import { ClientForm } from "@/components/crm/ClientForm";
import { Topbar } from "@/components/crm/Topbar";

export default function NewClientPage() {
  return (
    <>
      <Topbar title="Create client" subtitle="Add contact details and notes. Deals come next." />
      <main className="mx-auto w-full max-w-3xl px-3 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
        <ClientForm mode="create" />
      </main>
    </>
  );
}
