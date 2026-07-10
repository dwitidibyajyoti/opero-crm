"use client";

import { formatDistanceToNow } from "@/lib/utils";
import { RecentActivity } from "@/lib/types/dashboard";
import { MessageSquare, Users, KanbanSquare } from "lucide-react";
import Link from "next/link";

function EntityIcon({ type }: { type: string }) {
  if (type === "client" || type === "client_notes") return <Users className="h-3.5 w-3.5" />;
  if (type === "deal") return <KanbanSquare className="h-3.5 w-3.5" />;
  return <MessageSquare className="h-3.5 w-3.5" />;
}

function entityHref(type: string, id: string): string {
  if (type === "client" || type === "client_notes") return `/app/clients/${id}`;
  if (type === "deal") return `/app/deals`;
  return "#";
}

function entityLabel(type: string): string {
  if (type === "client" || type === "client_notes") return "Client";
  if (type === "deal") return "Deal";
  return type;
}

interface RecentActivitiesProps {
  activities: RecentActivity[];
  loading: boolean;
}

function SkeletonRow() {
  return (
    <div className="flex animate-pulse items-start gap-3 py-3">
      <div className="mt-0.5 h-7 w-7 shrink-0 rounded-full bg-muted" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-2.5 w-full rounded bg-muted" />
        <div className="h-2.5 w-3/4 rounded bg-muted" />
        <div className="h-2 w-1/3 rounded bg-muted" />
      </div>
    </div>
  );
}

export function RecentActivities({ activities, loading }: RecentActivitiesProps) {
  return (
    <div className="rounded-2xl border border-border bg-card/80 p-4 shadow-glow backdrop-blur sm:p-6">
      {/* Header */}
      <div className="mb-4">
        <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Feed
        </p>
        <h3 className="mt-1 text-sm font-semibold sm:text-base">Recent Activities</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">Last 10 comments &amp; notes</p>
      </div>

      <div className="divide-y divide-border/50">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
        ) : activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No recent activities
          </p>
        ) : (
          activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 py-3">
              {/* Icon bubble — fixed size, never shrinks */}
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground ring-1 ring-border">
                <EntityIcon type={activity.entityType} />
              </div>

              {/* Content — min-w-0 ensures flex child can shrink below its content */}
              <div className="min-w-0 flex-1">
                {/* 
                  Use block-level elements instead of inline spans inside <p>
                  so text wraps naturally on very narrow screens (320px)
                  rather than forcing a single-line truncate that hides info.
                */}
                <div className="text-xs leading-5">
                  <span className="font-medium text-foreground">
                    {activity.creator?.name ?? activity.creator?.email ?? "Someone"}
                  </span>
                  <span className="text-muted-foreground"> commented on </span>
                  <Link
                    href={entityHref(activity.entityType, activity.entityId)}
                    className="font-medium text-sky-500 hover:underline dark:text-sky-400"
                  >
                    {entityLabel(activity.entityType)} #{activity.entityId}
                  </Link>
                </div>

                {activity.message && (
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                    &ldquo;{activity.message}&rdquo;
                  </p>
                )}

                <p className="mt-1 text-[10px] text-muted-foreground/60">
                  {formatDistanceToNow(new Date(activity.createdAt))}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
