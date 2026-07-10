"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { SUPPORTED_CURRENCIES } from "@/lib/utils";

type CurrencyOption = (typeof SUPPORTED_CURRENCIES)[number];

export function CurrencySelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (code: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected = SUPPORTED_CURRENCIES.find((c) => c.code === value) ?? SUPPORTED_CURRENCIES[0];

  const filtered = search.trim()
    ? SUPPORTED_CURRENCIES.filter(
        (c) =>
          c.label.toLowerCase().includes(search.toLowerCase()) ||
          c.code.toLowerCase().includes(search.toLowerCase()) ||
          c.symbol.toLowerCase().includes(search.toLowerCase()),
      )
    : SUPPORTED_CURRENCIES;

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [open]);

  // Focus search input when opened
  useEffect(() => {
    if (open && searchRef.current) {
      searchRef.current.focus();
    }
  }, [open]);

  const handleSelect = (c: CurrencyOption) => {
    onChange(c.code);
    setOpen(false);
    setSearch("");
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-12 w-full items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-foreground shadow-sm outline-none transition duration-200",
          "hover:border-white/20 hover:bg-white/[0.06]",
          "focus-visible:border-sky-400/40 focus-visible:ring-2 focus-visible:ring-sky-400/20",
          open && "border-sky-400/40 ring-2 ring-sky-400/20",
        )}
      >
        <span className="text-lg leading-none">{selected.flag}</span>
        <span className="flex-1 truncate text-left">
          {selected.label}
          <span className="ml-1.5 text-muted-foreground">({selected.code})</span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-xl border border-white/10 bg-background shadow-2xl shadow-black/40 animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Search */}
          <div className="border-b border-white/5 p-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground/60" />
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search currency..."
                className="h-9 w-full rounded-lg border border-white/5 bg-white/[0.03] pl-9 pr-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground/50 focus:border-sky-400/30 focus:bg-white/[0.05]"
              />
            </div>
          </div>

          {/* Options list */}
          <div className="max-h-[260px] overflow-y-auto p-1 custom-scrollbar">
            {filtered.length === 0 ? (
              <div className="px-3 py-6 text-center text-sm text-muted-foreground/60">
                No currencies found
              </div>
            ) : (
              filtered.map((c) => {
                const isSelected = c.code === value;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleSelect(c)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                      isSelected
                        ? "bg-sky-500/10 text-sky-400"
                        : "text-foreground hover:bg-white/[0.06]",
                    )}
                  >
                    <span className="text-lg leading-none">{c.flag}</span>
                    <div className="min-w-0 flex-1">
                      <span className="font-medium">{c.label}</span>
                      <span className="ml-1.5 text-xs text-muted-foreground">{c.code}</span>
                    </div>
                    <span className="shrink-0 text-xs font-mono text-muted-foreground">
                      {c.symbol}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
