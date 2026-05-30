"use client";

import { Laptop, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { useThemeMode } from "@/components/theme/useThemeMode";

type Mode = "light" | "dark" | "system";

const MODES: { key: Mode; icon: typeof Sun; label: string }[] = [
  { key: "light", icon: Sun, label: "Light" },
  { key: "dark", icon: Moon, label: "Dark" },
  { key: "system", icon: Laptop, label: "System" },
];

// ── Compact variant: single cycling icon button (for mobile headers) ─────────
export function ThemeToggleCompact({ className }: { className?: string }) {
  const { mode, setMode } = useThemeMode();
  const idx = MODES.findIndex((m) => m.key === mode);
  const next = MODES[(idx + 1) % MODES.length];
  const current = MODES[idx] ?? MODES[0];
  const Icon = current.icon;

  return (
    <button
      type="button"
      aria-label={`Switch theme (current: ${current.label})`}
      title={`Current: ${current.label} — click to switch to ${next.label}`}
      onClick={() => setMode(next.key)}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted/40 text-muted-foreground transition hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5" />
    </button>
  );
}

// ── Full variant: 3-button pill row (for desktop topbar) ─────────────────────
export function ThemeToggle({ className }: { className?: string }) {
  const { mode, setMode } = useThemeMode();

  return (
    <div className={cn("inline-flex items-center gap-1 rounded-full border border-border bg-muted/30 p-1", className)}>
      {MODES.map(({ key, icon: Icon, label }) => (
        <button
          key={key}
          type="button"
          aria-label={label}
          title={label}
          onClick={() => setMode(key)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition",
            mode === key
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
}
