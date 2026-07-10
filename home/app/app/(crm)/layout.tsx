import { redirect } from "next/navigation";

import { Sidebar } from "@/components/crm/Sidebar";
import { MobileNav } from "@/components/crm/MobileNav";
import { ThemeToggleCompact } from "@/components/crm/ThemeToggle";
import { CurrencyProvider } from "@/components/crm/CurrencyProvider";
import { getServerAccessToken } from "@/lib/api/server";
import { getMe } from "@/lib/api/user";

export default async function CrmLayout({ children }: { children: React.ReactNode }) {
  const token = await getServerAccessToken();

  if (!token) {
    redirect("/login");
  }

  let user;
  try {
    user = await getMe();
  } catch (error) {
    console.error("CrmLayout authentication check failed:", error);
    redirect("/login");
  }

  if (user && !user.onboardingCompleted) {
    redirect("/onboarding");
  }

  return (
    <CurrencyProvider>
      <div className="min-h-screen bg-background text-foreground">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.12),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(59,130,246,0.10),transparent_22%)]" />
        <div className="flex min-h-screen">
          {/* Desktop sidebar — hidden on mobile */}
          <Sidebar />

          {/* Main content column */}
          <div className="flex min-w-0 flex-1 flex-col">

            {/* ── Mobile-only sticky top bar ───────────────────────────────── */}
            {/*    Hamburger | Brand | spacer | ThemeToggle (icon only)        */}
            {/*    Total items never exceed screen width even at 320px          */}
            <div className="sticky top-0 z-40 lg:hidden">
              <div className="flex h-12 items-center gap-2 border-b border-border bg-background/90 px-3 backdrop-blur-xl">
                {/* Hamburger — fixed 36px */}
                <MobileNav />

                {/* Brand name — truncates if needed, takes remaining space */}
                <span className="min-w-0 flex-1 truncate text-sm font-semibold tracking-tight">
                  ClientLane
                </span>

                {/* Compact theme icon — fixed 32px, never overflows */}
                <ThemeToggleCompact />
              </div>
            </div>

            {children}
          </div>
        </div>
      </div>
    </CurrencyProvider>
  );
}

