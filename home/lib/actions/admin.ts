"use server";

import { cookies } from "next/headers";
import { adminApiFetch, ADMIN_TOKEN_COOKIE, adminCookieOptions } from "@/lib/api/admin";

// ── Types ──────────────────────────────────────
export interface SummaryStats {
  totalUsers: number;
  newToday: number;
  newThisWeek: number;
  newThisMonth: number;
  activeUsers: number;
  totalClients: number;
  totalDeals: number;
}

export interface GrowthPoint {
  month: string;
  count: number;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string | null;
  company: string | null;
  joinedAt: string;
  deletedAt: string | null;
  status: "active" | "deleted";
  clientCount: number;
  referralSource: string | null;
}

export interface ReferralStat {
  source: string;
  count: number;
}

// ── Helper: get current admin token from cookie ─
async function getAdminToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_TOKEN_COOKIE)?.value ?? null;
}

// ── Step 1: Request OTP ─────────────────────────
export async function requestOtpAction(
  email: string,
): Promise<{ error?: string; message?: string }> {
  try {
    const data = await adminApiFetch<{ message: string }>(
      "/admin/auth/request-otp",
      null,
      { method: "POST", body: JSON.stringify({ email }) },
    );
    return { message: data.message };
  } catch (error: any) {
    const msg = error?.message || "Failed to send OTP.";
    if (error?.status === 403) return { error: "Access denied. Unauthorized email." };
    return { error: msg };
  }
}

// ── Step 2: Verify OTP — set httpOnly cookie ────
export async function verifyOtpAction(
  email: string,
  otp: string,
): Promise<{ error?: string; success?: boolean }> {
  try {
    const data = await adminApiFetch<{ access_token: string }>(
      "/admin/auth/verify-otp",
      null,
      { method: "POST", body: JSON.stringify({ email, otp }) },
    );
    const cookieStore = await cookies();
    cookieStore.set(ADMIN_TOKEN_COOKIE, data.access_token, adminCookieOptions);
    return { success: true };
  } catch (error: any) {
    const msg = error?.message || "Invalid OTP.";
    if (error?.status === 401) return { error: msg };
    if (error?.status === 403) return { error: "Access denied." };
    return { error: msg };
  }
}

// ── Logout: clear cookie ────────────────────────
export async function adminLogoutAction() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_TOKEN_COOKIE);
}

// ── Stats: summary cards ────────────────────────
export async function getSummaryStatsAction(): Promise<{
  data?: SummaryStats;
  error?: string;
}> {
  try {
    const token = await getAdminToken();
    const data = await adminApiFetch<SummaryStats>(
      "/admin/stats/summary",
      token,
      { method: "GET" },
    );
    return { data };
  } catch (error: any) {
    return { error: error?.message ?? "Failed to load summary stats." };
  }
}

// ── Stats: monthly user growth ──────────────────
export async function getUserGrowthAction(): Promise<{
  data?: GrowthPoint[];
  error?: string;
}> {
  try {
    const token = await getAdminToken();
    const data = await adminApiFetch<GrowthPoint[]>(
      "/admin/stats/user-growth",
      token,
      { method: "GET" },
    );
    return { data };
  } catch (error: any) {
    return { error: error?.message ?? "Failed to load user growth data." };
  }
}

// ── Users: full list ────────────────────────────
export async function getAllUsersAction(): Promise<{
  data?: AdminUser[];
  error?: string;
}> {
  try {
    const token = await getAdminToken();
    const data = await adminApiFetch<AdminUser[]>(
      "/admin/users",
      token,
      { method: "GET" },
    );
    return { data };
  } catch (error: any) {
    return { error: error?.message ?? "Failed to load users." };
  }
}

// ── Stats: referral sources breakdown ────────────
export async function getReferralStatsAction(): Promise<{
  data?: ReferralStat[];
  error?: string;
}> {
  try {
    const token = await getAdminToken();
    const data = await adminApiFetch<ReferralStat[]>(
      "/admin/stats/referral-sources",
      token,
      { method: "GET" },
    );
    return { data };
  } catch (error: any) {
    return { error: error?.message ?? "Failed to load referral stats." };
  }
}
