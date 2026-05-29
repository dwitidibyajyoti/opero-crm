// ─────────────────────────────────────────────────────────────────────────────
// Types for the CRM Dashboard API response
// ─────────────────────────────────────────────────────────────────────────────

export type Stage = 'LEAD' | 'CONTACTED' | 'PROPOSAL_SENT' | 'WON' | 'LOST';

export interface DashboardSummary {
  totalClients: number;
  activeDeals: number;
  wonDeals: number;
  lostDeals: number;
  totalRevenue: number;
  avgDealSize: number;
  conversionRate: number;
}

export interface MonthlyDealGrowthPoint {
  month: string; // "YYYY-MM"
  count: number;
}

export interface RevenueGrowthPoint {
  month: string; // "YYYY-MM"
  revenue: number;
}

export interface StageDistributionItem {
  stage: Stage;
  count: number;
}

export interface RecentActivity {
  id: string;
  entityType: string;
  entityId: string;
  message: string | null;
  createdBy: string;
  createdAt: string;
  creator: {
    id: number;
    name: string | null;
    email: string;
  } | null;
}

export interface RecentClient {
  id: number;
  name: string;
  company: string | null;
  email: string | null;
  createdAt: string;
}

export interface RecentDeal {
  id: number;
  title: string;
  clientName: string;
  value: number;
  stage: Stage;
  updatedAt: string;
}

export interface TopDeal {
  id: number;
  title: string;
  clientName: string;
  value: number;
  stage: Stage;
}

export interface DashboardData {
  summary: DashboardSummary;
  monthlyDealGrowth: MonthlyDealGrowthPoint[];
  revenueGrowth: RevenueGrowthPoint[];
  stageDistribution: StageDistributionItem[];
  recentActivities: RecentActivity[];
  recentClients: RecentClient[];
  recentDeals: RecentDeal[];
  topDeals: TopDeal[];
}

// Filter preset types
export type FilterPreset = 'today' | 'month' | 'year' | 'all' | 'custom';

export interface DateFilter {
  preset: FilterPreset;
  from: string | null;
  to: string | null;
}
