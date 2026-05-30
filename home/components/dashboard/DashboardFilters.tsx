"use client";

import { useEffect, useRef, useState } from "react";
import { Calendar, ChevronDown } from "lucide-react";
import { DateFilter, FilterPreset } from "@/lib/types/dashboard";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────────────────────────────────────
// Date helpers
// ─────────────────────────────────────────────────────────────────────────────
function toIso(date: Date): string {
  return date.toISOString();
}

function startOfDay(d: Date): Date {
  const r = new Date(d);
  r.setHours(0, 0, 0, 0);
  return r;
}

function endOfDay(d: Date): Date {
  const r = new Date(d);
  r.setHours(23, 59, 59, 999);
  return r;
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
}

function endOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
}

function startOfYear(d: Date): Date {
  return new Date(d.getFullYear(), 0, 1, 0, 0, 0, 0);
}

function endOfYear(d: Date): Date {
  return new Date(d.getFullYear(), 11, 31, 23, 59, 59, 999);
}

function toDateInputValue(iso: string | null): string {
  if (!iso) return "";
  return iso.slice(0, 10);
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
interface DashboardFiltersProps {
  filter: DateFilter;
  onChange: (filter: DateFilter) => void;
}

const PRESETS: { key: FilterPreset; label: string; shortLabel: string }[] = [
  { key: "today", label: "Today", shortLabel: "Today" },
  { key: "month", label: "This Month", shortLabel: "Month" },
  { key: "year", label: "This Year", shortLabel: "Year" },
  { key: "all", label: "All Time", shortLabel: "All" },
  { key: "custom", label: "Custom", shortLabel: "Custom" },
];

export function DashboardFilters({ filter, onChange }: DashboardFiltersProps) {
  const [showCustom, setShowCustom] = useState(filter.preset === "custom");
  const [localFrom, setLocalFrom] = useState(toDateInputValue(filter.from));
  const [localTo, setLocalTo] = useState(toDateInputValue(filter.to));
  const didMount = useRef(false);

  function selectPreset(preset: FilterPreset) {
    const now = new Date();
    setShowCustom(preset === "custom");

    if (preset === "today") {
      onChange({ preset, from: toIso(startOfDay(now)), to: toIso(endOfDay(now)) });
    } else if (preset === "month") {
      onChange({ preset, from: toIso(startOfMonth(now)), to: toIso(endOfMonth(now)) });
    } else if (preset === "year") {
      onChange({ preset, from: toIso(startOfYear(now)), to: toIso(endOfYear(now)) });
    } else if (preset === "all") {
      onChange({ preset, from: null, to: null });
    } else {
      setShowCustom(true);
    }
  }

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    if (filter.preset !== "custom") return;
    const from = localFrom ? toIso(startOfDay(new Date(localFrom))) : null;
    const to = localTo ? toIso(endOfDay(new Date(localTo))) : null;
    onChange({ preset: "custom", from, to });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localFrom, localTo]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Preset pills — show short labels on xs, full on sm+ */}
      <div className="flex items-center gap-0.5 rounded-xl border border-border bg-card/60 p-1 backdrop-blur">
        {PRESETS.map((p) => (
          <button
            key={p.key}
            id={`filter-${p.key}`}
            type="button"
            onClick={() => selectPreset(p.key)}
            className={cn(
              "flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-all duration-150 sm:px-3 sm:text-xs",
              filter.preset === p.key
                ? "bg-sky-500/20 text-sky-400 shadow-sm ring-1 ring-sky-400/30"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
            )}
          >
            {p.key === "custom" && <ChevronDown className="h-3 w-3" />}
            {/* Short label on tiny screens, full label on sm+ */}
            <span className="sm:hidden">{p.shortLabel}</span>
            <span className="hidden sm:inline">{p.label}</span>
          </button>
        ))}
      </div>

      {/* Custom date pickers — stack on mobile, row on sm+ */}
      {showCustom && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card/60 px-3 py-2 backdrop-blur">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
          <input
            id="filter-from-date"
            type="date"
            value={localFrom}
            onChange={(e) => setLocalFrom(e.target.value)}
            className="bg-transparent text-xs text-foreground outline-none [color-scheme:light] dark:[color-scheme:dark]"
          />
          <span className="text-xs text-muted-foreground">→</span>
          <input
            id="filter-to-date"
            type="date"
            value={localTo}
            onChange={(e) => setLocalTo(e.target.value)}
            className="bg-transparent text-xs text-foreground outline-none [color-scheme:light] dark:[color-scheme:dark]"
          />
        </div>
      )}
    </div>
  );
}
