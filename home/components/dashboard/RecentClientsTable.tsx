"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RecentClient } from "@/lib/types/dashboard";
import { formatDate } from "@/lib/utils";

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {[60, 40, 50, 30].map((w, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-3 rounded bg-white/10" style={{ width: `${w}%` }} />
        </td>
      ))}
    </tr>
  );
}

interface RecentClientsTableProps {
  clients: RecentClient[];
  loading: boolean;
}

export function RecentClientsTable({ clients, loading }: RecentClientsTableProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-card/80 shadow-glow backdrop-blur">
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-6 pb-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Clients
          </p>
          <h3 className="mt-1 text-base font-semibold">Recent Clients</h3>
        </div>
        <Link
          href="/app/clients"
          className="flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 transition-colors"
        >
          View all <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-white/5">
              <th className="px-6 py-2.5 text-left text-xs font-medium text-muted-foreground">
                Name
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                Company
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground hidden md:table-cell">
                Email
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground hidden lg:table-cell">
                Created
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
            ) : clients.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-6 py-8 text-center text-sm text-muted-foreground"
                >
                  No clients in this period
                </td>
              </tr>
            ) : (
              clients.map((client) => (
                <tr
                  key={client.id}
                  className="transition-colors hover:bg-white/[0.02]"
                >
                  <td className="px-6 py-3 font-medium">{client.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {client.company ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                    {client.email ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground hidden lg:table-cell">
                    {formatDate(client.createdAt)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
