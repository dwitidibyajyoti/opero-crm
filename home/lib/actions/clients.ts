"use server";

import { revalidatePath } from "next/cache";

import {
  ClientInput,
  createClient,
  updateClient,
  getClients,
} from "@/lib/api/clients";

type ClientActionResult = {
  error?: string;
};

export async function saveClientAction(
  mode: "create" | "edit",
  input: ClientInput,
  clientId?: number,
): Promise<ClientActionResult> {
  try {
    if (mode === "create") {
      await createClient(input);
    } else {
      if (!clientId) {
        return { error: "Missing client id" };
      }
      await updateClient(clientId, input);
    }

    revalidatePath("/app/clients");
    return {};
  } catch (error: any) {
    return { error: error?.message || "Failed to save client" };
  }
}

export async function getClientsAction() {
  try {
    const clients = await getClients();
    return { clients };
  } catch (error: any) {
    return { error: error?.message || "Failed to fetch clients", clients: [] };
  }
}

export async function getPaginatedClientsAction(
  query?: string,
  limit: number = 10,
  skip: number = 0,
) {
  try {
    const clients = await getClients(query, limit, skip);
    return { clients };
  } catch (error: any) {
    return { error: error?.message || "Failed to fetch clients", clients: [] };
  }
}
