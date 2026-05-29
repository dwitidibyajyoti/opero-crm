"use client";

import Link from "next/link";
import { Building2, Mail, Phone, ReceiptText, Globe, Download, ChevronDown, FolderOpen } from "lucide-react";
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

export function ClientsList({
  clients,
  query = "",
}: {
  clients: Client[];
  query?: string;
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-md w-[28rem]">
          <ClientSearch initialQuery={query} />
        </div>

        <Button asChild className="w-full sm:w-auto">
          <Link href="/app/clients/new">Create client</Link>
        </Button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {clients.length === 0 ? (
          <Card className="bg-white/[0.03] lg:col-span-2">
            <CardContent className="p-6 text-sm text-muted-foreground">No clients found.</CardContent>
          </Card>
        ) : null}

        {clients.map((client) => (
          <Card
            key={client.id}
            className="bg-white/[0.03] transition hover:border-white/20 hover:bg-white/[0.05]"
          >
            <CardContent className="p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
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

                <div className="flex items-center gap-2 sm:justify-end">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/app/clients/${client.id}/edit`}>Edit</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href={`/app/deals/new?clientId=${client.id}`}>Create Deal</Link>
                  </Button>
                </div>
              </div>

              <div className="mt-5 grid gap-3 rounded-2xl border border-white/10 bg-black/20 p-4 text-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
    </div>
  );
}

function ClientNotesSection({ client }: { client: Client }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const activityListRef = useRef<any>(null);

  const handleComposerSubmit = async (data: { message: string; attachments: any[] }) => {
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
        alert(errorData.message || "Failed to post note. Please try again.");
        return;
      }

      activityListRef.current?.refresh();
    } catch (err: any) {
      console.error("Failed to post client activity:", err);
      alert(err.message || "Failed to post note. Please try again.");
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
