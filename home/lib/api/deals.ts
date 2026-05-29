import { serverApiFetch } from "@/lib/api/server";
import { Client } from "./clients";

export type Stage = "LEAD" | "CONTACTED" | "PROPOSAL_SENT" | "WON" | "LOST";

export type Deal = {
  id: number;
  title: string;
  description?: string | null;
  value: number;
  stage: Stage;
  startDate?: string | null;
  dueDate?: string | null;
  clientId: number;
  client?: Client;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DealInput = {
  clientId: number;
  title: string;
  description?: string | null;
  value: number;
  stage: Stage;
  startDate?: string | null;
  dueDate?: string | null;
  notes?: string | null;
};

export async function getDeals(query?: string) {
  const trimmed = query?.trim();
  const path = trimmed
    ? `/deal/search?q=${encodeURIComponent(trimmed)}`
    : "/deal";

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
