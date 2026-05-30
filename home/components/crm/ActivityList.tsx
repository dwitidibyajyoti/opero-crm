"use client";

import React, { useState, useEffect, useCallback, forwardRef, useImperativeHandle } from "react";
import { MessageSquare, Calendar, Loader2, ArrowDown, User, Globe, Download, Trash2, X, File, FileText, Image as ImageIcon } from "lucide-react";
import { Attachment } from "./AttachmentRenderer";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ActivityItem = {
  id: string;
  entityType: string;
  entityId: string;
  message?: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  creator?: {
    id: number;
    name?: string | null;
    email: string;
  } | null;
  attachments?: Attachment[];
};

export interface ActivityListRef {
  refresh: () => Promise<void>;
}

interface ActivityListProps {
  entityType: string;
  entityId: string;
  className?: string;
  emptyMessage?: string;
}

export const ActivityList = forwardRef<ActivityListRef, ActivityListProps>(
  ({ entityType, entityId, className, emptyMessage = "No activities recorded yet." }, ref) => {
    const [activities, setActivities] = useState<ActivityItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isDeletingAttachment, setIsDeletingAttachment] = useState<string | null>(null);

    const fetchActivities = useCallback(async (pageNum: number, isRefresh = false) => {
      try {
        if (pageNum === 1 && !isRefresh) setLoading(true);
        else if (pageNum > 1) setLoadingMore(true);

        const res = await fetch(`/api/activities/${entityType}/${entityId}?page=${pageNum}&limit=10`);
        if (!res.ok) {
          console.warn(`Failed to fetch activities: status ${res.status}`);
          setActivities([]);
          return;
        }

        const data = await res.json();
        
        setActivities((prev) => {
          if (pageNum === 1) return data.data;
          return [...prev, ...data.data];
        });
        setPage(data.meta.page);
        setTotalPages(data.meta.totalPages);
      } catch (err) {
        console.error("Error fetching activities:", err);
        setActivities([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    }, [entityType, entityId]);

    useEffect(() => {
      fetchActivities(1);
    }, [fetchActivities]);

    // Expose refresh functionality to parent
    useImperativeHandle(ref, () => ({
      refresh: async () => {
        await fetchActivities(1, true);
      },
    }));

    const handleLoadMore = () => {
      if (page < totalPages) {
        fetchActivities(page + 1);
      }
    };

    const handleDeleteAttachment = async (attachmentId: string) => {
      try {
        setIsDeletingAttachment(attachmentId);
        const res = await fetch(`/api/activities/attachments/${attachmentId}`, {
          method: "DELETE",
        });

        if (!res.ok) throw new Error("Failed to delete attachment");

        // Remove from UI state
        setActivities((prev) =>
          prev.map((act) => ({
            ...act,
            attachments: act.attachments?.filter((att) => att.id !== attachmentId),
          }))
        );
      } catch (err) {
        console.error("Error deleting attachment:", err);
      } finally {
        setIsDeletingAttachment(null);
      }
    };

    const handleDownload = async (e: React.MouseEvent, url: string, fileName: string) => {
      e.preventDefault();
      e.stopPropagation();

      // If it's a cross-origin absolute URL, do not fetch via JavaScript to avoid CORS/TypeError exceptions.
      // Instead, trigger a native browser download directly via anchor tag redirection.
      const isCrossOrigin = url.startsWith("http") && !url.includes(window.location.host);

      if (isCrossOrigin) {
        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.download = fileName || "screenshot.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }

      try {
        const response = await fetch(url);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = blobUrl;
        link.download = fileName || "screenshot.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
      } catch (err) {
        console.error("Failed to download file:", err);
        // fallback
        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.download = fileName || "screenshot.png";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    };

    const renderMessageWithLinks = (text: string) => {
      // Regex to identify URLs starting with http/https or www.
      const urlRegex = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
      
      const parts = text.split(urlRegex);
      if (parts.length === 1) return text;

      return parts.map((part, index) => {
        if (urlRegex.test(part)) {
          let href = part;
          if (/^www\./i.test(part)) {
            href = `https://${part}`;
          }
          return (
            <a
              key={index}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 hover:text-sky-300 underline font-medium hover:underline transition duration-150 break-all"
              onClick={(e) => e.stopPropagation()}
            >
              {part}
            </a>
          );
        }
        return part;
      });
    };

    const formatDate = (dateStr: string) => {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    };

    const getAvatarText = (nameOrEmail: string) => {
      if (!nameOrEmail) return "?";
      return nameOrEmail.trim().charAt(0).toUpperCase();
    };

    const formatSize = (bytes?: number) => {
      if (!bytes) return "0 B";
      if (bytes < 1024) return `${bytes} B`;
      if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const getFileIcon = (mimeType?: string) => {
      if (!mimeType) return File;
      const mt = mimeType.toLowerCase();
      if (mt.includes("pdf")) return FileText;
      if (mt.includes("image")) return ImageIcon;
      if (mt.includes("word") || mt.includes("document") || mt.includes("text")) return FileText;
      return File;
    };

    if (loading) {
      return (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="flex gap-3 rounded-2xl border border-white/5 bg-white/[0.01] p-4 animate-pulse">
              <div className="h-9 w-9 rounded-full bg-white/5 shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 bg-white/5 rounded" />
                <div className="h-3 w-20 bg-white/5 rounded" />
                <div className="h-4 w-full bg-white/5 rounded mt-2" />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (activities.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-10 text-center rounded-2xl border border-dashed border-white/5 bg-white/[0.01]">
          <MessageSquare className="h-8 w-8 text-muted-foreground/30 mb-2" />
          <p className="text-sm text-muted-foreground/60">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className={cn("space-y-4", className)}>
        <div className="relative border-l border-white/5 pl-6 ml-3 space-y-6">
          {activities.map((activity) => {
            const author = activity.creator?.name || activity.creator?.email || activity.createdBy;
            const avatar = getAvatarText(author);
            const isSystem = activity.createdBy ? (String(activity.createdBy).toLowerCase().includes("system") || String(activity.createdBy).toLowerCase().includes("notification")) : false;

            if (isSystem) {
              return (
                <div key={activity.id} className="relative group pl-1 animate-in fade-in-50 duration-300">
                  {/* Compact Timeline Dot */}
                  <div className="absolute -left-[30px] top-2 h-2.5 w-2.5 rounded-full border border-sky-500/30 bg-[#0A0D14] flex items-center justify-center shadow-sm">
                    <div className="h-1 w-1 rounded-full bg-sky-400 animate-pulse" />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground bg-white/[0.01] border border-white/5 rounded-xl px-3.5 py-2 hover:bg-white/[0.02] hover:border-white/10 transition duration-200">
                    <span className="font-semibold text-foreground/80">{author}</span>
                    <span className="text-foreground/65">{activity.message}</span>
                    <span className="text-[10px] text-muted-foreground/50 ml-auto font-sans">
                      {formatDate(activity.createdAt)}
                    </span>
                  </div>
                </div>
              );
            }

            return (
              <div key={activity.id} className="relative group animate-in fade-in-50 slide-in-from-bottom-2 duration-300">
                {/* Timeline Dot */}
                <div className="absolute -left-[37px] top-1.5 h-6 w-6 rounded-full border border-white/10 bg-[#0F172A] flex items-center justify-center shadow-md transition-all duration-300 group-hover:border-sky-500/50">
                  <span className="text-[10px] font-bold text-sky-400 font-sans">{avatar}</span>
                </div>

                <div className="rounded-2xl border border-white/5 bg-[#0D121F]/30 backdrop-blur-md p-4 transition-all duration-300 hover:border-white/10 hover:bg-[#0D121F]/45 hover:shadow-lg hover:shadow-sky-500/[0.01]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground/90 tracking-wide">
                          {author}
                        </span>
                        
                        {/* User Email Badge */}
                        {activity.creator?.email && (
                          <div 
                            className="inline-flex items-center gap-1 rounded-full bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 text-[9px] font-semibold text-sky-300 font-sans shrink-0 transition hover:bg-sky-500/20" 
                            title={activity.creator.email}
                          >
                            <User className="h-2.5 w-2.5 text-sky-400 shrink-0" />
                            <span>
                              {activity.creator.email}
                            </span>
                          </div>
                        )}
                      </div>
                      <span className="block text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1.2">
                        <Calendar className="h-3 w-3 shrink-0 mr-1" />
                        {formatDate(activity.createdAt)}
                      </span>
                    </div>
                  </div>

                  {activity.message && (
                    <p className="mt-2.5 text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap tracking-wide font-sans">
                      {renderMessageWithLinks(activity.message)}
                    </p>
                  )}

                  {activity.attachments && activity.attachments.length > 0 && (
                    <div className="mt-4 pt-3.5 border-t border-white/5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activity.attachments.map((att) => {
                          const isImage = att.type === "image" || (att.meta?.mimeType && att.meta.mimeType.toLowerCase().startsWith("image/"));
                          const isLink = att.type === "link";
                          const Icon = getFileIcon(att.meta?.mimeType);

                          if (isImage) {
                            return (
                              <div
                                key={att.id || att.value}
                                onClick={(e) => handleDownload(e, att.value, att.meta?.fileName || "screenshot.png")}
                                className={cn(
                                  "relative group/img max-w-sm rounded-xl overflow-hidden border border-white/10 bg-black/35 cursor-pointer hover:border-sky-500/40 hover:shadow-lg hover:shadow-sky-500/[0.03] transition-all duration-300",
                                  isDeletingAttachment === att.id ? "opacity-50 pointer-events-none" : ""
                                )}
                                title="Click to Download Locally"
                              >
                                <img
                                  src={att.value}
                                  alt={att.meta?.fileName || "Screenshot"}
                                  className="max-h-[180px] w-full object-cover transition-all duration-500 group-hover/img:scale-[1.02] group-hover/img:brightness-[0.8]"
                                />
                                
                                {/* Premium Download Overlay on Hover */}
                                <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300">
                                  <div className="rounded-full bg-sky-500 p-2.5 shadow-lg shadow-sky-500/20 transform scale-75 group-hover/img:scale-100 transition-all duration-300">
                                    <Download className="h-4 w-4 text-white" />
                                  </div>
                                </div>

                                <div className="absolute bottom-0 left-0 right-0 z-20 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent p-2.5 pt-6">
                                  <span className="text-[10px] text-white/90 font-medium truncate max-w-[180px]">
                                    {att.meta?.fileName || "Screenshot"}
                                  </span>
                                  {att.meta?.size && (
                                    <span className="text-[8px] text-white/50 shrink-0 font-sans ml-2">
                                      {formatSize(att.meta.size)}
                                    </span>
                                  )}
                                </div>
                                
                                {att.id && (
                                  <button
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      handleDeleteAttachment(att.id!);
                                    }}
                                    className="absolute top-2.5 right-2.5 z-30 p-1.5 rounded-lg bg-black/60 hover:bg-rose-500 text-white/80 hover:text-white transition duration-150 opacity-0 group-hover/img:opacity-100"
                                    title="Delete Attachment"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            );
                          } else if (isLink) {
                            return (
                              <div
                                key={att.id || att.value}
                                className={cn(
                                  "flex items-center gap-3 rounded-xl border border-sky-500/10 bg-sky-500/5 p-3 hover:border-sky-500/30 hover:bg-sky-500/[0.08] transition duration-200",
                                  isDeletingAttachment === att.id ? "opacity-50 pointer-events-none" : ""
                                )}
                              >
                                <div className="h-9 w-9 shrink-0 rounded-lg bg-sky-500/10 flex items-center justify-center border border-sky-500/20">
                                  <Globe className="h-4 w-4 text-sky-400" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <a 
                                    href={att.value} 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="block text-xs font-semibold text-sky-400 hover:text-sky-300 truncate transition"
                                  >
                                    {att.meta?.fileName || att.value}
                                  </a>
                                  <span className="block text-[9px] text-sky-400/50 mt-0.5 truncate font-sans">External Link</span>
                                </div>
                                {att.id && (
                                  <button
                                    onClick={() => handleDeleteAttachment(att.id!)}
                                    className="p-1.5 rounded-lg text-sky-400/50 hover:bg-rose-500/10 hover:text-rose-400 transition shrink-0"
                                    title="Delete Link"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            );
                          } else {
                            return (
                              <div
                                key={att.id || att.value}
                                className={cn(
                                  "flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-3 hover:border-white/10 hover:bg-white/[0.04] transition duration-200 group/file",
                                  isDeletingAttachment === att.id ? "opacity-50 pointer-events-none" : ""
                                )}
                              >
                                <div className="h-9 w-9 shrink-0 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                  <Icon className="h-4 w-4 text-emerald-400" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <span className="block text-xs font-semibold text-foreground/80 truncate group-hover/file:text-sky-400 transition-colors">
                                    {att.meta?.fileName || "Attachment"}
                                  </span>
                                  <span className="block text-[9px] text-muted-foreground mt-0.5 font-sans">
                                    {att.meta?.mimeType || "File"} • {formatSize(att.meta?.size)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    onClick={(e) => handleDownload(e, att.value, att.meta?.fileName || "attachment")}
                                    className="p-1.5 rounded-lg bg-white/5 hover:bg-emerald-500/10 hover:text-emerald-400 text-muted-foreground transition"
                                    title="Download File"
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                  </button>
                                  {att.id && (
                                    <button
                                      onClick={() => handleDeleteAttachment(att.id!)}
                                      className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/10 hover:text-rose-400 text-muted-foreground transition"
                                      title="Delete Attachment"
                                    >
                                      <X className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          }
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {page < totalPages && (
          <div className="flex justify-center pt-2">
            <Button
              variant="outline"
              size="sm"
              disabled={loadingMore}
              onClick={handleLoadMore}
              className="text-xs bg-white/[0.02] border-white/5 hover:bg-white/[0.05] flex items-center gap-1.5 h-8 font-semibold rounded-xl text-muted-foreground"
            >
              {loadingMore ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <ArrowDown className="h-3 w-3" />
              )}
              Load More Activities
            </Button>
          </div>
        )}
      </div>
    );
  }
);

ActivityList.displayName = "ActivityList";
