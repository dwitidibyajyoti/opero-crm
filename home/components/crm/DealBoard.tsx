"use client";

import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Calendar, ChevronDown, CircleDollarSign, GripVertical, X, MessageSquare, Edit3, ShieldAlert, Clock, Loader2, Trash2, Globe, Download, Search, User } from "lucide-react";
import { useMemo, useState, useEffect, useRef, useTransition } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { ActivityList, ActivityListRef } from "@/components/crm/ActivityList";
import { ActivityComposer } from "@/components/crm/ActivityComposer";
import { Deal as BackendDeal, Stage } from "@/lib/api/deals";
import { saveDealAction, deleteDealAction } from "@/lib/actions/deals";
import { getClientsAction } from "@/lib/actions/clients";
import { Client } from "@/lib/api/clients";

export type DealStage = "LEAD" | "CONTACTED" | "PROPOSAL_SENT" | "WON" | "LOST";

const mockComments = [
  {
    id: 1,
    author: "System Notification",
    avatar: null,
    text: "Deal created in pipeline.",
    time: "3 days ago",
    system: true,
  },
  {
    id: 2,
    author: "Rohan Sharma",
    avatar: "RS",
    text: "Discussed requirements with the client. They are keen on starting next week.",
    time: "2 days ago",
    system: false,
  },
  {
    id: 3,
    author: "Rohan Sharma",
    avatar: "RS",
    text: "Proposal document uploaded and sent for review. Follow-up scheduled for Tuesday.",
    time: "Yesterday",
    system: false,
  },
];

type Deal = {
  id: string; // for dnd-kit e.g. "d_123"
  dbId: number;
  title: string;
  client: string;
  value: number;
  expectedClose: string;
  clientId: number;
  description?: string | null;
  notes?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
};

const stages: { id: DealStage; label: string }[] = [
  { id: "LEAD", label: "Lead" },
  { id: "CONTACTED", label: "Contacted" },
  { id: "PROPOSAL_SENT", label: "Proposal Sent" },
  { id: "WON", label: "Won" },
  { id: "LOST", label: "Lost" },
];

function currency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function DealCard({ deal, dragging, onClick }: { deal: Deal; dragging?: boolean; onClick?: () => void }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-sm transition text-left select-none relative group cursor-pointer",
        "hover:border-white/20 hover:bg-white/[0.06]",
        dragging ? "opacity-60 border-sky-500/20 pointer-events-none" : "",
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
          <GripVertical className="h-4 w-4 cursor-grab active:cursor-grabbing" />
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

function SortableDeal({ deal, stage, onClick }: { deal: Deal; stage: DealStage; onClick?: () => void }) {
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
      <DealCard deal={deal} dragging={isDragging} onClick={onClick} />
    </div>
  );
}

