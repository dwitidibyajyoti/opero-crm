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
    <div className="rounded-2xl border border-white/10 bg-card/80 p-5 shadow-glow backdrop-blur transition-all duration-200 hover:border-white/20 hover:bg-card/90">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
        </div>
        <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", bgClass)}>
          <span className={colorClass}>{icon}</span>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-white/10 bg-card/80 p-5 shadow-glow backdrop-blur">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          <div className="h-3 w-24 rounded bg-white/10" />
          <div className="h-7 w-16 rounded bg-white/10" />
        </div>
        <div className="h-10 w-10 rounded-xl bg-white/10" />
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
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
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
      icon: <Users className="h-5 w-5" />,
      colorClass: "text-sky-300",
      bgClass: "bg-sky-400/10",
    },
    {
      label: "Active Deals",
      value: summary.activeDeals.toLocaleString(),
      icon: <TrendingUp className="h-5 w-5" />,
      colorClass: "text-blue-300",
      bgClass: "bg-blue-400/10",
    },
    {
      label: "Won Deals",
      value: summary.wonDeals.toLocaleString(),
      icon: <Trophy className="h-5 w-5" />,
      colorClass: "text-emerald-300",
      bgClass: "bg-emerald-400/10",
    },
    {
      label: "Lost Deals",
      value: summary.lostDeals.toLocaleString(),
      icon: <XCircle className="h-5 w-5" />,
      colorClass: "text-rose-300",
      bgClass: "bg-rose-400/10",
    },
    {
      label: "Total Revenue",
      value: formatCurrency(summary.totalRevenue),
      icon: <DollarSign className="h-5 w-5" />,
      colorClass: "text-violet-300",
      bgClass: "bg-violet-400/10",
    },
    {
      label: "Avg Deal Size",
      value: formatCurrency(summary.avgDealSize),
      icon: <BarChart3 className="h-5 w-5" />,
      colorClass: "text-amber-300",
      bgClass: "bg-amber-400/10",
    },
    {
      label: "Conversion Rate",
      value: `${summary.conversionRate}%`,
      icon: <Percent className="h-5 w-5" />,
      colorClass: "text-pink-300",
      bgClass: "bg-pink-400/10",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
      {cards.map((card) => (
        <MetricCard key={card.label} {...card} />
      ))}
    </div>
  );
}
