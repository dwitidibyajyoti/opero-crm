"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition, useMemo, useRef } from "react";
import {
  Archive,
  Search,
  X,
  Loader2,
  Trash2,
  Undo2,
  Edit2,
  CircleDollarSign,
  Calendar,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Deal } from "@/lib/api/deals";
import { Client } from "@/lib/api/clients";
import { DealStage } from "@/lib/api/deal-stages";
import { toggleArchiveDealAction, deleteDealAction, getPaginatedDealsAction, restoreDealAction } from "@/lib/actions/deals";
import { DealDetailModal } from "./DealDetailModal";
import { BoardDeal } from "./DealCard";
import { useCurrency } from "./CurrencyProvider";



export function ArchivedDealsList({
  deals,
  stages,
  clients,
  query = "",
  pageLimit = 10,
}: {
  deals: Deal[];
  stages: DealStage[];
  clients: Client[];
  query?: string;
  pageLimit?: number;
}) {
  const { formatCurrency } = useCurrency();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(query);
  const [, startTransition] = useTransition();

  const [list, setList] = useState<Deal[]>(deals);
  const [skip, setSkip] = useState(pageLimit);
  const [hasMore, setHasMore] = useState(deals.length >= pageLimit);
  const [loadingMore, setLoadingMore] = useState(false);
  const observerTarget = useRef<HTMLDivElement | null>(null);

  const [syncingDealIds, setSyncingDealIds] = useState<Set<number>>(new Set());
  const [deletingDealIds, setDeletingDealIds] = useState<Set<number>>(new Set());
  const [selectedDeal, setSelectedDeal] = useState<BoardDeal | null>(null);

  // Sync state when props change (from parent server-side search or cache revalidation)
  useEffect(() => {
    setList(deals);
    setSkip(pageLimit);
    setHasMore(deals.length >= pageLimit);
  }, [deals, query, pageLimit]);

  // Sync search query parameter to URL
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
        ? `/app/archived?${params.toString()}`
        : "/app/archived";

      startTransition(() => {
        router.replace(nextUrl);
      });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [searchQuery, router, searchParams]);

  // Fetch next page of deals
  async function loadMoreDeals() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);

    try {
      const res = await getPaginatedDealsAction(searchQuery, true, pageLimit, skip);
      if (res.deals && res.deals.length > 0) {
        setList((prev) => {
          const existingIds = new Set(prev.map((d) => d.id));
          const newItems = res.deals.filter((d) => !existingIds.has(d.id));
          return [...prev, ...newItems];
        });
        setSkip((prev) => prev + pageLimit);
        if (res.deals.length < pageLimit) {
          setHasMore(false);
        }
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Failed to load more deals:", err);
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
          loadMoreDeals();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(target);
    return () => {
      if (target) observer.unobserve(target);
    };
  }, [hasMore, loadingMore, skip, searchQuery]);

  const handleRestore = async (e: React.MouseEvent, dealId: number) => {
    e.stopPropagation();
    if (syncingDealIds.has(dealId)) return;

    setSyncingDealIds((prev) => {
      const next = new Set(prev);
      next.add(dealId);
      return next;
    });

    try {
      // restoreDealAction calls redirect("/app/deals") server-side.
      // This is more reliable than client-side router.push in Next.js 15 —
      // the server-side redirect guarantees fresh data on the deals page.
      const res = await restoreDealAction(dealId);
      // If we reach here, it means the redirect didn't happen (error case)
      if (res?.error) {
        alert(res.error);
      }
    } catch (err: any) {
      // NEXT_REDIRECT is not a real error — Next.js throws it internally to signal
      // a redirect. We should not treat it as an error.
      if (err?.digest?.startsWith("NEXT_REDIRECT")) return;
      console.error("Failed to restore deal:", err);
    } finally {
      setSyncingDealIds((prev) => {
        const next = new Set(prev);
        next.delete(dealId);
        return next;
      });
    }
  };

  const handleDelete = async (e: React.MouseEvent, dealId: number) => {
    e.stopPropagation();
    if (deletingDealIds.has(dealId)) return;

    if (!confirm("Are you sure you want to permanently delete this archived deal?")) {
      return;
    }

    setDeletingDealIds((prev) => {
      const next = new Set(prev);
      next.add(dealId);
      return next;
    });

    try {
      const res = await deleteDealAction(dealId);
      if (res.error) {
        alert(res.error);
      } else {
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to delete deal:", err);
    } finally {
      setDeletingDealIds((prev) => {
        const next = new Set(prev);
        next.delete(dealId);
        return next;
      });
    }
  };

  const handleOpenDetail = (deal: Deal) => {
    setSelectedDeal({
      id: `d_${deal.id}`,
      dbId: deal.id,
      stageId: String(deal.stageId),
      position: deal.position ?? 0,
      title: deal.title,
      client: deal.client?.name || "Unknown Client",
      value: deal.value,
      expectedClose: deal.dueDate ? new Date(deal.dueDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" }) : "TBD",
      clientId: deal.clientId,
      description: deal.description,
      notes: deal.notes,
      startDate: deal.startDate,
      dueDate: deal.dueDate,
      archivedAt: deal.archivedAt,
    });
  };

  const formattedStages = useMemo(() => {
    return stages.map((s) => ({
      id: String(s.id),
      label: s.name,
    }));
  }, [stages]);

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-md animate-in fade-in duration-200">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
          <Input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search archived deals..."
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
      </div>

      {/* Grid List */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.length === 0 ? (
          <Card className="bg-white/[0.03] sm:col-span-2 lg:col-span-3 border border-dashed border-white/10 rounded-2xl">
            <CardContent className="p-12 text-center flex flex-col items-center justify-center space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-white/[0.04] border border-white/5 flex items-center justify-center text-muted-foreground/60 shadow-inner">
                <Archive className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold text-foreground">No archived deals</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-[280px] leading-relaxed">
                  Deals you archive from the active boards or form will be safely preserved here.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {list.map((deal) => {
          const isRestoring = syncingDealIds.has(deal.id);
          const isDeleting = deletingDealIds.has(deal.id);
          const archivedDateStr = deal.archivedAt
            ? new Date(deal.archivedAt).toLocaleDateString("en-IN", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })
            : "—";

          return (
            <Card
              key={deal.id}
              onClick={() => handleOpenDetail(deal)}
              className="bg-white/[0.03] transition hover:border-white/20 hover:bg-white/[0.05] relative group cursor-pointer overflow-hidden border border-white/10 rounded-2xl flex flex-col justify-between"
            >
              <CardContent className="p-5 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  {/* Card Header Info */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] font-bold text-sky-400 bg-sky-500/10 border border-sky-500/25 px-1.5 py-0.5 rounded font-mono tracking-wider">
                          DL-{deal.id}
                        </span>
                        <h4 className="font-semibold text-foreground truncate group-hover:text-sky-400 transition-colors">
                          {deal.title}
                        </h4>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1.5 font-medium">
                        {deal.client?.name || "Unknown Client"}
                      </p>
                    </div>
                  </div>

                  {/* Financial / Date badges */}
                  <div className="flex flex-wrap gap-2 pt-1.5">
                    <Badge className="inline-flex items-center gap-1.5 py-1 px-2 text-xs bg-white/[0.04] hover:bg-white/[0.04]">
                      <CircleDollarSign className="h-3.5 w-3.5 text-sky-400" />
                      {formatCurrency(deal.value)}
                    </Badge>
                    <Badge className="inline-flex items-center gap-1.5 py-1 px-2 text-xs bg-white/[0.04] hover:bg-white/[0.04]">
                      <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                      Stage: {deal.stage?.name || "Lead"}
                    </Badge>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between">
                  <div className="text-[10px] text-muted-foreground/80 flex flex-col">
                    <span className="uppercase font-semibold tracking-wider text-[8px] text-muted-foreground/50">Archived on</span>
                    <span className="font-medium">{archivedDateStr}</span>
                  </div>

                  {/* Action Buttons Row */}
                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="h-8 w-8 p-0 rounded-lg hover:border-sky-400/40 hover:bg-sky-400/5 hover:text-sky-400"
                      title="Edit Deal Details"
                    >
                      <Link href={`/app/deals/${deal.id}/edit`}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => handleRestore(e, deal.id)}
                      disabled={isRestoring || isDeleting}
                      className="h-8 gap-1 rounded-lg border-sky-400/20 bg-sky-400/5 text-sky-400 hover:bg-sky-400/10 text-xs px-2.5 font-semibold"
                      title="Restore Deal to Pipeline"
                    >
                      {isRestoring ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Undo2 className="h-3.5 w-3.5" />
                      )}
                      Restore
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => handleDelete(e, deal.id)}
                      disabled={isRestoring || isDeleting}
                      className="h-8 w-8 p-0 rounded-lg border-rose-500/20 bg-rose-500/5 text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/40"
                      title="Permanently Delete Deal"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Infinite Scroll Loader Target */}
      {hasMore && (
        <div ref={observerTarget} className="flex justify-center items-center py-6 w-full">
          {loadingMore && (
            <Loader2 className="h-6 w-6 animate-spin text-sky-400" />
          )}
        </div>
      )}

      {/* Modal View for detailed info */}
      {selectedDeal && (
        <DealDetailModal
          deal={selectedDeal}
          stages={formattedStages}
          clientsList={clients}
          onClose={() => setSelectedDeal(null)}
          onSaveSuccess={() => {
            const wasArchived = !!selectedDeal?.archivedAt;
            setSelectedDeal(null);
            if (wasArchived) {
              // Use hard navigation to guarantee fresh data on the deals board.
              // window.location.href bypasses the Next.js router cache entirely,
              // which is the safest approach when the server action doesn't redirect.
              window.location.href = "/app/deals";
            } else {
              router.refresh();
            }
          }}
        />
      )}
    </div>
  );
}
