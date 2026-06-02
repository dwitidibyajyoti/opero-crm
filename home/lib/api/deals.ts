import { serverApiFetch } from "@/lib/api/server";
import { Client } from "./clients";
import { DealStage } from "./deal-stages";

export type Deal = {
  id: number;
  title: string;
  description?: string | null;
  value: number;
  stageId: number;
  stage: DealStage;
  startDate?: string | null;
  dueDate?: string | null;
  clientId: number;
  client?: Client;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
  archivedAt?: string | null;
  position: number;
};

export type DealInput = {
  clientId: number;
  title: string;
  description?: string | null;
  value: number;
  stageId: number;
  startDate?: string | null;
  dueDate?: string | null;
  notes?: string | null;
  archived?: boolean;
};

// ── Reorder Payload Types ─────────────────────────────────────────────────────

export type ReorderSameStagePayload = {
  stageId: number;
  dealIds: number[];
};

export type ReorderCrossStagePayload = {
  sourceStageId: number;
  sourceDealIds: number[];
  destinationStageId: number;
  destinationDealIds: number[];
};

export type ReorderPayload = ReorderSameStagePayload | ReorderCrossStagePayload;

export type ReorderSameStageResult = {
  updated: Deal[];
};

export type ReorderCrossStageResult = {
  updatedSource: Deal[];
  updatedDestination: Deal[];
};

// ── API Functions ─────────────────────────────────────────────────────────────

export async function getDeals(query?: string, archived = false, limit?: number, skip?: number) {
  const trimmed = query?.trim();
  const params = new URLSearchParams();
  if (trimmed) {
    params.set("q", trimmed);
  }
  if (archived) {
    params.set("archived", "true");
  }
  if (limit !== undefined) {
    params.set("limit", String(limit));
  }
  if (skip !== undefined) {
    params.set("skip", String(skip));
  }

  const queryString = params.toString();
  const path = trimmed
    ? `/deal/search?${queryString}`
    : `/deal${queryString ? `?${queryString}` : ""}`;

  return serverApiFetch<Deal[]>(path, { method: "GET" });
}

export async function getDeal(id: number) {
  return serverApiFetch<Deal>(`/deal/${id}`, { method: "GET" });
}

export async function createDeal(input: DealInput) {
  return serverApiFetch<Deal>("/deal", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateDeal(id: number, input: Partial<DealInput>) {
  return serverApiFetch<Deal>(`/deal/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export async function deleteDeal(id: number) {
  return serverApiFetch<void>(`/deal/${id}`, {
    method: "DELETE",
  });
}

export async function reorderDeals(
  payload: ReorderPayload,
): Promise<ReorderSameStageResult | ReorderCrossStageResult> {
  return serverApiFetch<ReorderSameStageResult | ReorderCrossStageResult>("/deal/reorder", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}
