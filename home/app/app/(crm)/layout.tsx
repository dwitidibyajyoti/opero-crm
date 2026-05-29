import Link from "next/link";
import { redirect } from "next/navigation";

import { Sidebar } from "@/components/crm/Sidebar";
import { getServerAccessToken } from "@/lib/api/server";

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const token = await getServerAccessToken();

  if (!token) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.12),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.10),transparent_22%)]" />
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="border-b border-white/5 bg-background/40 px-6 py-4 backdrop-blur-xl lg:hidden">
            <Link href="/app" className="text-sm font-semibold">
              Opero CRM
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
