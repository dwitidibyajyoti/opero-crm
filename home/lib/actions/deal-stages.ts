"use server";

import { revalidatePath } from "next/cache";
import {
  createDealStage,
  updateDealStage,
  reorderDealStages,
  deleteDealStage,
  previewDeleteDealStage,
  getDealStages,
} from "@/lib/api/deal-stages";

type ActionResult<T = undefined> = { error?: string; data?: T };

export async function getDealStagesAction(): Promise<ActionResult<Awaited<ReturnType<typeof getDealStages>>>> {
  try {
    const data = await getDealStages();
    return { data };
  } catch (err: any) {
    return { error: err?.message || "Failed to load pipeline stages" };
  }
}

export async function createDealStageAction(name: string): Promise<ActionResult> {
  try {
    await createDealStage(name);
    revalidatePath("/app/deals");
    revalidatePath("/app/profile");
    return {};
  } catch (err: any) {
    return { error: err?.message || "Failed to create stage" };
  }
}

export async function updateDealStageAction(id: number, name: string): Promise<ActionResult> {
  try {
    await updateDealStage(id, name);
    revalidatePath("/app/deals");
    revalidatePath("/app/profile");
    return {};
  } catch (err: any) {
    return { error: err?.message || "Failed to update stage" };
  }
}

export async function reorderDealStagesAction(orderedIds: number[]): Promise<ActionResult> {
  try {
    await reorderDealStages(orderedIds);
    revalidatePath("/app/deals");
    revalidatePath("/app/profile");
    return {};
  } catch (err: any) {
    return { error: err?.message || "Failed to reorder stages" };
  }
}

export async function previewDeleteDealStageAction(id: number): Promise<ActionResult<Awaited<ReturnType<typeof previewDeleteDealStage>>>> {
  try {
    const data = await previewDeleteDealStage(id);
    return { data };
  } catch (err: any) {
    return { error: err?.message || "Failed to preview stage deletion" };
  }
}

export async function deleteDealStageAction(id: number): Promise<ActionResult> {
  try {
    await deleteDealStage(id);
    revalidatePath("/app/deals");
    revalidatePath("/app/profile");
    return {};
  } catch (err: any) {
    return { error: err?.message || "Failed to delete stage" };
  }
}
