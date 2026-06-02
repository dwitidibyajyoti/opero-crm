import { serverApiFetch } from "@/lib/api/server";

export type StageCategory = "OPEN" | "WON" | "LOST";

export type DealStage = {
  id: number;
  name: string;
  category: StageCategory;
  position: number;
  createdAt: string;
  updatedAt: string;
  _count?: { deals: number };
};

export async function getDealStages(): Promise<DealStage[]> {
  return serverApiFetch<DealStage[]>("/deal-stage", { method: "GET" });
}

export async function createDealStage(name: string): Promise<DealStage> {
  return serverApiFetch<DealStage>("/deal-stage", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export async function updateDealStage(id: number, name: string): Promise<DealStage> {
  return serverApiFetch<DealStage>(`/deal-stage/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

export async function reorderDealStages(orderedIds: number[]): Promise<DealStage[]> {
  return serverApiFetch<DealStage[]>("/deal-stage/reorder", {
    method: "PATCH",
    body: JSON.stringify({ orderedIds }),
  });
}

export type DeletePreview = {
  stageId: number;
  stageName: string;
  dealCount: number;
  activeCount: number;
  archivedCount: number;
  nextStageId: number | null;
  nextStageName: string | null;
};

export async function previewDeleteDealStage(id: number): Promise<DeletePreview> {
  return serverApiFetch<DeletePreview>(`/deal-stage/${id}/preview-delete`, {
    method: "GET",
  });
}

export type DeleteResult = {
  deleted: number;
  dealsMigrated: number;
  migratedTo: number;
  migratedToName: string;
};

export async function deleteDealStage(id: number): Promise<DeleteResult> {
  return serverApiFetch<DeleteResult>(`/deal-stage/${id}`, {
    method: "DELETE",
  });
}
