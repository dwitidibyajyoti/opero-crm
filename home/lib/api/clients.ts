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

export async function getClients(query?: string) {
  const trimmed = query?.trim();
  const path = trimmed
    ? `/client/search?q=${encodeURIComponent(trimmed)}`
    : "/client";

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
