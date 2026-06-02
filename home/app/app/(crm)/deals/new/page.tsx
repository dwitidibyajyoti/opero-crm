import Link from "next/link";
import { Topbar } from "@/components/crm/Topbar";
import { DealForm } from "@/components/crm/DealForm";
import { getClients } from "@/lib/api/clients";
import { getDealStages } from "@/lib/api/deal-stages";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { User } from "lucide-react";

export default async function NewDealPage({
  searchParams,
}: {
  searchParams?: Promise<{ clientId?: string }>;
}) {
  const params = await searchParams;
  const preselectedClientId = params?.clientId ?? "";
  const [clients, stages] = await Promise.all([
    getClients().catch(() => []),
    getDealStages().catch(() => []),
  ]);

  return (
    <>
      <Topbar title="Create deal" subtitle="Define values, target close dates, and details to build your pipeline." />
      <main className="mx-auto w-full max-w-3xl px-6 py-10 lg:px-8">
        {clients.length === 0 ? (
          <Card className="border-dashed border-white/10 bg-white/[0.02] p-8 text-center">
            <CardContent className="flex flex-col items-center justify-center space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-muted-foreground ring-1 ring-white/10">
                <User className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold text-lg">No clients found</h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  You need to register at least one client in your CRM before you can create a business deal with them.
                </p>
              </div>
              <Button asChild className="mt-2">
                <Link href="/app/clients/new">Create your first client</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <DealForm
            mode="create"
            clients={clients}
            stages={stages}
            initialValues={{ clientId: preselectedClientId }}
          />
        )}
      </main>
    </>
  );
}
