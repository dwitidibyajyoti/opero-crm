"use client";

import React, { useState, useEffect, useRef, useTransition } from "react";
import { X, MessageSquare, Loader2, Trash2, Edit3, Globe, Download, Archive, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCurrency } from "./CurrencyProvider";
import { Badge } from "@/components/ui/badge";
import { ActivityList, ActivityListRef } from "./ActivityList";
import { ActivityComposer } from "./ActivityComposer";
import { BoardDeal } from "./DealCard";
import { Client } from "@/lib/api/clients";
import { saveDealAction, deleteDealAction, toggleArchiveDealAction } from "@/lib/actions/deals";



export function DealDetailModal({
  deal,
  stages,
  clientsList,
  onClose,
  onSaveSuccess,
}: {
  deal: BoardDeal;
  stages: { id: string; label: string }[];
  clientsList: Client[];
  onClose: () => void;
  onSaveSuccess: () => void;
}) {
  const { formatCurrency, currency: userCurrency } = useCurrency();
  const [activeTab, setActiveTab] = useState<"details" | "comments">("details");
  const [isEditing, setIsEditing] = useState(true); // Default to edit mode in your flow
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [descriptionAttachments, setDescriptionAttachments] = useState<any[]>([]);

  const [isSaving, startSaveTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [isArchiving, startArchiveTransition] = useTransition();

  const commentsActivityListRef = useRef<ActivityListRef>(null);

  const [editValues, setEditValues] = useState({
    title: deal.title,
    value: String(deal.value),
    clientId: String(deal.clientId),
    stage: String(deal.stageId), // Use the actual stage ID from the deal
    startDate: deal.startDate ? deal.startDate.split("T")[0] : "",
    dueDate: deal.dueDate ? deal.dueDate.split("T")[0] : "",
    description: deal.description ?? "",
    notes: deal.notes ?? "",
  });

  // Sync editValues when the deal prop changes (e.g. different deal opened)
  useEffect(() => {
    setEditValues({
      title: deal.title,
      value: String(deal.value),
      clientId: String(deal.clientId),
      stage: String(deal.stageId), // Always sync from the deal's actual stageId
      startDate: deal.startDate ? deal.startDate.split("T")[0] : "",
      dueDate: deal.dueDate ? deal.dueDate.split("T")[0] : "",
      description: deal.description ?? "",
      notes: deal.notes ?? "",
    });
  }, [deal]);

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

  useEffect(() => {
    fetchDescriptionAttachments(deal.dbId);
  }, [deal.dbId]);

  const handleCommentSubmit = async (data: { message: string; attachments: any[] }) => {
    setCommentError(null);
    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          entityType: "deal",
          entityId: String(deal.dbId),
          message: data.message,
          attachments: data.attachments,
        }),
      });

      if (response.ok) {
        commentsActivityListRef.current?.refresh();
      } else {
        const errorData = await response.json().catch(() => ({}));
        const errorMsg = Array.isArray(errorData.message)
          ? errorData.message.join(", ")
          : errorData.message || "Failed to submit comment. Please try again.";
        setCommentError(errorMsg);
      }
    } catch (e: any) {
      console.error("Comment submit error:", e);
      setCommentError(e.message || "Failed to submit comment. Please try again.");
    }
  };

  const handleSaveModalDeal = () => {
    if (isSaving) return;

    setModalError(null);
    startSaveTransition(async () => {
      try {
        const result = await saveDealAction(
          "edit",
          {
            title: editValues.title,
            value: Number(editValues.value),
            clientId: Number(editValues.clientId),
            stageId: Number(editValues.stage),
            startDate: editValues.startDate || null,
            dueDate: editValues.dueDate || null,
            description: editValues.description || null,
            notes: editValues.notes || null,
          },
          deal.dbId,
        );

        if (result.error) {
          throw new Error(result.error);
        }

        onSaveSuccess();
      } catch (e: any) {
        setModalError(e?.message || "Failed to save deal");
      }
    });
  };

  const handleDeleteModalDeal = () => {
    if (isDeleting) return;

    if (!confirm("Are you sure you want to delete this deal?")) return;

    setModalError(null);
    startDeleteTransition(async () => {
      try {
        const result = await deleteDealAction(deal.dbId);
        if (result.error) {
          throw new Error(result.error);
        }

        onSaveSuccess();
      } catch (e: any) {
        setModalError(e?.message || "Failed to delete deal");
      }
    });
  };

  const handleArchiveModalDeal = () => {
    if (isArchiving) return;

    setModalError(null);
    const isArchived = !!deal.archivedAt;
    startArchiveTransition(async () => {
      try {
        const result = await toggleArchiveDealAction(deal.dbId, !isArchived);
        if (result.error) {
          throw new Error(result.error);
        }

        onSaveSuccess();
      } catch (e: any) {
        setModalError(e?.message || "Failed to toggle archive status");
      }
    });
  };

  return (
    <div className="fixed inset-0 z-[200] flex md:items-center md:justify-center md:p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Backdrop — click to close (desktop only) */}
      <div className="hidden md:block fixed inset-0" onClick={onClose} />

      {/* Modal Container */}
      <div className="relative flex h-full w-full flex-col bg-background text-foreground shadow-2xl md:h-auto md:max-h-[90vh] md:max-w-3xl md:rounded-3xl md:border md:border-border overflow-hidden animate-in slide-in-from-bottom-4 md:zoom-in-95 duration-200">
        
        {/* ── Header ─────────────────────────────────────────────── */}
        <div className="flex items-start justify-between gap-3 border-b border-border bg-muted/10 px-4 py-4 sm:px-6">
          <div className="min-w-0 flex-1">
            {/* Deal ID + Title */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="shrink-0 text-[10px] font-bold font-mono tracking-wider text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded">
                DL-{deal.dbId}
              </span>
              <h3 className="truncate text-base font-bold tracking-tight sm:text-lg">{deal.title}</h3>
            </div>
            <p className="mt-0.5 truncate text-sm text-muted-foreground">{deal.client}</p>

            {/* Stat chips — scrollable row on mobile */}
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {[
                { label: "Value", value: formatCurrency(deal.value), color: "text-sky-400" },
                { 
                  label: "Stage", 
                  value: stages.find(s => s.id === editValues.stage)?.label ?? "—", 
                  color: "text-foreground" 
                },
                { label: "Start", value: deal.startDate ? new Date(deal.startDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "—", color: "text-foreground" },
                { label: "Close", value: deal.dueDate ? new Date(deal.dueDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "TBD", color: "text-foreground" },
              ].map((chip) => (
                <div key={chip.label} className="shrink-0 rounded-xl border border-border bg-muted/30 px-3 py-1.5 text-center">
                  <span className="block text-[9px] uppercase tracking-wider text-muted-foreground font-medium">{chip.label}</span>
                  <span className={cn("block text-xs font-bold", chip.color)}>{chip.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="mt-0.5 shrink-0 rounded-full border border-border bg-muted/30 p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
            <span className="sr-only">Close</span>
          </button>
        </div>

        {/* ── Tab Bar ────────────────────────────────────────────── */}
        <div className="flex border-b border-border bg-muted/5 px-4 sm:px-6">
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
              "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition-colors focus:outline-none",
              activeTab === "comments"
                ? "border-sky-500 text-sky-400"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <MessageSquare className="h-4 w-4" />
            Comments
          </button>
        </div>

        {/* ── Body ───────────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {modalError && (
            <div className="mb-4 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-sm text-rose-400 font-medium">
              {modalError}
            </div>
          )}

          {/* Main Content Area */}
          <div className="space-y-6">
            {activeTab === "details" ? (
              isEditing ? (
                /* EDIT MODE FORM */
                <div className="space-y-4">
                  {/* Title + Value */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="modal-title">Deal Title</label>
                      <input
                        id="modal-title"
                        type="text"
                        value={editValues.title}
                        onChange={(e) => setEditValues(v => ({ ...v, title: e.target.value }))}
                        className="flex h-10 w-full rounded-xl border border-border bg-muted/20 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="modal-value">Value ({userCurrency})</label>
                      <input
                        id="modal-value"
                        type="number"
                        value={editValues.value}
                        onChange={(e) => setEditValues(v => ({ ...v, value: e.target.value }))}
                        className="flex h-10 w-full rounded-xl border border-border bg-muted/20 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                      />
                    </div>
                  </div>

                  {/* Client + Stage */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="modal-client">Client</label>
                      <select
                        id="modal-client"
                        value={editValues.clientId}
                        onChange={(e) => setEditValues(v => ({ ...v, clientId: e.target.value }))}
                        className="flex h-10 w-full rounded-xl border border-border bg-muted/20 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                      >
                        <option value="" disabled>Select client</option>
                        {clientsList.map((client) => (
                          <option key={client.id} value={client.id}>
                            {client.name} {client.company ? `(${client.company})` : ""}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="modal-stage">Pipeline Stage</label>
                      <select
                        id="modal-stage"
                        value={editValues.stage}
                        onChange={(e) => setEditValues(v => ({ ...v, stage: e.target.value }))}
                        className="flex h-10 w-full rounded-xl border border-border bg-muted/20 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                      >
                        {stages.map((stage) => (
                          <option key={stage.id} value={stage.id}>{stage.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Start + Due Date */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="modal-start-date">Start Date</label>
                      <input
                        id="modal-start-date"
                        type="date"
                        value={editValues.startDate}
                        onChange={(e) => setEditValues(v => ({ ...v, startDate: e.target.value }))}
                        className="flex h-10 w-full rounded-xl border border-border bg-muted/20 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20 [color-scheme:light] dark:[color-scheme:dark]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="modal-due-date">Expected Close</label>
                      <input
                        id="modal-due-date"
                        type="date"
                        value={editValues.dueDate}
                        onChange={(e) => setEditValues(v => ({ ...v, dueDate: e.target.value }))}
                        className="flex h-10 w-full rounded-xl border border-border bg-muted/20 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20 [color-scheme:light] dark:[color-scheme:dark]"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground" htmlFor="modal-description">Description</label>
                    <textarea
                      id="modal-description"
                      value={editValues.description}
                      onChange={(e) => setEditValues(v => ({ ...v, description: e.target.value }))}
                      placeholder="Add scope details or deliverables..."
                      rows={3}
                      className="w-full resize-none rounded-xl border border-border bg-muted/20 px-3 py-2 text-sm text-foreground outline-none transition focus:border-sky-400/40 focus:ring-2 focus:ring-sky-400/20"
                    />
                  </div>

                  {/* Form Actions */}
                  <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 mt-4 sm:flex-row sm:items-center sm:justify-end">
                    <button
                      type="button"
                      onClick={handleDeleteModalDeal}
                      disabled={isDeleting || isSaving || isArchiving}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/20 disabled:opacity-50 sm:w-auto"
                    >
                      {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={handleArchiveModalDeal}
                      disabled={isArchiving || isSaving || isDeleting}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-sky-500/20 bg-sky-500/5 px-4 text-sm font-semibold text-sky-400 transition hover:bg-sky-500/10 disabled:opacity-50 sm:w-auto"
                    >
                      {isArchiving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Archive className="h-4 w-4" />}
                      {deal.archivedAt ? "Restore" : "Archive"}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isSaving}
                      className="flex h-10 w-full items-center justify-center rounded-xl border border-border bg-muted/30 px-4 text-sm font-semibold text-foreground transition hover:bg-muted disabled:opacity-50 sm:w-auto"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveModalDeal}
                      disabled={isSaving || isDeleting || !editValues.title || !editValues.value}
                      className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 text-sm font-semibold text-sky-950 transition hover:bg-sky-400 disabled:opacity-50 disabled:pointer-events-none sm:w-auto"
                    >
                      {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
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
                    {(deal.description || descriptionAttachments.length > 0) ? (
                      <div className="text-sm text-foreground/90 bg-white/[0.02] border border-white/5 rounded-2xl p-4 leading-relaxed space-y-3">
                        {deal.description && (
                          <>
                            <p className="whitespace-pre-wrap">
                              {showFullDesc
                                ? deal.description
                                : deal.description.length > 200
                                ? `${deal.description.slice(0, 200)}...`
                                : deal.description}
                            </p>
                            {deal.description.length > 200 && (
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
                          <div className={cn("space-y-3", deal.description ? "mt-3 pt-3 border-t border-white/5" : "")}>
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

                  {/* Toggle back to Edit */}
                  <div className="flex border-t border-border pt-4 mt-4 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsEditing(true)}
                      className="flex h-10 items-center justify-center gap-2 rounded-xl border border-border bg-muted/30 px-5 text-sm font-semibold text-foreground transition hover:bg-muted"
                    >
                      <Edit3 className="h-4 w-4" />
                      Edit Details
                    </button>
                  </div>
                </div>
              )
            ) : (
              /* COMMENTS TAB */
              <div className="flex flex-col gap-4 animate-in fade-in duration-200">
                {/* Activity list */}
                <ActivityList
                  ref={commentsActivityListRef}
                  entityType="deal"
                  entityId={String(deal.dbId)}
                  emptyMessage="No comments posted on this deal yet."
                  className="max-h-[240px] overflow-y-auto pr-1 sm:max-h-[280px]"
                />

                {/* Error Alert Message */}
                {commentError && (
                  <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 shadow-md animate-in fade-in slide-in-from-top-2 duration-300">
                    <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                    <div className="space-y-0.5 flex-1">
                      <h5 className="font-semibold text-rose-200">Error Posting Comment</h5>
                      <p className="text-rose-300/90 leading-relaxed">{commentError}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCommentError(null)}
                      className="text-rose-400 hover:text-rose-200 transition text-xs font-semibold mt-0.5"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {/* Composer */}
                <ActivityComposer
                  onSubmit={handleCommentSubmit}
                  placeholder="Add a comment…"
                  submitLabel="Post"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
