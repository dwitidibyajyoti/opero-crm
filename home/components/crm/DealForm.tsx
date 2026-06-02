"use client";

import { useRouter } from "next/navigation";
import { Loader2, Trash2, Archive } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Client } from "@/lib/api/clients";
import { DealStage } from "@/lib/api/deal-stages";
import { saveDealAction, deleteDealAction, toggleArchiveDealAction } from "@/lib/actions/deals";

type DealFormValues = {
  title: string;
  value: string;
  clientId: string;
  stageId: string;
  startDate: string;
  dueDate: string;
  description: string;
  notes: string;
  archived?: boolean;
};

const initial: DealFormValues = {
  title: "",
  value: "",
  clientId: "",
  stageId: "",
  startDate: "",
  dueDate: "",
  description: "",
  notes: "",
};

export function DealForm({
  mode,
  dealId,
  clients,
  stages,
  initialValues,
}: {
  mode: "create" | "edit";
  dealId?: number;
  clients: Client[];
  stages: DealStage[];
  initialValues?: Partial<DealFormValues>;
}) {
  const router = useRouter();
  const [values, setValues] = useState<DealFormValues>({
    ...initial,
    clientId: clients[0]?.id ? String(clients[0].id) : "",
    stageId: stages[0]?.id ? String(stages[0].id) : "",
    ...initialValues,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isArchiving, setIsArchiving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isArchived = !!initialValues?.archived;

  const isDisabled = !values.title || !values.value || !values.clientId || !values.stageId;

  function updateField(field: keyof DealFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isDisabled || isSaving) return;

    setError(null);
    setIsSaving(true);
    try {
      const result = await saveDealAction(
        mode,
        {
          title: values.title,
          value: Number(values.value),
          clientId: Number(values.clientId),
          stageId: Number(values.stageId),
          startDate: values.startDate || null,
          dueDate: values.dueDate || null,
          description: values.description || null,
          notes: values.notes || null,
        },
        dealId,
      );

      if (result.error) {
        throw new Error(result.error);
      }

      router.push("/app/deals");
      router.refresh();
    } catch (e: any) {
      setError(e?.message || "Failed to save deal");
    } finally {
      setIsSaving(false);
    }
  }

  async function onDelete() {
    if (!dealId || isDeleting) return;

    if (!confirm("Are you sure you want to delete this deal?")) return;

    setError(null);
    setIsDeleting(true);
    try {
      const result = await deleteDealAction(dealId);
      if (result.error) {
        throw new Error(result.error);
      }

      router.push("/app/deals");
      router.refresh();
    } catch (e: any) {
      setError(e?.message || "Failed to delete deal");
    } finally {
      setIsDeleting(false);
    }
  }

  async function onToggleArchive() {
    if (!dealId || isArchiving) return;

    setError(null);
    setIsArchiving(true);
    try {
      const result = await toggleArchiveDealAction(dealId, !isArchived);
      if (result.error) {
        throw new Error(result.error);
      }

      router.push(isArchived ? "/app/deals" : "/app/archived");
      router.refresh();
    } catch (e: any) {
      setError(e?.message || "Failed to toggle archive status");
    } finally {
      setIsArchiving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {error ? (
        <Card className="bg-rose-500/10 border-rose-500/20">
          <CardContent className="p-4 text-sm text-rose-300 font-medium">{error}</CardContent>
        </Card>
      ) : null}

      <Card className="bg-white/[0.03]">
        <CardContent className="grid gap-5 p-6 sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="deal-title">Deal Title</Label>
              <Input
                id="deal-title"
                placeholder="e.g. Website redesign"
                value={values.title}
                onChange={(e) => updateField("title", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deal-value">Deal Value (INR)</Label>
              <Input
                id="deal-value"
                type="number"
                placeholder="e.g. 50000"
                value={values.value}
                onChange={(e) => updateField("value", e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="deal-client">Client</Label>
              <select
                id="deal-client"
                value={values.clientId}
                onChange={(e) => updateField("clientId", e.target.value)}
                className="flex h-11 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-foreground ring-offset-background outline-none transition file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-sky-400/40 focus-visible:ring-2 focus-visible:ring-sky-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="" disabled className="bg-neutral-900">
                  Select associated client
                </option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id} className="bg-neutral-900 text-foreground">
                    {client.name} {client.company ? `(${client.company})` : ""}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="deal-stage">Pipeline Stage</Label>
              <select
                id="deal-stage"
                value={values.stageId}
                onChange={(e) => updateField("stageId", e.target.value)}
                className="flex h-11 w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm text-foreground ring-offset-background outline-none transition file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:border-sky-400/40 focus-visible:ring-2 focus-visible:ring-sky-400/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id} className="bg-neutral-900 text-foreground">
                    {stage.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="deal-start-date">Start Date (optional)</Label>
              <Input
                id="deal-start-date"
                type="date"
                value={values.startDate}
                onChange={(e) => updateField("startDate", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deal-due-date">Expected Close / Due Date (optional)</Label>
              <Input
                id="deal-due-date"
                type="date"
                value={values.dueDate}
                onChange={(e) => updateField("dueDate", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="deal-description">Description (optional)</Label>
            <Textarea
              id="deal-description"
              placeholder="Outline what needs to be delivered or scope details..."
              value={values.description}
              onChange={(e) => updateField("description", e.target.value)}
            />
          </div>

        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full gap-3 sm:w-auto">
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={() => router.back()}
          >
            Cancel
          </Button>
          {mode === "edit" ? (
            <>
              <Button
                type="button"
                variant="destructive"
                className="w-full sm:w-auto"
                onClick={onDelete}
                disabled={isDeleting || isSaving || isArchiving}
              >
                {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                Delete
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto border-sky-500/20 bg-sky-500/5 hover:bg-sky-500/10 text-sky-400"
                onClick={onToggleArchive}
                disabled={isArchiving || isSaving || isDeleting}
              >
                {isArchiving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Archive className="mr-2 h-4 w-4" />}
                {isArchived ? "Restore Deal" : "Archive Deal"}
              </Button>
            </>
          ) : null}
        </div>

        <Button type="submit" className="w-full sm:w-auto" disabled={isDisabled || isSaving || isDeleting}>
          {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          {isSaving ? "Saving..." : mode === "create" ? "Create deal" : "Update deal"}
        </Button>
      </div>
    </form>
  );
}
