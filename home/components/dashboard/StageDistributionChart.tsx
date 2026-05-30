"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { StageDistributionItem } from "@/lib/types/dashboard";

const STAGE_META: Record<string, { label: string; color: string }> = {
  LEAD: { label: "Lead", color: "#38bdf8" },
  CONTACTED: { label: "Contacted", color: "#818cf8" },
  PROPOSAL_SENT: { label: "Proposal Sent", color: "#f59e0b" },
  WON: { label: "Won", color: "#34d399" },
  LOST: { label: "Lost", color: "#f87171" },
};

interface StageDistributionChartProps {
  data: StageDistributionItem[];
  loading: boolean;
}

function renderCustomLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}: any) {
  if (percent < 0.08) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.6;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text
      x={x}
      y={y}
      fill="white"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={10}
      fontWeight={600}
    >
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
}

export function StageDistributionChart({ data, loading }: StageDistributionChartProps) {
  const chartData = data
    .filter((d) => d.count > 0)
    .map((d) => ({
      name: STAGE_META[d.stage]?.label ?? d.stage,
      value: d.count,
      color: STAGE_META[d.stage]?.color ?? "#888",
    }));

  return (
    <div className="h-full rounded-2xl border border-border bg-card/80 p-4 shadow-glow backdrop-blur sm:p-6">
      <div className="mb-4 sm:mb-6">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:text-xs">
          Pipeline
        </p>
        <h3 className="mt-1 text-sm font-semibold sm:text-base">Deal Stage Distribution</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Breakdown of deals by current stage
        </p>
      </div>

      {loading ? (
        <div className="flex h-[180px] animate-pulse items-center justify-center sm:h-[220px]">
          <div className="h-32 w-32 rounded-full bg-muted" />
        </div>
      ) : chartData.length === 0 ? (
        <div className="flex h-[180px] items-center justify-center text-sm text-muted-foreground sm:h-[220px]">
          No deals in this period
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="42%"
              outerRadius={70}
              innerRadius={34}
              dataKey="value"
              labelLine={false}
              label={renderCustomLabel}
              strokeWidth={0}
            >
              {chartData.map((entry, i) => (
                <Cell key={i} fill={entry.color} opacity={0.85} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: "12px",
                fontSize: "12px",
                color: "hsl(var(--foreground))",
              }}
              formatter={(value, name) => [value ?? 0, name]}
            />
            <Legend
              iconType="circle"
              iconSize={7}
              formatter={(value: string) => (
                <span style={{ fontSize: 10, color: "hsl(215 15% 55%)" }}>
                  {value}
                </span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
