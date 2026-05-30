"use client";

import {
  Users,
  TrendingUp,
  Trophy,
  XCircle,
  DollarSign,
  BarChart3,
  Percent,
} from "lucide-react";
import { DashboardSummary } from "@/lib/types/dashboard";
import { cn } from "@/lib/utils";

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `₹${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `₹${(value / 1_000).toFixed(1)}K`;
  return `₹${value.toLocaleString("en-IN", { minimumFractionDigits: 0 })}`;
}

interface MetricCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  colorClass: string;
  bgClass: string;
}

function MetricCard({ label, value, icon, colorClass, bgClass }: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-border bg-card/80 p-4 shadow-glow backdrop-blur transition-all duration-200 hover:border-border/80 hover:bg-card sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] font-medium uppercase tracking-[0.16em] text-muted-foreground sm:text-xs sm:tracking-[0.18em]">
            {label}
          </p>
          <p className="mt-1.5 text-xl font-semibold tracking-tight sm:mt-2 sm:text-2xl">{value}</p>
        </div>
        <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10", bgClass)}>
          <span className={colorClass}>{icon}</span>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-border bg-card/80 p-4 shadow-glow backdrop-blur sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 space-y-2">
          <div className="h-2.5 w-20 rounded bg-muted" />
          <div className="h-6 w-14 rounded bg-muted" />
        </div>
        <div className="h-9 w-9 rounded-xl bg-muted sm:h-10 sm:w-10" />
      </div>
    </div>
  );
}

interface SummaryCardsProps {
  summary: DashboardSummary | null;
  loading: boolean;
}

export function SummaryCards({ summary, loading }: SummaryCardsProps) {
  if (loading || !summary) {
    return (
      // 2 cols on mobile → 3 on sm → 4 on lg → 7 on xl
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-7">
        {Array.from({ length: 7 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  const cards: MetricCardProps[] = [
    {
      label: "Total Clients",
      value: summary.totalClients.toLocaleString(),
      icon: <Users className="h-4 w-4 sm:h-5 sm:w-5" />,
      colorClass: "text-sky-400",
      bgClass: "bg-sky-400/10",
    },
    {
      label: "Active Deals",
      value: summary.activeDeals.toLocaleString(),
      icon: <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />,
      colorClass: "text-blue-400",
      bgClass: "bg-blue-400/10",
    },
    {
      label: "Won Deals",
      value: summary.wonDeals.toLocaleString(),
      icon: <Trophy className="h-4 w-4 sm:h-5 sm:w-5" />,
      colorClass: "text-emerald-400",
      bgClass: "bg-emerald-400/10",
    },
    {
      label: "Lost Deals",
      value: summary.lostDeals.toLocaleString(),
      icon: <XCircle className="h-4 w-4 sm:h-5 sm:w-5" />,
      colorClass: "text-rose-400",
      bgClass: "bg-rose-400/10",
    },
    {
      label: "Total Revenue",
      value: formatCurrency(summary.totalRevenue),
      icon: <DollarSign className="h-4 w-4 sm:h-5 sm:w-5" />,
      colorClass: "text-violet-400",
      bgClass: "bg-violet-400/10",
    },
    {
      label: "Avg Deal Size",
      value: formatCurrency(summary.avgDealSize),
      icon: <BarChart3 className="h-4 w-4 sm:h-5 sm:w-5" />,
      colorClass: "text-amber-400",
      bgClass: "bg-amber-400/10",
    },
    {
      label: "Conversion",
      value: `${summary.conversionRate}%`,
      icon: <Percent className="h-4 w-4 sm:h-5 sm:w-5" />,
      colorClass: "text-pink-400",
      bgClass: "bg-pink-400/10",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-7">
      {cards.map((card) => (
        <MetricCard key={card.label} {...card} />
      ))}
    </div>
  );
}
