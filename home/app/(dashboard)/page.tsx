"use client";

import { Activity, CreditCard, DollarSign, Users } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Here is a quick summary of your business performance.
        </p>
      </div>

      {/* Metrics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-sm font-medium tracking-tight text-slate-500 dark:text-slate-400">Total Revenue</h3>
            <DollarSign className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </div>
          <div>
            <div className="text-2xl font-bold">$45,231.89</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">+20.1% from last month</p>
          </div>
        </div>
        
        <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-sm font-medium tracking-tight text-slate-500 dark:text-slate-400">Total Clients</h3>
            <Users className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </div>
          <div>
            <div className="text-2xl font-bold">+2350</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">+180.1% from last month</p>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-sm font-medium tracking-tight text-slate-500 dark:text-slate-400">Active Deals</h3>
            <CreditCard className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </div>
          <div>
            <div className="text-2xl font-bold">+12,234</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">+19% from last month</p>
          </div>
        </div>

        <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-row items-center justify-between pb-2">
            <h3 className="text-sm font-medium tracking-tight text-slate-500 dark:text-slate-400">Active Now</h3>
            <Activity className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          </div>
          <div>
            <div className="text-2xl font-bold">+573</div>
            <p className="text-xs text-slate-500 dark:text-slate-400">+201 since last hour</p>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 rounded-xl border bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="p-6 pb-2">
            <h3 className="font-semibold leading-none tracking-tight">Overview</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">Revenue generated this year.</p>
          </div>
          <div className="p-6 pt-0 min-h-[300px] flex items-center justify-center text-slate-400">
            {/* Placeholder for a chart component */}
            [Chart Integration Placeholder]
          </div>
        </div>
        
        <div className="col-span-3 rounded-xl border bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="p-6 pb-2">
            <h3 className="font-semibold leading-none tracking-tight">Recent Sales</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">You made 265 sales this month.</p>
          </div>
          <div className="p-6 pt-0 space-y-8 mt-4">
            {/* Mock Sales List */}
            {[
              { name: "Olivia Martin", email: "olivia.martin@email.com", amount: "+$1,999.00" },
              { name: "Jackson Lee", email: "jackson.lee@email.com", amount: "+$39.00" },
              { name: "Isabella Nguyen", email: "isabella.nguyen@email.com", amount: "+$299.00" },
              { name: "William Kim", email: "will@email.com", amount: "+$99.00" },
              { name: "Sofia Davis", email: "sofia.davis@email.com", amount: "+$39.00" }
            ].map((sale, i) => (
              <div key={i} className="flex items-center">
                <div className="space-y-1">
                  <p className="text-sm font-medium leading-none">{sale.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{sale.email}</p>
                </div>
                <div className="ml-auto font-medium">{sale.amount}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
