"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

import { Topbar } from "@/components/crm/Topbar";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { DashboardFilters } from "@/components/dashboard/DashboardFilters";
import { DealGrowthChart } from "@/components/dashboard/DealGrowthChart";
import { RevenueChart } from "@/components/dashboard/RevenueChart";
import { StageDistributionChart } from "@/components/dashboard/StageDistributionChart";
import { RecentActivities } from "@/components/dashboard/RecentActivities";
import { RecentClientsTable } from "@/components/dashboard/RecentClientsTable";
import { RecentDealsTable } from "@/components/dashboard/RecentDealsTable";
import { TopDealsTable } from "@/components/dashboard/TopDealsTable";

import { getDashboardAction } from "@/lib/actions/dashboard";
import { DashboardData, DateFilter } from "@/lib/types/dashboard";

// ─────────────────────────────────────────────────────────────────────────────
// Default filter: This Year
// ─────────────────────────────────────────────────────────────────────────────
function getDefaultFilter(): DateFilter {
  const now = new Date();
  return {
    preset: "year",
    from: new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0).toISOString(),
    to: new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999).toISOString(),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Section heading
// ─────────────────────────────────────────────────────────────────────────────
function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
      {children}
    </h2>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Error banner
// ─────────────────────────────────────────────────────────────────────────────
function ErrorBanner({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-rose-400/20 bg-rose-400/5 px-4 py-3 text-sm text-rose-400">
      <AlertCircle className="h-4 w-4 shrink-0" />
      <span className="flex-1 min-w-0">{message}</span>
      <button
        type="button"
        onClick={onRetry}
        className="flex items-center gap-1.5 text-xs font-medium text-rose-400 underline-offset-2 hover:underline"
      >
        <RefreshCw className="h-3 w-3" /> Retry
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main dashboard page
// ─────────────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const [filter, setFilter] = useState<DateFilter>(getDefaultFilter);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);

  const load = useCallback(async (f: DateFilter) => {
    setLoading(true);
    setError(null);
    try {
      const result = await getDashboardAction(f.from, f.to);
      if (!isMounted.current) return;
      if (result.error) {
        setError(result.error);
      } else if (result.data) {
        setData(result.data);
      }
    } catch (err: any) {
      if (isMounted.current) {
        setError(err?.message ?? "Failed to load dashboard data");
      }
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    isMounted.current = true;
    load(filter);
    return () => {
      isMounted.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  return (
    <>
      {/* Topbar — hidden on mobile (layout has its own mobile header) */}
      <Topbar
        title="Dashboard"
        subtitle="Your CRM at a glance — metrics, trends, and recent activity."
      />

      <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-5 sm:px-6 sm:py-7 lg:px-8 lg:py-8">

        {/* ── Filters ──────────────────────────────────────────────────────── */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SectionHeading>Date Range</SectionHeading>
          <DashboardFilters filter={filter} onChange={setFilter} />
        </div>

        {/* ── Error ────────────────────────────────────────────────────────── */}
        {error && (
          <ErrorBanner message={error} onRetry={() => load(filter)} />
        )}

        {/* ── Summary Cards ────────────────────────────────────────────────── */}
        <section aria-label="Summary metrics">
          <SummaryCards summary={data?.summary ?? null} loading={loading} />
        </section>

        {/* ── Charts ───────────────────────────────────────────────────────── */}
        <section aria-label="Charts">
          <SectionHeading>Trends</SectionHeading>
          {/* Mobile: stacked; md: 2-col with stage below; lg: 3-col */}
          <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <DealGrowthChart
              data={data?.monthlyDealGrowth ?? []}
              loading={loading}
            />
            <RevenueChart
              data={data?.revenueGrowth ?? []}
              loading={loading}
            />
            {/* Stage chart full-width on md, back to 1/3 on lg */}
            <div className="md:col-span-2 lg:col-span-1">
              <StageDistributionChart
                data={data?.stageDistribution ?? []}
                loading={loading}
              />
            </div>
          </div>
        </section>

        {/* ── Recent Activities + Recent Clients ───────────────────────────── */}
        <section aria-label="Recent data">
          <SectionHeading>Recent</SectionHeading>
          <div className="mt-4 grid gap-4 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <RecentActivities
                activities={data?.recentActivities ?? []}
                loading={loading}
              />
            </div>
            <div className="lg:col-span-3">
              <RecentClientsTable
                clients={data?.recentClients ?? []}
                loading={loading}
              />
            </div>
          </div>
        </section>

        {/* ── Recent Deals + Top Deals ─────────────────────────────────────── */}
        <section aria-label="Deal tables">
          <SectionHeading>Deals</SectionHeading>
          <div className="mt-4 grid gap-4 xl:grid-cols-2">
            <RecentDealsTable
              deals={data?.recentDeals ?? []}
              loading={loading}
            />
            <TopDealsTable
              deals={data?.topDeals ?? []}
              loading={loading}
            />
          </div>
        </section>

      </main>
    </>
  );
}
