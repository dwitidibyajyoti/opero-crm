'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { adminLogoutAction, type SummaryStats, type GrowthPoint, type AdminUser, type ReferralStat } from '@/lib/actions/admin';

// ── Format month key (YYYY-MM → "Jan '25") ─────
function formatMonth(key: string) {
  const [year, month] = key.split('-');
  return new Date(Number(year), Number(month) - 1).toLocaleString('default', {
    month: 'short',
    year: '2-digit',
  });
}

// ── Stat Card ──────────────────────────────────
function StatCard({
  label,
  value,
  icon,
  accentBg,
  accentText,
  sub,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  accentBg: string;
  accentText: string;
  sub?: string;
}) {
  return (
    <div className="relative overflow-hidden bg-white/[0.03] border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all duration-300">
      <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10 ${accentBg} -translate-y-1/2 translate-x-1/2 pointer-events-none`} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-2">{label}</p>
          <p className="text-3xl font-bold text-white">{value.toLocaleString()}</p>
          {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
        </div>
        <div className={`${accentBg} bg-opacity-20 p-2.5 rounded-xl ${accentText}`}>{icon}</div>
      </div>
    </div>
  );
}

// ── Custom Chart Tooltip ───────────────────────
function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1e2535] border border-white/10 rounded-xl px-4 py-3 shadow-2xl">
      <p className="text-slate-400 text-xs mb-1">{label}</p>
      <p className="text-white font-bold text-lg">{payload[0].value} users</p>
    </div>
  );
}

// ── Status Badge ───────────────────────────────
function StatusBadge({ status }: { status: string }) {
  return status === 'active' ? (
    <span className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-medium rounded-full px-2.5 py-1">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-medium rounded-full px-2.5 py-1">
      <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
      Deleted
    </span>
  );
}

// ── Main Client Component ──────────────────────
interface Props {
  stats: SummaryStats | null;
  growth: GrowthPoint[];
  users: AdminUser[];
  referrals: ReferralStat[];
  statsError?: string;
  growthError?: string;
  usersError?: string;
  referralsError?: string;
}

export default function AdminDashboardClient({ stats, growth, users, referrals, statsError, usersError, referralsError }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'deleted'>('all');
  const [loggingOut, setLoggingOut] = useState(false);

  // Format growth data for recharts
  const chartData = growth.map((g) => ({
    ...g,
    month: formatMonth(g.month),
  }));

  // Filter users client-side (data already fetched server-side)
  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.company || '').toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === 'all' || u.status === filterStatus;
    return matchSearch && matchStatus;
  });

  async function handleLogout() {
    setLoggingOut(true);
    await adminLogoutAction();
    router.push('/admin/login');
  }

  return (
    <div className="min-h-screen bg-[#070b14] text-white">
      {/* Ambient background */}
      <div className="fixed top-0 left-1/3 w-[500px] h-[300px] bg-violet-700/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-[400px] h-[250px] bg-indigo-700/10 blur-[100px] rounded-full pointer-events-none" />

      {/* Topbar */}
      <header className="sticky top-0 z-50 bg-[#070b14]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none">Admin Panel</p>
              <p className="text-slate-500 text-xs">ClientLane</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-white/[0.03] border border-white/[0.08] rounded-full px-3 py-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-400 text-xs">dwitidibyajyoti@gmail.com</span>
            </div>
            <button
              id="admin-logout-btn"
              onClick={handleLogout}
              disabled={loggingOut}
              className="text-slate-400 hover:text-white text-sm flex items-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              {loggingOut ? 'Logging out...' : 'Logout'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 relative z-10">
        {/* Page title */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
          <p className="text-slate-400 text-sm mt-1">Platform-wide user and activity stats.</p>
        </div>

        {(statsError || usersError) && (
          <div className="bg-red-500/10 border border-red-500/25 rounded-xl px-4 py-3 text-red-400 text-sm mb-8">
            {statsError || usersError}
          </div>
        )}

        {/* ── Stat Cards ─────────────────────────── */}
        <section className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
          <StatCard
            label="Total Users"
            value={stats?.totalUsers ?? 0}
            accentBg="bg-violet-500"
            accentText="text-violet-400"
            sub="All registered accounts"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            }
          />
          <StatCard
            label="Joined Today"
            value={stats?.newToday ?? 0}
            accentBg="bg-emerald-500"
            accentText="text-emerald-400"
            sub="New signups today"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
            }
          />
          <StatCard
            label="This Week"
            value={stats?.newThisWeek ?? 0}
            accentBg="bg-sky-500"
            accentText="text-sky-400"
            sub="New signups this week"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            }
          />
          <StatCard
            label="This Month"
            value={stats?.newThisMonth ?? 0}
            accentBg="bg-orange-500"
            accentText="text-orange-400"
            sub="New signups this month"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            }
          />
          <StatCard
            label="Total Clients"
            value={stats?.totalClients ?? 0}
            accentBg="bg-pink-500"
            accentText="text-pink-400"
            sub="Across all users"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            }
          />
          <StatCard
            label="Total Deals"
            value={stats?.totalDeals ?? 0}
            accentBg="bg-amber-500"
            accentText="text-amber-400"
            sub="Across all pipelines"
            icon={
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            }
          />
        </section>

        {/* ── Growth and Referral Section ─────────── */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* User Growth Chart */}
          <div className="lg:col-span-2 bg-white/[0.03] border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-white font-semibold text-base">User Growth</h2>
                <p className="text-slate-500 text-xs mt-0.5">Monthly new signups over the last 12 months</p>
              </div>
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-violet-500" />
                <span className="text-slate-400 text-xs">New Users</span>
              </div>
            </div>
            {chartData.length === 0 ? (
              <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
                No growth data available yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="count"
                    stroke="#7c3aed"
                    strokeWidth={2.5}
                    fill="url(#colorUsers)"
                    dot={{ fill: '#7c3aed', r: 4, strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: '#a78bfa', strokeWidth: 0 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Referral Sources */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-white font-semibold text-base">Referral Sources</h2>
              <p className="text-slate-500 text-xs mt-0.5">Where users discover ClientLane</p>
            </div>
            
            <div className="space-y-4 my-auto pt-4">
              {referralsError && (
                <div className="text-red-400 text-xs">{referralsError}</div>
              )}
              {referrals.length === 0 ? (
                <div className="text-slate-500 text-sm italic text-center py-6">No referral data yet.</div>
              ) : (
                referrals.map((ref) => {
                  const maxCount = Math.max(...referrals.map(r => r.count), 1);
                  const percent = Math.round((ref.count / maxCount) * 100);
                  
                  let barColor = "bg-violet-500";
                  if (ref.source === "YouTube") barColor = "bg-red-500";
                  else if (ref.source === "Twitter/X") barColor = "bg-sky-400";
                  else if (ref.source === "Google") barColor = "bg-emerald-500";
                  else if (ref.source === "Friend") barColor = "bg-indigo-500";
                  
                  return (
                    <div key={ref.source} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-300 font-medium">{ref.source}</span>
                        <span className="text-white font-bold">{ref.count}</span>
                      </div>
                      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className={`h-full ${barColor} rounded-full transition-all duration-500`} style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>

        {/* ── Users Table ────────────────────────── */}
        <section className="bg-white/[0.03] border border-white/10 rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-white font-semibold text-base">All Users</h2>
              <p className="text-slate-500 text-xs mt-0.5">
                {filteredUsers.length} of {users.length} users
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="user-search"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email..."
                className="bg-white/[0.05] border border-white/10 rounded-xl px-3 py-2 text-white placeholder-slate-500 text-sm outline-none focus:border-violet-500/50 transition-all w-52"
              />
              <select
                id="user-filter"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'deleted')}
                className="bg-white/[0.05] border border-white/10 rounded-xl px-3 py-2 text-slate-300 text-sm outline-none focus:border-violet-500/50 transition-all"
              >
                <option value="all">All</option>
                <option value="active">Active</option>
                <option value="deleted">Deleted</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-6 py-3 text-slate-500 text-xs font-medium uppercase tracking-wider">User</th>
                  <th className="text-left px-6 py-3 text-slate-500 text-xs font-medium uppercase tracking-wider">Company</th>
                  <th className="text-left px-6 py-3 text-slate-500 text-xs font-medium uppercase tracking-wider">Clients</th>
                  <th className="text-left px-6 py-3 text-slate-500 text-xs font-medium uppercase tracking-wider">Joined</th>
                  <th className="text-left px-6 py-3 text-slate-500 text-xs font-medium uppercase tracking-wider">Referred By</th>
                  <th className="text-left px-6 py-3 text-slate-500 text-xs font-medium uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500 text-sm">
                      No users found matching your filters.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600/60 to-indigo-600/60 flex items-center justify-center text-white text-xs font-bold shrink-0">
                            {(user.name || user.email)[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="text-white font-medium leading-none mb-0.5">
                              {user.name || <span className="text-slate-500 italic">No name</span>}
                            </p>
                            <p className="text-slate-400 text-xs">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-300">
                        {user.company || <span className="text-slate-600">—</span>}
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs rounded-lg px-2.5 py-1 font-medium">
                          {user.clientCount}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-xs">
                        <div>
                          {new Date(user.joinedAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </div>
                        <div className="text-slate-600">
                          {new Date(user.joinedAt).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-medium">
                        {user.referralSource ? (
                          <span className="inline-flex items-center bg-white/5 border border-white/10 text-slate-300 rounded-lg px-2.5 py-1">
                            {user.referralSource}
                          </span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={user.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
