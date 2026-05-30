"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { RevenueGrowthPoint } from "@/lib/types/dashboard";

function formatMonth(m: string): string {
  const [year, month] = m.split("-");
  return new Date(Number(year), Number(month) - 1).toLocaleString("default", {
    month: "short",
    year: "2-digit",
  });
}

function formatCurrency(value: number): string {
  if (value >= 1_000_000) return `₹${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `₹${(value / 1_000).toFixed(1)}K`;
  return `₹${value}`;
}

interface RevenueChartProps {
  data: RevenueGrowthPoint[];
  loading: boolean;
}

export function RevenueChart({ data, loading }: RevenueChartProps) {
  const chartData = data.map((d) => ({ ...d, month: formatMonth(d.month) }));

  return (
    <div className="rounded-2xl border border-border bg-card/80 p-4 shadow-glow backdrop-blur sm:p-6">
      <div className="mb-4 sm:mb-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:text-xs">
          Revenue
        </p>
        <h3 className="mt-1 text-sm font-semibold sm:text-base">Revenue Growth</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Won deal revenue per month
        </p>
      </div>

      {loading ? (
        <div className="flex h-[180px] animate-pulse items-end gap-2 sm:h-[220px]">
          {[60, 45, 80, 55, 90, 70, 40].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-muted"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex h-[180px] items-center justify-center text-sm text-muted-foreground sm:h-[220px]">
          No won deals in this period
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a78bfa" stopOpacity={0.9} />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity={0.6} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(127,127,127,0.12)" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 10, fill: "hsl(215 20% 55%)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "hsl(215 20% 55%)" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatCurrency}
              width={52}
            />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "12px",
                fontSize: "12px",
                color: "hsl(var(--foreground))",
              }}
              cursor={{ fill: "rgba(167,139,250,0.08)" }}
              formatter={(value) => [formatCurrency(Number(value ?? 0)), "Revenue"]}
            />
            <Bar
              dataKey="revenue"
              fill="url(#revenueGradient)"
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
