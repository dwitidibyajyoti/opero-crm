"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RecentClient } from "@/lib/types/dashboard";
import { formatDate } from "@/lib/utils";

interface RecentClientsTableProps {
  clients: RecentClient[];
  loading: boolean;
}

// ── Mobile skeleton card ──────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="animate-pulse space-y-2 rounded-xl border border-border/50 bg-muted/20 p-3">
      <div className="h-3 w-2/3 rounded bg-muted" />
      <div className="h-2.5 w-1/2 rounded bg-muted" />
      <div className="h-2 w-1/3 rounded bg-muted" />
    </div>
  );
}

// ── Desktop skeleton row ──────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      <td className="px-5 py-3">
        <div className="h-3 w-3/4 rounded bg-muted" />
      </td>
      <td className="px-4 py-3">
        <div className="h-3 w-2/3 rounded bg-muted" />
      </td>
      <td className="hidden px-4 py-3 md:table-cell">
        <div className="h-3 w-3/4 rounded bg-muted" />
      </td>
      <td className="hidden px-4 py-3 xl:table-cell">
        <div className="h-3 w-1/2 rounded bg-muted" />
      </td>
    </tr>
  );
}

export function RecentClientsTable({ clients, loading }: RecentClientsTableProps) {
  return (
    <div className="rounded-2xl border border-border bg-card/80 shadow-glow backdrop-blur">
      {/* Card header */}
      <div className="flex items-center justify-between px-4 pb-3 pt-4 sm:px-5 sm:pt-5 sm:pb-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Clients
          </p>
          <h3 className="mt-1 text-sm font-semibold sm:text-base">Recent Clients</h3>
        </div>
        <Link
          href="/app/clients"
          className="flex items-center gap-1 text-xs text-sky-500 transition-colors hover:text-sky-400"
        >
          View all <ArrowRight className="h-3 w-3" />
        </Link>
      </div>

      {/* ── MOBILE: card list (hidden on sm+) ───────────────────────────────── */}
      <div className="sm:hidden">
        {loading ? (
          <div className="space-y-2 px-4 pb-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : clients.length === 0 ? (
          <p className="px-4 pb-6 text-center text-sm text-muted-foreground">
            No clients in this period
          </p>
        ) : (
          <div className="divide-y divide-border/40">
            {clients.map((client) => (
              <div key={client.id} className="flex items-center gap-3 px-4 py-3">
                {/* Avatar initial */}
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-500/10 text-xs font-bold text-sky-500 ring-1 ring-sky-400/20">
                  {client.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{client.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {client.company ?? client.email ?? "—"}
                  </p>
                </div>
                <p className="shrink-0 text-[10px] text-muted-foreground/60">
                  {formatDate(client.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── DESKTOP: table (hidden below sm) ─────────────────────────────────── */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-border">
              <th className="px-5 py-2.5 text-left text-xs font-medium text-muted-foreground">
                Name
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                Company
              </th>
              <th className="hidden px-4 py-2.5 text-left text-xs font-medium text-muted-foreground md:table-cell">
                Email
              </th>
              <th className="hidden px-4 py-2.5 text-left text-xs font-medium text-muted-foreground xl:table-cell">
                Created
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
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
                <tr key={client.id} className="transition-colors hover:bg-muted/30">
                  <td className="px-5 py-3 font-medium">{client.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {client.company ?? "—"}
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                    {client.email ?? "—"}
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground xl:table-cell">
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
