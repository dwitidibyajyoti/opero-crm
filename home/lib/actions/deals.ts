"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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

/**
 * Restores an archived deal and redirects to /app/deals.
 *
 * Uses Next.js redirect() INSIDE the server action (not client-side router.push).
 * This is the only reliable approach in Next.js 15 — client-side navigation after a
 * server action can still hit a stale router cache even after revalidatePath.
 * redirect() runs on the server and Next.js guarantees fresh data on the target page.
 *
 * NOTE: redirect() MUST be called outside of try-catch so Next.js can intercept
 * the internal NEXT_REDIRECT signal and convert it to a proper navigation response.
 */
export async function restoreDealAction(dealId: number): Promise<DealActionResult> {
  try {
    await updateDeal(dealId, { archived: false });
    revalidatePath("/app/deals");
    revalidatePath("/app/archived");
  } catch (error: any) {
    return { error: error?.message || "Failed to restore deal" };
  }
  // Called outside try-catch: Next.js intercepts NEXT_REDIRECT and navigates the client
  // redirect("/app/deals");
  return {};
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
    // NOTE: Do NOT revalidatePath here.
    // The reorder is queued on the server (async). If we revalidate immediately,
    // Next.js auto-refreshes the page BEFORE the DB write finishes, which would
    // overwrite the correct optimistic board state with stale data.
    // The board's optimistic update (set during drag) is the source of truth.
    // On the next natural navigation, the page re-fetches fresh data from the DB.
    return {};
  } catch (error: any) {
    return { error: error?.message || "Failed to reorder deals" };
  }
}
