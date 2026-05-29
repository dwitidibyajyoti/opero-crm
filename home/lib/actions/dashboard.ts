"use server";

import { serverApiFetch } from "@/lib/api/server";
import { DashboardData } from "@/lib/types/dashboard";

/**
 * Server Action — fetches all dashboard data.
 * Runs on the server, reads the httpOnly JWT cookie, calls the NestJS backend.
 */
export async function getDashboardAction(
  from: string | null,
  to: string | null,
): Promise<{ data?: DashboardData; error?: string }> {
  try {
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);

    const queryString = params.toString();
    const path = `/dashboard${queryString ? `?${queryString}` : ""}`;

    const data = await serverApiFetch<DashboardData>(path, { method: "GET" });
    return { data };
  } catch (error: any) {
    return { error: error?.message ?? "Failed to load dashboard data" };
  }
}
