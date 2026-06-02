"use client";

import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CircleDollarSign, Calendar, GripVertical, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type BoardDeal = {
  id: string; // for dnd-kit e.g. "d_123"
  dbId: number;
  stageId: string; // current stage key
  position: number; // ordering within stage
  title: string;
  client: string;
  value: number;
  expectedClose: string;
  clientId: number;
  description?: string | null;
  notes?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  archivedAt?: string | null;
};

function currency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function DealCard({
  deal,
  dragging,
  syncing,
  onClick,
}: {
  deal: BoardDeal;
  dragging?: boolean;
  syncing?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-sm transition text-left select-none relative group cursor-pointer",
        "hover:border-white/20 hover:bg-white/[0.06]",
        dragging ? "opacity-60 border-sky-500/20 pointer-events-none" : "",
        syncing ? "opacity-75 border-sky-500/30 bg-sky-500/[0.02] shadow-[0_0_12px_rgba(56,189,248,0.15)] animate-pulse pointer-events-none" : "",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[10px] font-bold text-sky-400 bg-sky-500/10 border border-sky-500/25 px-1.5 py-0.5 rounded font-mono tracking-wider">
              DL-{deal.dbId}
            </span>
            <span className="block truncate font-medium group-hover:text-sky-400 transition-colors">
              {deal.title}
            </span>
          </div>
          <p className="mt-1 truncate text-sm text-muted-foreground">{deal.client}</p>
        </div>
        <div 
          className="mt-0.5 inline-flex items-center gap-1 text-muted-foreground/40 group-hover:text-muted-foreground/80 transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          {syncing ? (
            <Loader2 className="h-4 w-4 text-sky-400 animate-spin" />
          ) : (
            <GripVertical className="h-4 w-4 cursor-grab active:cursor-grabbing" />
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge className="inline-flex items-center gap-2">
          <CircleDollarSign className="h-3.5 w-3.5" />
          {currency(deal.value)}
        </Badge>
        <Badge className="inline-flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5" />
          {deal.expectedClose}
        </Badge>
      </div>
    </div>
  );
}

export function SortableDeal({
  deal,
  stage,
  onClick,
  syncing,
}: {
  deal: BoardDeal;
  stage: string;
  onClick?: () => void;
  syncing?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: deal.id,
    data: { stage },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <DealCard deal={deal} dragging={isDragging} syncing={syncing} onClick={onClick} />
    </div>
  );
}
