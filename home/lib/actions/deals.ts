"use server";

import { revalidatePath } from "next/cache";

import {
  DealInput,
  createDeal,
  updateDeal,
  deleteDeal,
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
    return {};
  } catch (error: any) {
    return { error: error?.message || "Failed to delete deal" };
  }
}
