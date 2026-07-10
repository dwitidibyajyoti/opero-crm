import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_TOKEN_COOKIE } from "@/lib/api/admin";
import {
  getSummaryStatsAction,
  getUserGrowthAction,
  getAllUsersAction,
  getReferralStatsAction,
} from "@/lib/actions/admin";
import AdminDashboardClient from "./client";

// Server Component — fetches data server-side, guards auth
export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_TOKEN_COOKIE)?.value;

  if (!token) {
    redirect("/admin/login");
  }

  const [summaryResult, growthResult, usersResult, referralResult] = await Promise.all([
    getSummaryStatsAction(),
    getUserGrowthAction(),
    getAllUsersAction(),
    getReferralStatsAction(),
  ]);

  return (
    <AdminDashboardClient
      stats={summaryResult.data ?? null}
      growth={growthResult.data ?? []}
      users={usersResult.data ?? []}
      referrals={referralResult.data ?? []}
      statsError={summaryResult.error}
      growthError={growthResult.error}
      usersError={usersResult.error}
      referralsError={referralResult.error}
    />
  );
}
