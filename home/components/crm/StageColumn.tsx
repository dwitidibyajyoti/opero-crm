"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy } from "@dnd-kit/sortable";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { BoardDeal, SortableDeal } from "./DealCard";

function currency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function StageColumn({
  id,
  label,
  deals,
  syncingDealIds,
  onDealClick,
}: {
  id: string;
  label: string;
  deals: BoardDeal[];
  syncingDealIds: Set<number>;
  onDealClick: (deal: BoardDeal) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const totalValue = deals.reduce((sum, d) => sum + d?.value, 0);

  return (
    <Card className="bg-white/[0.03] border-white/5 shadow-inner h-full flex flex-col overflow-hidden">
      <CardContent className="p-4 flex flex-col h-full overflow-hidden">
        <div className="flex items-start justify-between gap-4 px-1 flex-shrink-0">
          <div>
            <p className="text-sm font-semibold text-foreground/90">{label}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{deals.length} {deals.length === 1 ? "deal" : "deals"}</p>
          </div>
          <Badge variant="accent" className="font-semibold">{currency(totalValue)}</Badge>
        </div>

        <div
          ref={setNodeRef}
          className={cn(
            "mt-4 flex-1 overflow-y-auto pr-1 space-y-3 rounded-2xl border border-white/5 bg-black/20 p-2.5 transition-all duration-200 custom-scrollbar",
            isOver ? "border-sky-400/25 bg-sky-400/5 ring-1 ring-sky-400/10" : "",
          )}
        >
          <SortableContext items={deals.map((d) => d.id)} strategy={rectSortingStrategy}>
            {deals.map((deal) => (
              <SortableDeal
                key={deal.id}
                deal={deal}
                stage={id}
                syncing={syncingDealIds.has(deal.dbId)}
                onClick={() => onDealClick(deal)}
              />
            ))}
          </SortableContext>

          {deals.length === 0 ? (
            <div className="flex items-center justify-center min-h-[120px] rounded-2xl border border-dashed border-white/5 p-4 text-xs text-muted-foreground/40 text-center select-none">
              No deals in this stage
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
