"use client";

import { Trophy } from "lucide-react";
import { TopDeal, DynamicStage } from "@/lib/types/dashboard";
import { cn } from "@/lib/utils";
import { useCurrency } from "@/components/crm/CurrencyProvider";

const STAGE_STYLES: Record<string, string> = {
  lead: "bg-sky-400/10 text-sky-500 ring-sky-400/20 dark:text-sky-300",
  contacted: "bg-indigo-400/10 text-indigo-500 ring-indigo-400/20 dark:text-indigo-300",
  "proposal sent": "bg-amber-400/10 text-amber-600 ring-amber-400/20 dark:text-amber-300",
  proposal: "bg-amber-400/10 text-amber-600 ring-amber-400/20 dark:text-amber-300",
  won: "bg-emerald-400/10 text-emerald-600 ring-emerald-400/20 dark:text-emerald-300",
  lost: "bg-rose-400/10 text-rose-500 ring-rose-400/20 dark:text-rose-300",
};

function StageBadge({ stage }: { stage: DynamicStage }) {
  const nameKey = stage.name.toLowerCase().trim();
  let className = STAGE_STYLES[nameKey];

  if (!className) {
    if (stage.category === "WON") {
      className = "bg-emerald-400/10 text-emerald-600 ring-emerald-400/20 dark:text-emerald-300";
    } else if (stage.category === "LOST") {
      className = "bg-rose-400/10 text-rose-500 ring-rose-400/20 dark:text-rose-300";
    } else {
      className = "bg-sky-400/10 text-sky-500 ring-sky-400/20 dark:text-sky-300";
    }
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ring-1",
        className,
      )}
    >
      {stage.name}
    </span>
  );
}

function RankBadge({ rank }: { rank: number }) {
  const colors = [
    "bg-yellow-400/20 text-yellow-600 ring-yellow-400/30 dark:text-yellow-300",
    "bg-slate-400/20 text-slate-500 ring-slate-400/30 dark:text-slate-300",
    "bg-amber-600/20 text-amber-600 ring-amber-600/30 dark:text-amber-400",
  ];
  const cls = colors[rank - 1] ?? "bg-muted text-muted-foreground ring-border";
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
      <td className="px-4 py-3 sm:px-6">
        <div className="h-5 w-5 rounded-full bg-muted" />
      </td>
      <td className="px-4 py-3">
        <div className="h-3 w-3/4 rounded bg-muted" />
      </td>
      <td className="hidden px-4 py-3 sm:table-cell">
        <div className="h-3 w-2/3 rounded bg-muted" />
      </td>
      <td className="px-4 py-3">
        <div className="h-3 w-16 rounded bg-muted" />
      </td>
      <td className="hidden px-4 py-3 md:table-cell">
        <div className="h-4 w-14 rounded-full bg-muted" />
      </td>
    </tr>
  );
}

interface TopDealsTableProps {
  deals: TopDeal[];
  loading: boolean;
}

export function TopDealsTable({ deals, loading }: TopDealsTableProps) {
  const { formatCurrency } = useCurrency();
  return (
    <div className="rounded-2xl border border-border bg-card/80 shadow-glow backdrop-blur">
      <div className="flex items-center gap-2 px-4 pb-3 pt-4 sm:px-6 sm:pt-6 sm:pb-4">
        <Trophy className="h-4 w-4 text-yellow-500 dark:text-yellow-400" />
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:text-xs">
            Top
          </p>
          <h3 className="mt-1 text-sm font-semibold sm:text-base">Top Performing Deals</h3>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-border">
              <th className="w-10 px-4 py-2.5 text-left text-xs font-medium text-muted-foreground sm:px-6">
                #
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                Deal
              </th>
              <th className="hidden px-4 py-2.5 text-left text-xs font-medium text-muted-foreground sm:table-cell">
                Client
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-muted-foreground">
                Value
              </th>
              <th className="hidden px-4 py-2.5 text-left text-xs font-medium text-muted-foreground md:table-cell">
                Stage
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/50">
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
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-4 py-3 sm:px-6">
                    <RankBadge rank={i + 1} />
                  </td>
                  <td className="px-4 py-3 font-medium">{deal.title}</td>
                  <td className="hidden px-4 py-3 text-muted-foreground sm:table-cell">
                    {deal.clientName}
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(deal.value)}
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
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
