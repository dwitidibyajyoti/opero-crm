"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { MonthlyDealGrowthPoint } from "@/lib/types/dashboard";

function formatMonth(m: string): string {
  const [year, month] = m.split("-");
  return new Date(Number(year), Number(month) - 1).toLocaleString("default", {
    month: "short",
    year: "2-digit",
  });
}

interface DealGrowthChartProps {
  data: MonthlyDealGrowthPoint[];
  loading: boolean;
}

export function DealGrowthChart({ data, loading }: DealGrowthChartProps) {
  const chartData = data.map((d) => ({ ...d, month: formatMonth(d.month) }));

  return (
    <div className="rounded-2xl border border-white/10 bg-card/80 p-6 shadow-glow backdrop-blur">
      <div className="mb-6">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Deal Pipeline
        </p>
        <h3 className="mt-1 text-base font-semibold">Monthly Deal Growth</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Number of deals created per month
        </p>
      </div>

      {loading ? (
        <div className="flex h-[220px] animate-pulse items-end gap-2">
          {[40, 70, 50, 90, 60, 80, 45].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t bg-white/10"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex h-[220px] items-center justify-center text-sm text-muted-foreground">
          No deals in this period
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="dealGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 11, fill: "hsl(215 20% 65%)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "hsl(215 20% 65%)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "hsl(224 39% 8%)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "12px",
                fontSize: "12px",
                color: "hsl(210 40% 98%)",
              }}
              cursor={{ stroke: "rgba(56,189,248,0.2)", strokeWidth: 2 }}
              formatter={(value) => [value ?? 0, "Deals"]}
            />
            <Area
              type="monotone"
              dataKey="count"
              stroke="#38bdf8"
              strokeWidth={2}
              fill="url(#dealGradient)"
              dot={false}
              activeDot={{ r: 4, fill: "#38bdf8", strokeWidth: 0 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
