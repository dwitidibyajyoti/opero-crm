"use client";

import { formatDistanceToNow } from "@/lib/utils";
import { RecentActivity } from "@/lib/types/dashboard";
import { MessageSquare, Users, KanbanSquare } from "lucide-react";
import Link from "next/link";

function EntityIcon({ type }: { type: string }) {
  if (type === "client") return <Users className="h-3.5 w-3.5" />;
  if (type === "deal") return <KanbanSquare className="h-3.5 w-3.5" />;
  return <MessageSquare className="h-3.5 w-3.5" />;
}

function entityHref(type: string, id: string): string {
  if (type === "client") return `/app/clients/${id}`;
  if (type === "deal") return `/app/deals`;
  return "#";
}

function entityLabel(type: string): string {
  if (type === "client") return "Client";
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
      <div className="mt-0.5 h-7 w-7 shrink-0 rounded-full bg-white/10" />
      <div className="flex-1 space-y-1.5">
        <div className="h-3 w-3/4 rounded bg-white/10" />
        <div className="h-2.5 w-1/3 rounded bg-white/10" />
      </div>
    </div>
  );
}

export function RecentActivities({ activities, loading }: RecentActivitiesProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-card/80 p-6 shadow-glow backdrop-blur">
      <div className="mb-4">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Feed
        </p>
        <h3 className="mt-1 text-base font-semibold">Recent Activities</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">Last 10 comments &amp; notes</p>
      </div>

      <div className="divide-y divide-white/5">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
        ) : activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            No recent activities
          </p>
        ) : (
          activities.map((activity) => (
            <div key={activity.id} className="flex items-start gap-3 py-3">
              {/* Icon bubble */}
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-muted-foreground ring-1 ring-white/10">
                <EntityIcon type={activity.entityType} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs leading-5">
                  <span className="font-medium text-foreground">
                    {activity.creator?.name ?? activity.creator?.email ?? "Someone"}
                  </span>{" "}
                  <span className="text-muted-foreground">commented on</span>{" "}
                  <Link
                    href={entityHref(activity.entityType, activity.entityId)}
                    className="font-medium text-sky-400 hover:underline"
                  >
                    {entityLabel(activity.entityType)} #{activity.entityId}
                  </Link>
                </p>
                {activity.message && (
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    "{activity.message}"
                  </p>
                )}
                <p className="mt-1 text-[10px] text-muted-foreground/70">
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
