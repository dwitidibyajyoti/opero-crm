import { serverApiFetch } from "@/lib/api/server";

export type Client = {
  id: number;
  name: string;
  phone?: string | null;
  email?: string | null;
  company?: string | null;
  gstin?: string | null;
  notes?: string | null;
};

export type ClientInput = {
  name: string;
  company: string;
  phone: string;
  email: string;
  gstin?: string | null;
  notes?: string | null;
};

export async function getClients(query?: string, limit?: number, skip?: number) {
  const trimmed = query?.trim();
  const params = new URLSearchParams();
  if (trimmed) {
    params.set("q", trimmed);
  }
  if (limit !== undefined) {
    params.set("limit", String(limit));
  }
  if (skip !== undefined) {
    params.set("skip", String(skip));
  }

  const queryString = params.toString();
  const path = trimmed
    ? `/client/search?${queryString}`
    : `/client${queryString ? `?${queryString}` : ""}`;

  return serverApiFetch<Client[]>(path, { method: "GET" });
}

export async function getClient(id: number) {
  return serverApiFetch<Client>(`/client/${id}`, { method: "GET" });
}

export async function createClient(input: ClientInput) {
  return serverApiFetch<Client>("/client", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateClient(id: number, input: ClientInput) {
  return serverApiFetch<Client>(`/client/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}
