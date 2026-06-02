"use client";

import { useState, useEffect } from "react";
import { ChevronDown, CircleDollarSign, Calendar, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { BoardDeal } from "./DealCard";

function currency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

interface MobileDealBoardProps {
  stages: { id: string; label: string }[];
  board: Record<string, BoardDeal[]>;
  syncingDealIds: Set<number>;
  moveDealToStage: (dealId: string, to: string) => Promise<void>;
  onDealClick: (deal: BoardDeal) => void;
}

export function MobileDealBoard({
  stages,
  board,
  syncingDealIds,
  moveDealToStage,
  onDealClick,
}: MobileDealBoardProps) {
  const [mobileOpenStages, setMobileOpenStages] = useState<Record<string, boolean>>({});

  // Sync mobileOpenStages when stages load
  useEffect(() => {
    if (stages.length > 0) {
      setMobileOpenStages((curr) => {
        const next: Record<string, boolean> = { ...curr };
        stages.forEach((s, idx) => {
          if (next[s.id] === undefined) {
            next[s.id] = idx === 0;
          }
        });
        return next;
      });
    }
  }, [stages]);

  return (
    <div className="space-y-3">
      {stages.map((stage) => {
        const deals = board[stage.id] || [];
        const totalValue = deals.reduce((sum, d) => sum + d.value, 0);
        const isOpen = mobileOpenStages[stage.id];

        return (
          <div key={stage.id} className="rounded-2xl border border-border bg-card/60 overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setMobileOpenStages((current) => ({ ...current, [stage.id]: !current[stage.id] }))
              }
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-muted/30"
            >
              <div className="flex items-center gap-2.5">
                <p className="text-sm font-semibold">{stage.label}</p>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {deals.length}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="accent" className="font-semibold text-[10px]">{currency(totalValue)}</Badge>
                <ChevronDown className={cn("h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200", isOpen ? "rotate-180" : "")} />
              </div>
            </button>

            {isOpen && (
              <div className="border-t border-border/50 divide-y divide-border/40">
                {deals.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-muted-foreground/50">
                    No deals in this stage
                  </div>
                ) : (
                  deals.map((deal) => (
                    <div key={deal.id} className="px-4 py-3">
                      <div className="flex items-start gap-2">
                        <button
                          type="button"
                          onClick={() => onDealClick(deal)}
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="shrink-0 text-[10px] font-bold font-mono tracking-wider text-sky-400 bg-sky-500/10 border border-sky-500/20 px-1.5 py-0.5 rounded">
                              DL-{deal.dbId}
                            </span>
                            <span className={cn("truncate text-sm font-medium hover:text-sky-400 transition-colors", syncingDealIds.has(deal.dbId) ? "text-sky-400/80 animate-pulse" : "")}>
                              {deal.title}
                            </span>
                            {syncingDealIds.has(deal.dbId) && (
                              <Loader2 className="h-3 w-3 animate-spin text-sky-400 shrink-0" />
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">{deal.client}</p>
                        </button>

                        <select
                          value={stage.id}
                          onChange={(e) => moveDealToStage(deal.id, e.target.value)}
                          className="h-8 shrink-0 rounded-lg border border-border bg-muted/30 px-2 text-[11px] text-foreground outline-none transition focus:border-sky-400/40 focus:ring-1 focus:ring-sky-400/20"
                          aria-label="Change stage"
                        >
                          {stages.map((s) => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                          ))}
                        </select>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <Badge className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5">
                          <CircleDollarSign className="h-3 w-3" />
                          {currency(deal.value)}
                        </Badge>
                        <Badge className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5">
                          <Calendar className="h-3 w-3" />
                          {deal.expectedClose}
                        </Badge>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
