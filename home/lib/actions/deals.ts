"use server";

import { revalidatePath } from "next/cache";

import {
  DealInput,
  ReorderPayload,
  createDeal,
  updateDeal,
  deleteDeal,
  getDeals,
  reorderDeals,
} from "@/lib/api/deals";

type DealActionResult = {
  error?: string;
};

export async function saveDealAction(
  mode: "create" | "edit",
  input: Partial<DealInput> & { title: string; value: number; clientId: number },
  dealId?: number,
): Promise<DealActionResult> {
  try {
    if (mode === "create") {
      await createDeal(input as DealInput);
    } else {
      if (!dealId) {
        return { error: "Missing deal id" };
      }
      await updateDeal(dealId, input);
    }

    revalidatePath("/app/deals");
    return {};
  } catch (error: any) {
    return { error: error?.message || "Failed to save deal" };
  }
}


export async function deleteDealAction(dealId: number): Promise<DealActionResult> {
  try {
    await deleteDeal(dealId);
    revalidatePath("/app/deals");
    revalidatePath("/app/archived");
    return {};
  } catch (error: any) {
    return { error: error?.message || "Failed to delete deal" };
  }
}

export async function toggleArchiveDealAction(
  dealId: number,
  archived: boolean,
): Promise<DealActionResult> {
  try {
    await updateDeal(dealId, { archived });
    revalidatePath("/app/deals");
    revalidatePath("/app/archived");
    return {};
  } catch (error: any) {
    return { error: error?.message || `Failed to ${archived ? "archive" : "unarchive"} deal` };
  }
}

export async function getPaginatedDealsAction(
  query?: string,
  archived = false,
  limit: number = 10,
  skip: number = 0,
) {
  try {
    const deals = await getDeals(query, archived, limit, skip);
    return { deals };
  } catch (error: any) {
    return { error: error?.message || "Failed to fetch deals", deals: [] };
  }
}

export async function reorderDealsAction(
  payload: ReorderPayload,
): Promise<DealActionResult> {
  try {
    await reorderDeals(payload);
    revalidatePath("/app/deals");
    return {};
  } catch (error: any) {
    return { error: error?.message || "Failed to reorder deals" };
  }
}