function StageColumn({
  id,
  label,
  deals,
  onDealClick,
}: {
  id: DealStage;
  label: string;
  deals: Deal[];
  onDealClick: (deal: Deal) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const totalValue = deals.reduce((sum, d) => sum + d.value, 0);

  return (
    <Card className="bg-white/[0.03] border-white/5 shadow-inner">
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4 px-1">
          <div>
            <p className="text-sm font-semibold text-foreground/90">{label}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{deals.length} {deals.length === 1 ? "deal" : "deals"}</p>
          </div>
          <Badge variant="accent" className="font-semibold">{currency(totalValue)}</Badge>
        </div>

        <div
          ref={setNodeRef}
          className={cn(
            "mt-4 min-h-[420px] space-y-3 rounded-2xl border border-white/5 bg-black/20 p-2.5 transition-all duration-200",
            isOver ? "border-sky-400/25 bg-sky-400/5 ring-1 ring-sky-400/10" : "",
          )}
        >
          <SortableContext items={deals.map((d) => d.id)} strategy={rectSortingStrategy}>
            {deals.map((deal) => (
              <SortableDeal key={deal.id} deal={deal} stage={id} onClick={() => onDealClick(deal)} />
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

export function DealBoard({
  initialDeals,
  initialQuery = "",
}: {
  initialDeals: BackendDeal[];
  initialQuery?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const commentsActivityListRef = useRef<ActivityListRef>(null);
  const [descriptionAttachments, setDescriptionAttachments] = useState<any[]>([]);

  const fetchDescriptionAttachments = async (dealId: number) => {
    try {
      const res = await fetch(`/api/activities/deal_description/${dealId}`);
      if (res.ok) {
        const data = await res.json();
        const atts: any[] = [];
        if (data.data) {
          data.data.forEach((act: any) => {
            if (act.attachments) {
              act.attachments.forEach((att: any) => {
                atts.push(att);
              });
            }
          });
        }
        setDescriptionAttachments(atts);
      }
    } catch (e) {
      console.error("Failed to fetch description attachments", e);
    }
  };

  const handleCommentSubmit = async (data: { message: string; attachments: any[] }) => {
    if (!selectedDeal) return;
    
    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          entityType: "deal",
          entityId: String(selectedDeal.dbId),
          message: data.message,
          attachments: data.attachments,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Failed to post comment:", errorData.message || response.statusText);
        alert(errorData.message || "Failed to post comment. Please try again.");
        return;
      }

      commentsActivityListRef.current?.refresh();
    } catch (err: any) {
      console.error("Failed to post comment:", err);
      alert(err.message || "Failed to post comment. Please try again.");
    }
  };

  const [searchQuery, setSearchQuery] = useState(initialQuery);

  // Debounced search query URL update
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const nextQuery = searchQuery.trim();

      if (nextQuery) {
        params.set("q", nextQuery);
      } else {
        params.delete("q");
      }

      const nextUrl = params.toString()
        ? `/app/deals?${params.toString()}`
        : "/app/deals";

      startTransition(() => {
        router.replace(nextUrl);
      });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [searchQuery, router, searchParams]);

  const filteredDeals = useMemo(() => {
    return initialDeals || [];
  }, [initialDeals]);

  const mappedDeals = useMemo(() => {
    const next: Record<DealStage, Deal[]> = {
      LEAD: [],
      CONTACTED: [],
      PROPOSAL_SENT: [],
      WON: [],
      LOST: [],
    };

    filteredDeals.forEach((d) => {
      const stage = (d.stage || "LEAD") as DealStage;
      if (next[stage]) {
        next[stage].push({
          id: `d_${d.id}`,
          dbId: d.id,
          title: d.title,
          client: d.client?.name || "Unknown Client",
          value: d.value,
          expectedClose: d.dueDate ? new Date(d.dueDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "TBD",
          clientId: d.clientId,
          description: d.description,
          notes: d.notes,
          startDate: d.startDate,
          dueDate: d.dueDate,
        });
      }
    });

    return next;
  }, [filteredDeals]);

  const [mounted, setMounted] = useState(false);
  const [board, setBoard] = useState<Record<DealStage, Deal[]>>(mappedDeals);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileOpenStages, setMobileOpenStages] = useState<Record<DealStage, boolean>>({
    LEAD: true,
    CONTACTED: false,
    PROPOSAL_SENT: false,
    WON: false,
    LOST: false,
  });

  // Premium Modal states
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<"details" | "comments">("details");
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [clientsList, setClientsList] = useState<Client[]>([]);
  const [editValues, setEditValues] = useState<{
    title: string;
    value: string;
    clientId: string;
    stage: DealStage;
    startDate: string;
    dueDate: string;
    description: string;
    notes: string;
  }>({
    title: "",
    value: "",
    clientId: "",
    stage: "LEAD",
    startDate: "",
    dueDate: "",
    description: "",
    notes: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Sync board state when parent initialDeals updates (after mutations/revalidations)
  useEffect(() => {
    setBoard(mappedDeals);
  }, [mappedDeals]);

  // Load clients list for the edit dropdown
  useEffect(() => {
    async function loadClients() {
      const res = await getClientsAction();
      if (res.clients) {
        setClientsList(res.clients);
      }
    }
    loadClients();
  }, []);

  // Update selectedDeal details if parent initialDeals changes (so view mode reflects live updates)
  useEffect(() => {
    if (selectedDeal) {
      const updated = initialDeals.find(d => d.id === selectedDeal.dbId);
      if (updated) {
        setSelectedDeal({
          id: `d_${updated.id}`,
          dbId: updated.id,
          title: updated.title,
          client: updated.client?.name || "Unknown Client",
          value: updated.value,
          expectedClose: updated.dueDate ? new Date(updated.dueDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "TBD",
          clientId: updated.clientId,
          description: updated.description,
          notes: updated.notes,
          startDate: updated.startDate,
          dueDate: updated.dueDate,
        });
      }
    }
  }, [initialDeals]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const activeDeal = useMemo(() => {
    if (!activeId) return null;
    for (const stage of stages) {
      const found = board[stage.id].find((d) => d.id === activeId);
      if (found) return found;
    }
    return null;
  }, [activeId, board]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
      </div>
    );
  }

  function findStage(dealId: string): DealStage | null {
    for (const stage of stages) {
      if (board[stage.id].some((d) => d.id === dealId)) return stage.id;
    }
    return null;
  }

  async function moveDealToStage(dealId: string, to: DealStage) {
    const numericId = Number(dealId.replace("d_", ""));
    if (!numericId) return;

    // Optimistic UI updates
    setBoard((current) => {
      const from = (Object.keys(current) as DealStage[]).find((s) => current[s].some((d) => d.id === dealId)) ?? null;
      if (!from) return current;
      if (from === to) return current;

      const next: Record<DealStage, Deal[]> = {
        LEAD: [...current.LEAD],
        CONTACTED: [...current.CONTACTED],
        PROPOSAL_SENT: [...current.PROPOSAL_SENT],
        WON: [...current.WON],
        LOST: [...current.LOST],
      };

      const fromIndex = next[from].findIndex((d) => d.id === dealId);
      if (fromIndex === -1) return current;
      const [deal] = next[from].splice(fromIndex, 1);
      next[to].push(deal);
      return next;
    });

    try {
      const rawDeal = initialDeals.find((d) => d.id === numericId);
      if (rawDeal) {
        await saveDealAction(
          "edit",
          {
            title: rawDeal.title,
            value: rawDeal.value,
            clientId: rawDeal.clientId,
            stage: to,
          },
          numericId,
        );
      }
    } catch (err) {
      console.error("Failed to persist deal stage:", err);
      router.refresh();
    }
  }

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;

    const activeDealId = String(active.id);
    const overId = String(over.id);

    const activeStage = findStage(activeDealId);
    if (!activeStage) return;

    const overStage: DealStage | null =
      stages.some((s) => s.id === overId) ? (overId as DealStage) : findStage(overId);

    if (!overStage) return;

    const numericId = Number(activeDealId.replace("d_", ""));
    if (!numericId) return;

    // Optimistic local state update
    setBoard((current) => {
      const next: Record<DealStage, Deal[]> = {
        LEAD: [...current.LEAD],
        CONTACTED: [...current.CONTACTED],
        PROPOSAL_SENT: [...current.PROPOSAL_SENT],
        WON: [...current.WON],
        LOST: [...current.LOST],
      };

      const activeIndex = next[activeStage].findIndex((d) => d.id === activeDealId);
      if (activeIndex === -1) return current;

      if (activeStage === overStage) {
        const overIndex = next[overStage].findIndex((d) => d.id === overId);
        if (overIndex === -1 || overIndex === activeIndex) return current;
        next[overStage] = arrayMove(next[overStage], activeIndex, overIndex);
        return next;
      }

      const [moving] = next[activeStage].splice(activeIndex, 1);
      next[overStage].push(moving);
      return next;
    });

    try {
      const rawDeal = initialDeals.find((d) => d.id === numericId);
      if (rawDeal && activeStage !== overStage) {
        await saveDealAction(
          "edit",
          {
            title: rawDeal.title,
            value: rawDeal.value,
            clientId: rawDeal.clientId,
            stage: overStage,
          },
          numericId,
        );
      }
    } catch (err) {
      console.error("Failed to persist dragged deal stage:", err);
      router.refresh();
    }
  }

  function handleOpenModal(deal: Deal) {
    setSelectedDeal(deal);
    fetchDescriptionAttachments(deal.dbId);
    setEditValues({
      title: deal.title,
      value: String(deal.value),
      clientId: String(deal.clientId),
      stage: findStage(deal.id) ?? "LEAD",
      startDate: deal.startDate ? deal.startDate.split("T")[0] : "",
      dueDate: deal.dueDate ? deal.dueDate.split("T")[0] : "",
      description: deal.description ?? "",
      notes: deal.notes ?? "",
    });
    setIsEditing(true); // Always start in Edit mode by default!
    setShowFullDesc(false); // Reset expanded description state
    setActiveTab("details");
    setModalError(null);
  }

  async function handleSaveModalDeal() {
    if (!selectedDeal || isSaving) return;

    setModalError(null);
    setIsSaving(true);
    try {
      const result = await saveDealAction(
        "edit",
        {
          title: editValues.title,
          value: Number(editValues.value),
          clientId: Number(editValues.clientId),
          stage: editValues.stage,
          startDate: editValues.startDate || null,
          dueDate: editValues.dueDate || null,
          description: editValues.description || null,
          notes: editValues.notes || null,
        },
        selectedDeal.dbId,
      );

      if (result.error) {
        throw new Error(result.error);
      }

      // Close modal and refresh board
      setSelectedDeal(null);
      router.refresh();
    } catch (e: any) {
      setModalError(e?.message || "Failed to save deal");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteModalDeal() {
    if (!selectedDeal || isDeleting) return;

    if (!confirm("Are you sure you want to delete this deal?")) return;

    setModalError(null);
    setIsDeleting(true);
    try {
      const result = await deleteDealAction(selectedDeal.dbId);
      if (result.error) {
        throw new Error(result.error);
      }

      // Close modal and refresh board
      setSelectedDeal(null);
      router.refresh();
    } catch (e: any) {
      setModalError(e?.message || "Failed to delete deal");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Unified Search Bar */}
      <div className="relative max-w-md w-full animate-in fade-in duration-200">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by Deal name, Client, Phone, Email or DL-id..."
          className="pl-11 pr-10"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Desktop view */}
      <div className="hidden lg:block">
        <DndContext
          id="crm-deal-board"
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="grid gap-5 lg:grid-cols-5">
            {stages.map((stage) => (
              <StageColumn
                key={stage.id}
                id={stage.id}
                label={stage.label}
                deals={board[stage.id]}
                onDealClick={handleOpenModal}
              />
            ))}
          </div>

          <DragOverlay>
            {activeDeal ? (
              <div className="w-[280px]">
                <DealCard deal={activeDeal} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Mobile View */}
      <div className="lg:hidden">
        <div className="space-y-4">
          {stages.map((stage) => {
            const deals = board[stage.id];
            const totalValue = deals.reduce((sum, d) => sum + d.value, 0);
            const isOpen = mobileOpenStages[stage.id];

            return (
              <Card key={stage.id} className="bg-white/[0.03] border-white/5">
                <CardContent className="p-4">
                  <button
                    type="button"
                    onClick={() =>
                      setMobileOpenStages((current) => ({ ...current, [stage.id]: !current[stage.id] }))
                    }
                    className="flex w-full items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/15 px-4 py-3 text-left transition hover:border-white/20"
                  >
                    <div>
                      <p className="text-sm font-semibold">{stage.label}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{deals.length} {deals.length === 1 ? "deal" : "deals"}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="accent" className="font-semibold">{currency(totalValue)}</Badge>
                      <ChevronDown className={cn("h-4 w-4 text-muted-foreground transition", isOpen ? "rotate-180" : "")} />
                    </div>
                  </button>

                  {isOpen ? (
                    <div className="mt-4 space-y-3">
                      {deals.map((deal) => (
                        <div
                          key={deal.id}
                          className="rounded-2xl border border-white/10 bg-white/[0.03] p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => handleOpenModal(deal)}
                              className="min-w-0 text-left hover:text-sky-400 transition-colors flex-1"
                            >
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[10px] font-bold text-sky-400 bg-sky-500/10 border border-sky-500/25 px-1.5 py-0.5 rounded font-mono tracking-wider shrink-0">
                                  DL-{deal.dbId}
                                </span>
                                <p className="truncate font-medium">{deal.title}</p>
                              </div>
                              <p className="mt-1 truncate text-sm text-muted-foreground">{deal.client}</p>
                            </button>

                            <select
                              value={stage.id}
                              onChange={(e) => moveDealToStage(deal.id, e.target.value as DealStage)}
                              className="h-10 rounded-xl border border-white/10 bg-black/25 px-3 text-xs text-foreground outline-none transition focus-visible:border-sky-400/40 focus-visible:ring-2 focus-visible:ring-sky-400/20"
                              aria-label="Change stage"
                            >
                              {stages.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.label}
                                </option>
                              ))}
                            </select>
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
                      ))}

                      {deals.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-white/10 p-4 text-sm text-muted-foreground/45 text-center">
                          No deals in this stage
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Premium Responsive Modal */}
      {selectedDeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
          {/* Backdrop Click to Close */}
          <div className="fixed inset-0" onClick={() => setSelectedDeal(null)} />

          {/* Modal Container */}
          <div className="relative w-full max-w-4xl rounded-3xl border border-white/10 bg-[#0c0c0e]/95 text-foreground shadow-2xl backdrop-blur-xl transition-all duration-300 flex flex-col max-h-[90vh] z-10 animate-in zoom-in-95 duration-200 overflow-hidden">
            
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 px-6 py-5 md:px-8 gap-4 bg-black/10">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-xs font-bold text-sky-400 bg-sky-500/10 border border-sky-500/25 px-2 py-0.5 rounded font-mono tracking-wider shrink-0">
                    DL-{selectedDeal.dbId}
                  </span>
                  <h3 className="text-xl font-bold tracking-tight">{selectedDeal.title}</h3>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{selectedDeal.client}</p>
              </div>

              {/* Key Details in Header Top-Right */}
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="flex flex-wrap items-center gap-2.5 text-xs">
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-1.5 text-center">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium block">Value</span>
                    <span className="font-bold text-sky-400">{currency(selectedDeal.value)}</span>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-1.5 text-center">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium block">Stage</span>
                    <span className="font-semibold text-foreground/90">
                      {stages.find(s => s.id === (isEditing ? editValues.stage : findStage(selectedDeal.id)))?.label || "Lead"}
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-1.5 text-center">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium block">Start Date</span>
                    <span className="font-semibold text-foreground/80">
                      {selectedDeal.startDate ? new Date(selectedDeal.startDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "—"}
                    </span>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-1.5 text-center">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium block">Expected Close</span>
                    <span className="font-semibold text-foreground/80">
                      {selectedDeal.dueDate ? new Date(selectedDeal.dueDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "TBD"}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedDeal(null)}
                  className="rounded-full p-2 text-muted-foreground transition hover:bg-white/5 hover:text-foreground border border-white/5 bg-white/[0.02]"
                >
                  <X className="h-5 w-5" />
                  <span className="sr-only">Close</span>
                </button>
              </div>
            </div>

            {/* Sub-Header Tabs */}
            <div className="flex border-b border-white/10 px-6 md:px-8 bg-black/15">
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={cn(
                  "border-b-2 px-4 py-3 text-sm font-semibold transition-colors focus:outline-none",
                  activeTab === "details"
                    ? "border-sky-500 text-sky-400"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                Details
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("comments")}
                className={cn(
                  "border-b-2 px-4 py-3 text-sm font-semibold transition-colors focus:outline-none flex items-center gap-2",
                  activeTab === "comments"
                    ? "border-sky-500 text-sky-400"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <MessageSquare className="h-4 w-4" />
                Comments
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8">
              {modalError && (
                <div className="mb-6 rounded-2xl border border-rose-500/20 bg-rose-500/10 p-4 text-sm text-rose-300 font-medium animate-in slide-in-from-top-2 duration-200">
                  {modalError}
                </div>
              )}

              {/* Main Content Area */}
              <div className="space-y-6">
                {activeTab === "details" ? (
                  isEditing ? (
                    /* EDIT MODE FORM */
                    <div className="space-y-5">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-muted-foreground" htmlFor="modal-title">Deal Title</label>
                          <input
                            id="modal-title"
                            type="text"
                            value={editValues.title}
                            onChange={(e) => setEditValues(v => ({ ...v, title: e.target.value }))}
                            className="flex h-11 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-muted-foreground" htmlFor="modal-value">Value (INR)</label>
                          <input
                            id="modal-value"
                            type="number"
                            value={editValues.value}
                            onChange={(e) => setEditValues(v => ({ ...v, value: e.target.value }))}
                            className="flex h-11 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                          />
                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-muted-foreground" htmlFor="modal-client">Client</label>
                          <select
                            id="modal-client"
                            value={editValues.clientId}
                            onChange={(e) => setEditValues(v => ({ ...v, clientId: e.target.value }))}
                            className="flex h-11 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                          >
                            <option value="" disabled>Select client</option>
                            {clientsList.map((client) => (
                              <option key={client.id} value={client.id} className="bg-neutral-900 text-foreground">
                                {client.name} {client.company ? `(${client.company})` : ""}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-muted-foreground" htmlFor="modal-stage">Pipeline Stage</label>
                          <select
                            id="modal-stage"
                            value={editValues.stage}
                            onChange={(e) => setEditValues(v => ({ ...v, stage: e.target.value as DealStage }))}
                            className="flex h-11 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                          >
                            {stages.map((stage) => (
                              <option key={stage.id} value={stage.id} className="bg-neutral-900 text-foreground">
                                {stage.label}
                              </option>
                            ))}
                          </select>

                        </div>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-muted-foreground" htmlFor="modal-start-date">Start Date</label>
                          <input
                            id="modal-start-date"
                            type="date"
                            value={editValues.startDate}
                            onChange={(e) => setEditValues(v => ({ ...v, startDate: e.target.value }))}
                            className="flex h-11 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-muted-foreground" htmlFor="modal-due-date">Expected Close / Due Date</label>
                          <input
                            id="modal-due-date"
                            type="date"
                            value={editValues.dueDate}
                            onChange={(e) => setEditValues(v => ({ ...v, dueDate: e.target.value }))}
                            className="flex h-11 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-muted-foreground" htmlFor="modal-description">Description</label>
                        <textarea
                          id="modal-description"
                          value={editValues.description}
                          onChange={(e) => setEditValues(v => ({ ...v, description: e.target.value }))}
                          placeholder="Add scope details or deliverables..."
                          className="flex min-h-[80px] w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20 animate-none shrink-0"
                        />
                      </div>

                      {/* Form Actions (Save, Cancel, Delete) inside Details tab */}
                      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end border-t border-white/10 pt-6 mt-6">
                        <button
                          type="button"
                          onClick={handleDeleteModalDeal}
                          disabled={isDeleting || isSaving}
                          className="flex h-11 px-6 items-center justify-center rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-300 text-sm font-semibold hover:-translate-y-0.5 hover:bg-rose-500/20 transition duration-200 gap-2 w-full sm:w-auto"
                        >
                          {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                          Delete Deal
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedDeal(null)} // Cancel closes the modal
                          disabled={isSaving}
                          className="flex h-11 px-6 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-foreground text-sm font-semibold hover:-translate-y-0.5 hover:bg-white/10 transition duration-200 w-full sm:w-auto"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveModalDeal}
                          disabled={isSaving || isDeleting || !editValues.title || !editValues.value}
                          className="flex h-11 px-8 items-center justify-center rounded-xl bg-sky-500 font-semibold text-sky-950 text-sm hover:-translate-y-0.5 transition duration-200 disabled:opacity-50 disabled:pointer-events-none w-full sm:w-auto"
                        >
                          {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                          Save Changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* VIEW MODE DETAILS */
                    <div className="space-y-6 animate-in fade-in duration-200">
                      {/* Description */}
                      <div className="space-y-2">
                        <h4 className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Description</h4>
                        {(selectedDeal.description || descriptionAttachments.length > 0) ? (
                          <div className="text-sm text-foreground/90 bg-white/[0.02] border border-white/5 rounded-2xl p-4 leading-relaxed space-y-3">
                            {selectedDeal.description && (
                              <>
                                <p className="whitespace-pre-wrap">
                                  {showFullDesc
                                    ? selectedDeal.description
                                    : selectedDeal.description.length > 200
                                    ? `${selectedDeal.description.slice(0, 200)}...`
                                    : selectedDeal.description}
                                </p>
                                {selectedDeal.description.length > 200 && (
                                  <button
                                    type="button"
                                    onClick={() => setShowFullDesc(!showFullDesc)}
                                    className="mt-2 text-xs font-bold text-sky-400 hover:text-sky-300 transition-colors focus:outline-none"
                                  >
                                    {showFullDesc ? "Show Less" : "Show More"}
                                  </button>
                                )}
                              </>
                            )}

                            {/* Render Inline Description Attachments */}
                            {descriptionAttachments.length > 0 && (
                              <div className={cn("space-y-3", selectedDeal.description ? "mt-3 pt-3 border-t border-white/5" : "")}>
                                {descriptionAttachments.map((att) => {
                                  const isImage = att.type === "image" || (att.meta?.mimeType && att.meta.mimeType.toLowerCase().startsWith("image/"));
                                  const isLink = att.type === "link";
                                  if (isImage) {
                                    return (
                                      <div key={att.id || att.value} className="relative mt-2 max-w-md rounded-xl overflow-hidden border border-white/10 bg-black/25">
                                        <img src={att.value} alt={att.meta?.fileName || "Description Screenshot"} className="max-h-[240px] w-auto object-contain hover:scale-[1.01] transition duration-200" />
                                        <span className="absolute bottom-2 left-2 text-[10px] bg-black/60 px-2 py-1 rounded text-white/90">{att.meta?.fileName}</span>
                                      </div>
                                    );
                                  } else if (isLink) {
                                    return (
                                      <a key={att.id || att.value} href={att.value} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-sky-400 bg-sky-500/10 border border-sky-500/20 px-3 py-1.5 rounded-xl mr-2 hover:bg-sky-500/20 transition">
                                        <Globe className="h-3.5 w-3.5 shrink-0" />
                                        {att.meta?.fileName || att.value}
                                      </a>
                                    );
                                  } else {
                                    return (
                                      <a key={att.id || att.value} href={att.value} download className="inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-xl mr-2 hover:bg-emerald-500/20 transition">
                                        <Download className="h-3.5 w-3.5 shrink-0" />
                                        {att.meta?.fileName || "Download Attachment"}
                                      </a>
                                    );
                                  }
                                })}
                              </div>
                            )}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground/60 italic p-1">No description provided for this deal.</p>
                        )}
                      </div>

                      {/* Toggle back to Edit since it's view mode */}
                      <div className="flex border-t border-white/10 pt-6 mt-6 justify-end">
                        <button
                          type="button"
                          onClick={() => setIsEditing(true)}
                          className="flex h-11 px-6 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-foreground text-sm font-semibold hover:-translate-y-0.5 hover:bg-white/10 transition duration-200 gap-2"
                        >
                          <Edit3 className="h-4 w-4" />
                          Edit Details
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  /* COMMENTS TAB (ACTIVE SYSTEM) */
                  <div className="space-y-6 animate-in fade-in duration-200">
                    <ActivityList
                      ref={commentsActivityListRef}
                      entityType="deal"
                      entityId={String(selectedDeal.dbId)}
                      emptyMessage="No comments posted on this deal yet."
                      className="max-h-[300px] overflow-y-auto pr-2"
                    />

                    <ActivityComposer
                      onSubmit={handleCommentSubmit}
                      placeholder="Write a comment or attach documents..."
                      submitLabel="Comment"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
