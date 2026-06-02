"use client";

import { useState, useEffect, useTransition, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Loader2,
  GripVertical,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  AlertTriangle,
  Lock,
  ArrowRight,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  getDealStagesAction,
  createDealStageAction,
  updateDealStageAction,
  reorderDealStagesAction,
  previewDeleteDealStageAction,
  deleteDealStageAction,
} from "@/lib/actions/deal-stages";
import { DealStage, DeletePreview } from "@/lib/api/deal-stages";
import { cn } from "@/lib/utils";

// Sortable Item Component
function SortableStageRow({
  stage,
  isEditing,
  editName,
  setEditName,
  onStartEdit,
  onSaveEdit,
  onCancelEdit,
  onDelete,
  isActionPending,
}: {
  stage: DealStage;
  isEditing: boolean;
  editName: string;
  setEditName: (v: string) => void;
  onStartEdit: (stage: DealStage) => void;
  onSaveEdit: (stageId: number) => void;
  onCancelEdit: () => void;
  onDelete: (stageId: number) => void;
  isActionPending: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: stage.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3.5 transition-all duration-200",
        isDragging ? "bg-white/10 border-sky-500/30 shadow-glow" : "hover:bg-white/[0.04]",
      )}
    >
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 rounded hover:bg-white/5 text-muted-foreground/50 hover:text-muted-foreground transition"
      >
        <GripVertical className="h-4 w-4" />
      </div>

      <div className="flex-1 min-w-0">
        {isEditing ? (
          <div className="flex items-center gap-2">
            <Input
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="h-8 max-w-xs text-sm"
              placeholder="Stage name"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") onSaveEdit(stage.id);
                if (e.key === "Escape") onCancelEdit();
              }}
            />
            <Button
              size="sm"
              variant="outline"
              className="h-8 w-8 p-0 flex items-center justify-center rounded-lg border-emerald-500/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
              onClick={() => onSaveEdit(stage.id)}
              disabled={isActionPending || !editName.trim()}
            >
              <Check className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-8 w-8 p-0 flex items-center justify-center rounded-lg border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
              onClick={onCancelEdit}
              disabled={isActionPending}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm text-foreground/90">{stage.name}</span>
            <Badge variant="default" className="text-[10px] py-0 px-1.5 opacity-55 border-none">
              Open
            </Badge>
          </div>
        )}
      </div>

      {!isEditing && (
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 flex items-center justify-center text-muted-foreground hover:text-foreground"
            onClick={() => onStartEdit(stage)}
            disabled={isActionPending}
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="h-8 w-8 p-0 flex items-center justify-center text-muted-foreground hover:text-rose-400 hover:bg-rose-500/10"
            onClick={() => onDelete(stage.id)}
            disabled={isActionPending}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}

// Main Component
export function PipelineSettings() {
  const router = useRouter();
  const [stages, setStages] = useState<DealStage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Actions transitions
  const [isPending, startTransition] = useTransition();

  // inline edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");

  // add state
  const [newStageName, setNewStageName] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);

  // delete preview dialog state
  const [deletePreview, setDeletePreview] = useState<DeletePreview | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const loadStages = async () => {
    setError(null);
    const res = await getDealStagesAction();
    if (res.error) {
      setError(res.error);
    } else if (res.data) {
      setStages(res.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadStages();
  }, []);

  const openStages = useMemo(() => stages.filter((s) => s.category === "OPEN"), [stages]);
  const systemStages = useMemo(() => stages.filter((s) => s.category !== "OPEN"), [stages]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = openStages.findIndex((s) => s.id === Number(active.id));
    const newIndex = openStages.findIndex((s) => s.id === Number(over.id));

    if (oldIndex === -1 || newIndex === -1) return;

    const reorderedOpen = arrayMove(openStages, oldIndex, newIndex);

    // Optimistically update stages locally
    const finalStages = [
      ...reorderedOpen,
      ...systemStages,
    ].map((s, idx) => ({ ...s, position: idx + 1 }));

    setStages(finalStages);

    startTransition(async () => {
      const orderedIds = finalStages.map((s) => s.id);
      const res = await reorderDealStagesAction(orderedIds);
      if (res.error) {
        setError(res.error);
        loadStages();
      } else {
        router.refresh();
      }
    });
  };

  // Add Stage
  const handleAddStage = () => {
    if (!newStageName.trim() || isPending) return;

    startTransition(async () => {
      const res = await createDealStageAction(newStageName.trim());
      if (res.error) {
        setError(res.error);
      } else {
        setNewStageName("");
        setShowAddForm(false);
        loadStages();
        router.refresh();
      }
    });
  };

  // Inline Rename
  const handleStartEdit = (stage: DealStage) => {
    setEditingId(stage.id);
    setEditName(stage.name);
  };

  const handleSaveEdit = (stageId: number) => {
    if (!editName.trim() || isPending) return;

    startTransition(async () => {
      const res = await updateDealStageAction(stageId, editName.trim());
      if (res.error) {
        setError(res.error);
      } else {
        setEditingId(null);
        loadStages();
        router.refresh();
      }
    });
  };

  // Delete Stage Flow
  const handleDeleteStageRequest = (stageId: number) => {
    if (isPending) return;

    startTransition(async () => {
      const res = await previewDeleteDealStageAction(stageId);
      if (res.error) {
        setError(res.error);
      } else if (res.data) {
        setDeletePreview(res.data);
      }
    });
  };

  const executeDelete = (stageId: number) => {
    startTransition(async () => {
      const res = await deleteDealStageAction(stageId);
      if (res.error) {
        setError(res.error);
      } else {
        setDeletePreview(null);
        loadStages();
        router.refresh();
      }
    });
  };

  if (isLoading) {
    return (
      <Card className="bg-white/[0.03] border-white/5">
        <CardContent className="p-8 text-center flex flex-col items-center justify-center min-h-[220px]">
          <Loader2 className="h-6 w-6 animate-spin text-sky-400 mb-2" />
          <p className="text-sm text-muted-foreground">Loading pipeline settings...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/[0.03] border-white/5 overflow-hidden">
      <CardContent className="p-4 sm:p-8 space-y-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-lg font-semibold">Deal Pipeline Stages</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Customize your deal pipelines. Drag-and-drop to reorder open stages, rename, or add new ones.
              </p>
            </div>
            {!showAddForm && stages.length < 10 && (
              <Button
                onClick={() => setShowAddForm(true)}
                size="sm"
                className="h-9 gap-1.5 bg-sky-500 hover:bg-sky-400 text-sky-950 font-semibold"
                disabled={isPending}
              >
                <Plus className="h-4 w-4" /> Add Stage
              </Button>
            )}
          </div>

          {stages.length >= 10 && (
            <p className="mt-2 text-xs text-amber-400 font-medium">
              Maximum pipeline limit reached (10 stages supported). Delete an open stage to add a new one.
            </p>
          )}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/10 bg-rose-500/5 p-4 text-sm text-rose-300 flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 mt-0.5 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Add Stage Input Form */}
        {showAddForm && (
          <div className="flex items-center gap-3 p-4 rounded-2xl border border-white/10 bg-white/[0.01] animate-in slide-in-from-top-2 duration-200">
            <div className="flex-1 min-w-0">
              <Input
                placeholder="Enter stage name (e.g. Qualified, Negotiation)"
                value={newStageName}
                onChange={(e) => setNewStageName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddStage();
                  if (e.key === "Escape") setShowAddForm(false);
                }}
                className="h-10 text-sm"
                disabled={isPending}
              />
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={handleAddStage}
                className="bg-sky-500 hover:bg-sky-400 text-sky-950 font-semibold h-10 px-4"
                disabled={isPending || !newStageName.trim()}
              >
                Create
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAddForm(false)}
                className="h-10 w-10 p-0 flex items-center justify-center text-muted-foreground hover:text-foreground"
                disabled={isPending}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Stages Lists */}
        <div className="space-y-3">
          {/* Draggable Open Stages */}
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={openStages.map((s) => s.id)} strategy={verticalListSortingStrategy}>
              <div className="space-y-2.5">
                {openStages.map((stage) => (
                  <SortableStageRow
                    key={stage.id}
                    stage={stage}
                    isEditing={editingId === stage.id}
                    editName={editName}
                    setEditName={setEditName}
                    onStartEdit={handleStartEdit}
                    onSaveEdit={handleSaveEdit}
                    onCancelEdit={() => setEditingId(null)}
                    onDelete={handleDeleteStageRequest}
                    isActionPending={isPending}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          {/* Locked System Stages (WON & LOST) */}
          <div className="space-y-2.5 pt-2.5 border-t border-white/5">
            {systemStages.map((stage) => {
              const isEditing = editingId === stage.id;
              return (
                <div
                  key={stage.id}
                  className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.01] p-3.5 opacity-80"
                >
                  <div className="p-1 text-muted-foreground/30">
                    <Lock className="h-4 w-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-8 max-w-xs text-sm"
                          placeholder="Stage name"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveEdit(stage.id);
                            if (e.key === "Escape") setEditingId(null);
                          }}
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 w-8 p-0 flex items-center justify-center rounded-lg border-emerald-500/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                          onClick={() => handleSaveEdit(stage.id)}
                          disabled={isPending || !editName.trim()}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 w-8 p-0 flex items-center justify-center rounded-lg border-white/10 bg-white/5 text-muted-foreground hover:bg-white/10"
                          onClick={() => setEditingId(null)}
                          disabled={isPending}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-foreground/90">{stage.name}</span>
                        <Badge
                          variant="default"
                          className={cn(
                            "text-[10px] py-0 px-1.5 border-none",
                            stage.category === "WON"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-rose-500/10 text-rose-400",
                          )}
                        >
                          {stage.category}
                        </Badge>
                      </div>
                    )}
                  </div>

                  {!isEditing && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0 flex items-center justify-center text-muted-foreground hover:text-foreground"
                      onClick={() => handleStartEdit(stage)}
                      disabled={isPending}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>

      {/* Delete Confirmation Modal for Active Deals */}
      {deletePreview && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative flex w-full max-w-md flex-col bg-background text-foreground border border-border shadow-2xl rounded-3xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 border border-rose-500/20 text-rose-400">
                <AlertTriangle className="h-6 w-6 animate-pulse" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {deletePreview.dealCount > 0 ? "Migrate Deals?" : "Delete Stage?"}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground leading-relaxed font-normal">
                  {deletePreview.dealCount > 0 ? (
                    <>
                      The stage <span className="font-semibold text-foreground">"{deletePreview.stageName}"</span> currently has <span className="font-semibold text-rose-400">{deletePreview.dealCount} deal{deletePreview.dealCount === 1 ? "" : "s"}</span>
                      {deletePreview.archivedCount > 0 ? (
                        <>
                          {" "}(<span className="font-medium text-foreground">{deletePreview.activeCount} active</span> and <span className="font-medium text-foreground">{deletePreview.archivedCount} archived</span>)
                        </>
                      ) : null}
                      . All deals in this stage will move to the next stage.
                    </>
                  ) : (
                    <>
                      Are you sure you want to delete the stage <span className="font-semibold text-foreground">"{deletePreview.stageName}"</span>? This stage is empty.
                    </>
                  )}
                </p>
              </div>

              {deletePreview.dealCount > 0 && (
                <>
                  <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-4 flex items-center gap-3">
                    <div className="flex-1 min-w-0">
                      <span className="block text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Current Stage</span>
                      <span className="font-medium text-sm truncate block">{deletePreview.stageName}</span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <span className="block text-[10px] uppercase font-bold text-sky-400 tracking-wider">Migrates To (N+1)</span>
                      <span className="font-medium text-sm truncate block text-sky-400">
                        {deletePreview.nextStageName || "—"}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground/70">
                    Deleting this stage will permanently move all active and archived deals to the next stage listed above. This action is not reversible.
                  </p>
                </>
              )}

              <div className="flex items-center gap-3 pt-2">
                <Button
                  onClick={() => setDeletePreview(null)}
                  variant="outline"
                  className="flex-grow h-11 text-sm"
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => executeDelete(deletePreview.stageId)}
                  className="flex-grow h-11 text-sm bg-rose-500 hover:bg-rose-600 text-white font-semibold"
                  disabled={isPending}
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Confirm & Delete
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
