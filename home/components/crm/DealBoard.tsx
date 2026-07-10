"use client";

import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  DragCancelEvent,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { Search, X, Loader2 } from "lucide-react";
import { useMemo, useState, useEffect, useRef, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Input } from "@/components/ui/input";
import { Deal as BackendDeal } from "@/lib/api/deals";
import { saveDealAction, reorderDealsAction } from "@/lib/actions/deals";
import { getClientsAction } from "@/lib/actions/clients";
import { Client } from "@/lib/api/clients";
import { DealStage as ApiDealStage } from "@/lib/api/deal-stages";

import { BoardDeal, DealCard } from "./DealCard";
import { StageColumn } from "./StageColumn";
import { DealDetailModal } from "./DealDetailModal";
import { MobileDealBoard } from "./MobileDealBoard";

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Map backend deals (sorted by position asc) into the board record */
function buildBoardFromDeals(
  deals: BackendDeal[],
  stages: ApiDealStage[],
): Record<string, BoardDeal[]> {
  const next: Record<string, BoardDeal[]> = {};
  stages.forEach((s) => {
    next[String(s.id)] = [];
  });

  // Deals already arrive ordered by position asc from the backend
  deals.forEach((d) => {
    const stageKey = String(d.stageId);
    if (next[stageKey]) {
      next[stageKey].push({
        id: `d_${d.id}`,
        dbId: d.id,
        stageId: stageKey,
        position: d.position ?? 0,
        title: d.title,
        client: d.client?.name || "Unknown Client",
        value: d.value,
        expectedClose: d.dueDate
          ? new Date(d.dueDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })
          : "TBD",
        clientId: d.clientId,
        description: d.description,
        notes: d.notes,
        startDate: d.startDate,
        dueDate: d.dueDate,
        archivedAt: d.archivedAt,
      });
    }
  });

  return next;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function DealBoard({
  initialDeals,
  initialStages,
  initialQuery = "",
}: {
  initialDeals: BackendDeal[];
  initialStages: ApiDealStage[];
  initialQuery?: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  const [syncingDealIds, setSyncingDealIds] = useState<Set<number>>(new Set());
  const [mounted, setMounted] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState<BoardDeal | null>(null);
  const [clientsList, setClientsList] = useState<Client[]>([]);

  const stages = useMemo(
    () => initialStages.map((s) => ({ id: String(s.id), label: s.name })),
    [initialStages],
  );

  // Search input state
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  // ── Board state ────────────────────────────────────────────────────────────

  const initialBoard = useMemo(
    () => buildBoardFromDeals(initialDeals, initialStages),
    [initialDeals, initialStages],
  );

  const [board, setBoard] = useState<Record<string, BoardDeal[]>>(initialBoard);
  const [activeId, setActiveId] = useState<string | null>(null);

  /**
   * Track whether a reorder is in-flight.
   * While true, suppress the initialDeals → board sync so we don't overwrite
   * the optimistic update with stale server data mid-drag.
   */
  const reorderPendingRef = useRef(false);

  /** Snapshot of board taken at drag start — used for rollback on error/cancel */
  const boardSnapshotRef = useRef<Record<string, BoardDeal[]> | null>(null);

  /** Abort controller for the most recent in-flight reorder request */
  const abortControllerRef = useRef<AbortController | null>(null);

  // On mount (fresh navigation), always clear any stale reorder flag and sync.
  // This covers the case where the user navigates here after restoring a deal
  // from the archived page — the pending flag may have been left over from a
  // prior drag session if the component was not fully unmounted.
  const isMountedRef = useRef(false);

  // Sync board when server data arrives (skip if a reorder is in-flight)
  useEffect(() => {
    if (!isMountedRef.current) {
      // First render after navigation — always apply, even if a stale flag is set
      isMountedRef.current = true;
      reorderPendingRef.current = false;
      setBoard(initialBoard);
      return;
    }
    if (!reorderPendingRef.current) {
      console.log("Syncing board with server data");
      setBoard(initialBoard);
    }
  }, [initialBoard]);

  // Load clients list for the modal dropdown
  useEffect(() => {
    async function loadClients() {
      const res = await getClientsAction();
      if (res.clients) {
        setClientsList(res.clients);
      }
    }
    loadClients();
  }, []);

  // Sync query parameter to URL (with debounce)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (searchQuery) {
        params.set("q", searchQuery);
      } else {
        params.delete("q");
      }
      router.push(`?${params.toString()}`);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [searchQuery, router, searchParams]);

  useEffect(() => {
    setMounted(true);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
  );

  const activeDeal = useMemo(() => {
    if (!activeId) return null;
    for (const stage of stages) {
      const found = board[stage.id]?.find((d) => d.id === activeId);
      if (found) return found;
    }
    return null;
  }, [activeId, board, stages]);

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-sky-400" />
      </div>
    );
  }

  // ── Drag helpers ───────────────────────────────────────────────────────────

  function findStageOfDeal(dealId: string): string | null {
    for (const stage of stages) {
      if (board[stage.id]?.some((d) => d.id === dealId)) return stage.id;
    }
    return null;
  }

  function resolveStageId(overId: string): string | null {
    // overId might be a stage id directly, or a deal id
    if (stages.some((s) => s.id === overId)) return overId;
    return findStageOfDeal(overId);
  }

  // ── Drag event handlers ────────────────────────────────────────────────────

  function handleDragStart(event: DragStartEvent) {
    const id = String(event.active.id);
    setActiveId(id);
    // Take a snapshot for potential rollback
    boardSnapshotRef.current = structuredClone(board);
    reorderPendingRef.current = true;
  }

  /**
   * onDragOver fires continuously while hovering.
   * We use it to do the live visual rearrangement so the user sees
   * the card animate into position before releasing.
   */
  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeDealId = String(active.id);
    const overId = String(over.id);

    const activeStage = findStageOfDeal(activeDealId);
    if (!activeStage) return;

    const overStage = resolveStageId(overId);
    if (!overStage) return;

    setBoard((current) => {
      const next: Record<string, BoardDeal[]> = {};
      Object.keys(current).forEach((k) => {
        next[k] = [...current[k]];
      });

      const activeIndex = next[activeStage].findIndex((d) => d.id === activeDealId);
      if (activeIndex === -1) return current;

      if (activeStage === overStage) {
        // Same-stage: live sort
        const overIndex = next[overStage].findIndex((d) => d.id === overId);
        if (overIndex === -1 || overIndex === activeIndex) return current;
        next[overStage] = arrayMove(next[overStage], activeIndex, overIndex);
        return next;
      }

      // Cross-stage: move card to correct position in destination
      const [movingDeal] = next[activeStage].splice(activeIndex, 1);
      // Update the card's stageId to the destination
      const updatedDeal = { ...movingDeal, stageId: overStage };

      // Determine insertion index in destination
      const overIndexInDest = next[overStage].findIndex((d) => d.id === overId);
      if (overIndexInDest === -1) {
        // Dropped on the stage container (empty or bottom) — append
        next[overStage].push(updatedDeal);
      } else {
        next[overStage].splice(overIndexInDest, 0, updatedDeal);
      }

      return next;
    });
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);

    if (!over) {
      // Cancelled — restore snapshot
      if (boardSnapshotRef.current) {
        setBoard(boardSnapshotRef.current);
      }
      reorderPendingRef.current = false;
      boardSnapshotRef.current = null;
      return;
    }

    const activeDealId = String(active.id);

    // The board has already been updated by handleDragOver.
    // Read final state from the board ref to compute payload.
    const finalBoard = await new Promise<Record<string, BoardDeal[]>>((resolve) => {
      setBoard((current) => {
        resolve(current);
        return current;
      });
    });

    // Find where the active deal ended up
    const destinationStageId = Object.keys(finalBoard).find((stageId) =>
      finalBoard[stageId].some((d) => d.id === activeDealId),
    );

    if (!destinationStageId) {
      reorderPendingRef.current = false;
      boardSnapshotRef.current = null;
      return;
    }

    // Find where the active deal came from (snapshot)
    const sourceStageId = boardSnapshotRef.current
      ? Object.keys(boardSnapshotRef.current).find((stageId) =>
          boardSnapshotRef.current![stageId].some((d) => d.id === activeDealId),
        )
      : destinationStageId;

    if (!sourceStageId) {
      reorderPendingRef.current = false;
      boardSnapshotRef.current = null;
      return;
    }

    const isCrossStage = sourceStageId !== destinationStageId;

    // Extract numeric deal IDs from the board's current order
    const toDbId = (d: BoardDeal) => d.dbId;

    const destinationDealIds = finalBoard[destinationStageId].map(toDbId);
    const sourceDealIds = isCrossStage ? finalBoard[sourceStageId].map(toDbId) : destinationDealIds;

    // ── Console logs (required) ──────────────────────────────────────────────
    console.group("🃏 Deal Drag Complete");
    console.log("Source stage:", sourceStageId);
    console.log("Destination stage:", destinationStageId);
    if (isCrossStage) {
      console.log(
        "Source order (after move):",
        sourceDealIds.map((id) => `DL-${id}`),
      );
    }
    console.log(
      "Destination order:",
      destinationDealIds.map((id) => `DL-${id}`),
    );

    let payload: Parameters<typeof reorderDealsAction>[0];

    if (isCrossStage) {
      payload = {
        sourceStageId: Number(sourceStageId),
        sourceDealIds,
        destinationStageId: Number(destinationStageId),
        destinationDealIds,
      };
    } else {
      payload = {
        stageId: Number(destinationStageId),
        dealIds: destinationDealIds,
      };
    }

    console.log("Final payload:", JSON.stringify(payload, null, 2));
    console.groupEnd();
    // ────────────────────────────────────────────────────────────────────────

    // Cancel any in-flight request before firing the new one
    abortControllerRef.current?.abort();
    abortControllerRef.current = new AbortController();

    const activeNumericId = Number(activeDealId.replace("d_", ""));
    setSyncingDealIds((prev) => {
      const next = new Set(prev);
      next.add(activeNumericId);
      return next;
    });

    try {
      const result = await reorderDealsAction(payload);
      if (result.error) {
        console.error("Reorder failed:", result.error);
        // Roll back to snapshot
        if (boardSnapshotRef.current) {
          setBoard(boardSnapshotRef.current);
        }
      }
    } catch (err) {
      console.error("Reorder error:", err);
      if (boardSnapshotRef.current) {
        setBoard(boardSnapshotRef.current);
      }
    } finally {
      setSyncingDealIds((prev) => {
        const next = new Set(prev);
        next.delete(activeNumericId);
        return next;
      });
      reorderPendingRef.current = false; // allow next sync
    }
  }

  function handleDragCancel(_event: DragCancelEvent) {
    setActiveId(null);
    // Restore the pre-drag snapshot
    if (boardSnapshotRef.current) {
      setBoard(boardSnapshotRef.current);
    }
    reorderPendingRef.current = false;
    boardSnapshotRef.current = null;
  }

  // ── Mobile: stage-move (no reorder, simple reassignment) ──────────────────

  async function moveDealToStage(dealId: string, to: string) {
    const numericId = Number(dealId.replace("d_", ""));
    if (!numericId) return;

    const from = Object.keys(board).find((s) => board[s].some((d) => d.id === dealId)) ?? null;
    if (!from || from === to) return;

    // Snapshot for rollback
    const snapshot = structuredClone(board);

    // Optimistic update
    setBoard((current) => {
      const next: Record<string, BoardDeal[]> = {};
      Object.keys(current).forEach((k) => {
        next[k] = [...current[k]];
      });
      const fromIndex = next[from].findIndex((d) => d.id === dealId);
      if (fromIndex === -1) return current;
      const [deal] = next[from].splice(fromIndex, 1);
      next[to].push({ ...deal, stageId: to });
      return next;
    });

    setSyncingDealIds((prev) => {
      const next = new Set(prev);
      next.add(numericId);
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
            stageId: Number(to),
          },
          numericId,
        );
      }
    } catch (err) {
      console.error("Failed to persist deal stage:", err);
      setBoard(snapshot);
    } finally {
      setSyncingDealIds((prev) => {
        const next = new Set(prev);
        next.delete(numericId);
        return next;
      });
    }
  }

  function handleOpenModal(deal: BoardDeal) {
    setSelectedDeal(deal);
  }

  const handleModalSaveSuccess = () => {
    // Reset the reorder flag so the board useEffect is NOT suppressed
    // when router.refresh() delivers fresh server data.
    reorderPendingRef.current = false;
    setSelectedDeal(null);
    router.refresh();
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Search Bar */}
      <div className="relative w-full max-w-md animate-in fade-in duration-200">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search deals, clients, DL-id…"
          className="pl-9 pr-8 text-sm"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
          >
            <X className="h-3.5 w-3.5" />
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
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="flex gap-5 overflow-x-auto pb-2 custom-scrollbar select-none h-[calc(100vh-220px)]">
            {stages.map((stage) => (
              <div key={stage.id} className="w-[280px] sm:w-[300px] shrink-0 h-full">
                <StageColumn
                  id={stage.id}
                  label={stage.label}
                  deals={board[stage.id] || []}
                  syncingDealIds={syncingDealIds}
                  onDealClick={handleOpenModal}
                />
              </div>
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

      {/* Mobile View — collapsible stage accordion */}
      <div className="lg:hidden">
        <MobileDealBoard
          stages={stages}
          board={board}
          syncingDealIds={syncingDealIds}
          moveDealToStage={moveDealToStage}
          onDealClick={handleOpenModal}
        />
      </div>

      {/* Deal Detail Modal Component */}
      {selectedDeal && (
        <DealDetailModal
          deal={selectedDeal}
          stages={stages}
          clientsList={clientsList}
          onClose={() => setSelectedDeal(null)}
          onSaveSuccess={handleModalSaveSuccess}
        />
      )}
    </div>
  );
}
