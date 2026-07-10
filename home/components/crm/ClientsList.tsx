"use client";

import Link from "next/link";
import { Building2, Mail, Phone, ReceiptText, Globe, Download, ChevronDown, FolderOpen, Loader2, AlertCircle } from "lucide-react";
import { useState, useEffect, useRef } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ClientSearch } from "@/components/crm/ClientSearch";
import { Client } from "@/lib/api/clients";
import { ActivityComposer } from "@/components/crm/ActivityComposer";
import { ActivityList } from "@/components/crm/ActivityList";
import { cn } from "@/lib/utils";
import { getPaginatedClientsAction } from "@/lib/actions/clients";

export function ClientsList({
  clients,
  query = "",
  pageLimit = 10,
}: {
  clients: Client[];
  query?: string;
  pageLimit?: number;
}) {
  const [list, setList] = useState<Client[]>(clients);
  const [skip, setSkip] = useState(pageLimit);
  const [hasMore, setHasMore] = useState(clients.length >= pageLimit);
  const [loadingMore, setLoadingMore] = useState(false);
  const observerTarget = useRef<HTMLDivElement | null>(null);

  // Sync state when props change (from parent server-side search or cache revalidation)
  useEffect(() => {
    setList(clients);
    setSkip(pageLimit);
    setHasMore(clients.length >= pageLimit);
  }, [clients, query, pageLimit]);

  // Load next page of clients
  async function loadMoreClients() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);

    try {
      const res = await getPaginatedClientsAction(query, pageLimit, skip);
      if (res.clients && res.clients.length > 0) {
        setList((prev) => {
          const existingIds = new Set(prev.map((c) => c.id));
          const newItems = res.clients.filter((c) => !existingIds.has(c.id));
          return [...prev, ...newItems];
        });
        setSkip((prev) => prev + pageLimit);
        if (res.clients.length < pageLimit) {
          setHasMore(false);
        }
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Failed to load more clients:", err);
    } finally {
      setLoadingMore(false);
    }
  }

  // IntersectionObserver trigger
  useEffect(() => {
    const target = observerTarget.current;
    if (!target || !hasMore || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMoreClients();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => {
      if (target) observer.unobserve(target);
    };
  }, [hasMore, loadingMore, skip, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full max-w-md">
          <ClientSearch initialQuery={query} />
        </div>

        <Button asChild className="w-full sm:w-auto">
          <Link href="/app/clients/new">Create client</Link>
        </Button>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {list.length === 0 ? (
          <Card className="bg-white/[0.03] xl:col-span-2">
            <CardContent className="p-6 text-sm text-muted-foreground">No clients found.</CardContent>
          </Card>
        ) : null}

        {list.map((client) => (
          <Card
            key={client.id}
            className="bg-white/[0.03] transition hover:border-white/20 hover:bg-white/[0.05]"
          >
            <CardContent className="p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 flex-wrap">
                <div className="min-w-0">
                  <p className="text-lg font-semibold">{client.name}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                    <span className="inline-flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      {client.company || "—"}
                    </span>
                    {client.gstin ? (
                      <Badge className="inline-flex items-center gap-2">
                        <ReceiptText className="h-3.5 w-3.5" />
                        GSTIN
                      </Badge>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:justify-end flex-wrap">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/app/clients/${client.id}/edit`}>Edit</Link>
                  </Button>
                  <Button asChild size="sm" variant="default">
                    <Link href={`/app/deals/new?clientId=${client.id}`}>Create Deal</Link>
                  </Button>
                </div>
              </div>

              <div className="mt-5 grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 text-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between flex-wrap gap-y-2">
                  <span className="inline-flex min-w-0 items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{client.email || "—"}</span>
                  </span>
                  <span className="inline-flex min-w-0 items-center gap-2 text-muted-foreground">
                    <Phone className="h-4 w-4" />
                    <span className="truncate">{client.phone || "—"}</span>
                  </span>
                </div>
                {client.gstin ? (
                  <p className="text-muted-foreground">
                    GSTIN: <span className="text-foreground">{client.gstin}</span>
                  </p>
                ) : null}
                <div className="border-t border-black/[0.06] dark:border-white/5 pt-4 mt-2">
                  <ClientNotesSection client={client} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Infinite Scroll Loader Target */}
      {hasMore && (
        <div ref={observerTarget} className="flex justify-center items-center py-6 w-full">
          {loadingMore && (
            <Loader2 className="h-6 w-6 animate-spin text-sky-400" />
          )}
        </div>
      )}
    </div>
  );
}

function ClientNotesSection({ client }: { client: Client }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activityListRef = useRef<any>(null);

  const handleComposerSubmit = async (data: { message: string; attachments: any[] }) => {
    setError(null);
    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          entityType: "client_notes",
          entityId: String(client.id),
          message: data.message,
          attachments: data.attachments,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const errorMsg = Array.isArray(errorData.message)
          ? errorData.message.join(", ")
          : errorData.message || "Failed to post note. Please try again.";
        setError(errorMsg);
        return;
      }

      activityListRef.current?.refresh();
    } catch (err: any) {
      console.error("Failed to post client activity:", err);
      setError(err.message || "Failed to post note. Please try again.");
    }
  };

  return (
    <div className="space-y-4">
      {/* Toggle Button Container */}
      <div className="flex flex-col gap-2">
        {client.notes && !isExpanded && (
          <div className="bg-black/[0.01] dark:bg-white/[0.01] rounded-xl p-3 border border-black/[0.04] dark:border-white/5">
            <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/60">Base Notes</span>
            <p className="text-muted-foreground whitespace-pre-wrap mt-1 line-clamp-2">{client.notes}</p>
          </div>
        )}
        <Button
          type="button"
          variant={isExpanded ? "default" : "outline"}
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full text-xs font-semibold flex items-center justify-center gap-1.5 h-9 rounded-xl border border-black/[0.06] dark:border-white/10 hover:bg-black/[0.01] hover:dark:bg-white/5"
        >
          <FolderOpen className="h-3.5 w-3.5" />
          {isExpanded ? "Close Notes & Attachments" : "Manage Notes & Attachments"}
          <ChevronDown className={cn("h-3.5 w-3.5 text-muted-foreground/60 transition", isExpanded ? "rotate-180" : "")} />
        </Button>
      </div>

      {isExpanded && (
        <div className="space-y-4 animate-in fade-in slide-in-from-top-1 duration-200">
          {client.notes && (
            <div className="bg-black/[0.01] dark:bg-white/[0.01] rounded-xl p-3 border border-black/[0.04] dark:border-white/5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground/60">Base Notes</span>
              <p className="text-muted-foreground whitespace-pre-wrap mt-1">{client.notes}</p>
            </div>
          )}

          {/* Scrollable Feed Container */}
          <div className="max-h-[280px] overflow-y-auto pr-2 border border-black/[0.06] dark:border-white/5 rounded-2xl bg-black/[0.02] dark:bg-black/25 p-3 space-y-1">
            <ActivityList
              ref={activityListRef}
              entityType="client_notes"
              entityId={String(client.id)}
              emptyMessage="No comments or files uploaded yet."
            />
          </div>

          <Separator className="bg-black/[0.06] dark:bg-white/5 my-2" />

          {/* Error Alert Message */}
          {error && (
            <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-400 shadow-md animate-in fade-in slide-in-from-top-2 duration-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
              <div className="space-y-0.5 flex-1">
                <h5 className="font-semibold text-rose-200">Error Posting Note</h5>
                <p className="text-rose-300/90 leading-relaxed">{error}</p>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-rose-400 hover:text-rose-200 transition text-xs font-semibold mt-0.5"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Composer to type message/upload files */}
          <div className="rounded-xl border border-black/[0.06] dark:border-white/5 p-2 bg-black/[0.01] dark:bg-white/[0.01]">
            <ActivityComposer
              onSubmit={handleComposerSubmit}
              placeholder="Add notes, post files, or drop screenshots..."
              submitLabel="Upload & Post"
            />
          </div>
        </div>
      )}
    </div>
  );
}
