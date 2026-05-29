"use client";

import { Trophy } from "lucide-react";
import { TopDeal, Stage } from "@/lib/types/dashboard";
import { formatCurrency, cn } from "@/lib/utils";

const STAGE_STYLES: Record<Stage, { label: string; className: string }> = {
  LEAD: { label: "Lead", className: "bg-sky-400/10 text-sky-300 ring-sky-400/20" },
  CONTACTED: { label: "Contacted", className: "bg-indigo-400/10 text-indigo-300 ring-indigo-400/20" },
  PROPOSAL_SENT: { label: "Proposal", className: "bg-amber-400/10 text-amber-300 ring-amber-400/20" },
  WON: { label: "Won", className: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/20" },
  LOST: { label: "Lost", className: "bg-rose-400/10 text-rose-300 ring-rose-400/20" },
};

function StageBadge({ stage }: { stage: Stage }) {
  const meta = STAGE_STYLES[stage];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-medium ring-1",
        meta.className,
      )}
    >
      {meta.label}
    </span>
  );
}

function RankBadge({ rank }: { rank: number }) {
  const colors = [
    "bg-yellow-400/20 text-yellow-300 ring-yellow-400/30",
    "bg-slate-400/20 text-slate-300 ring-slate-400/30",
    "bg-amber-600/20 text-amber-400 ring-amber-600/30",
  ];
  const cls = colors[rank - 1] ?? "bg-white/10 text-muted-foreground ring-white/10";
  return (
    <span
      className={cn(
        "inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ring-1",
        cls,
      )}
    >
      {rank}
    </span>
  );
}

function SkeletonRow() {
  return (
    <tr className="animate-pulse">
      {[5, 50, 35, 20, 20].map((w, i) => (
        <td key={i} className="px-4 py-3">
          <div
            className="h-3 rounded bg-white/10"
            style={{ width: w === 5 ? "20px" : `${w}%` }}
          />
        </td>
      ))}
    </tr>
  );
}

interface TopDealsTableProps {
  deals: TopDeal[];
  loading: boolean;
}

export function TopDealsTable({ deals, loading }: TopDealsTableProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-card/80 shadow-glow backdrop-blur">
      <div className="flex items-center gap-2 px-6 pt-6 pb-4">
        <Trophy className="h-4 w-4 text-yellow-400" />
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Top
          </p>
          <h3 className="mt-1 text-base font-semibold">Top Performing Deals</h3>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-white/5">
              <th className="px-6 py-2.5 text-left text-xs font-medium text-muted-foreground w-10">
                #
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                Deal
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground hidden sm:table-cell">
                Client
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                Value
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground hidden md:table-cell">
                Stage
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
            ) : deals.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-6 py-8 text-center text-sm text-muted-foreground"
                >
                  No deals in this period
                </td>
              </tr>
            ) : (
              deals.map((deal, i) => (
                <tr
                  key={deal.id}
                  className="transition-colors hover:bg-white/[0.02]"
                >
                  <td className="px-6 py-3">
                    <RankBadge rank={i + 1} />
                  </td>
                  <td className="px-4 py-3 font-medium">{deal.title}</td>
                  <td className="px-4 py-3 text-muted-foreground hidden sm:table-cell">
                    {deal.clientName}
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-400">
                    {formatCurrency(deal.value)}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <StageBadge stage={deal.stage} />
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
