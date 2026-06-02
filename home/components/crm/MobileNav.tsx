"use client";

import Link from "next/link";
import {
  Archive,
  Handshake,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getProfileAction } from "@/lib/actions/profile";
import { logoutAction } from "@/lib/actions/auth";
import Image from "next/image";

const nav = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/app/deals", label: "Deals", icon: KanbanSquare, exact: false },
  { href: "/app/clients", label: "Clients", icon: UserRound, exact: false },
  { href: "/app/archived", label: "Archived", icon: Archive, exact: false },
  { href: "/app/profile", label: "Profile", icon: Settings, exact: false },
];

export function MobileNav() {
  // `mounted` = DOM is rendered, `visible` = CSS transition target (slide-in)
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [profile, setProfile] = useState<{
    name?: string | null;
    email?: string;
  } | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Load real user profile once
  useEffect(() => {
    getProfileAction().then((res) => {
      if (res.profile) setProfile(res.profile);
    });
  }, []);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (mounted) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mounted]);

  const openDrawer = () => {
    setMounted(true);
    // Allow one frame for DOM to paint off-screen, then slide in
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setVisible(true));
    });
  };

  const closeDrawer = () => {
    setVisible(false);
    // Unmount after transition completes (300ms)
    setTimeout(() => setMounted(false), 300);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logoutAction();
      closeDrawer();
      router.push("/login");
      router.refresh();
    } finally {
      setIsLoggingOut(false);
    }
  };

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(href + "/");
  };

  // Avatar initials from name or email
  const avatarText = profile?.name
    ? profile.name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : (profile?.email?.charAt(0).toUpperCase() ?? "?");

  return (
    <>
      {/* Hamburger Trigger */}
      <Button
        variant="outline"
        size="sm"
        className="lg:hidden"
        onClick={openDrawer}
        aria-label="Open navigation menu"
      >
        <Menu className="h-4 w-4" />
      </Button>

      {/* Drawer — only rendered when mounted */}
      {mounted && (
        <div
          className="fixed inset-0 z-[100] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          {/* Backdrop */}
          <div
            className={cn(
              "absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300",
              visible ? "opacity-100" : "opacity-0",
            )}
            onClick={closeDrawer}
          />

          {/* Slide-in Panel */}
          <div
            className={cn(
              "absolute left-0 top-0 flex h-full w-[300px] max-w-[85vw] flex-col",
              "border-r border-border bg-background shadow-2xl",
              "transition-transform duration-300 ease-in-out",
              visible ? "translate-x-0" : "-translate-x-full",
            )}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={closeDrawer}
              className="absolute right-4 top-4 z-10 rounded-full border border-border bg-muted/40 p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Scrollable Content */}
            <div className="flex flex-1 flex-col  p-5 pt-6 bg-background backdrop-blur-sm rounded-lg rounded-br-lg">
              {/* Top glow accent */}
              <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.10),transparent_60%)]" />

              {/* Brand Link */}
              <Link
                href="/app"
                onClick={closeDrawer}
                className="relative flex items-center gap-2 rounded-2xl border border-border bg-muted/30 p-4 transition hover:bg-muted/60 mt-8"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ">
                  <Image
                    src="/logov1.svg"
                    alt="ClientLane logo"
                    width={40}
                    height={35}
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-base font-semibold">ClientLane</p>
                  <p className="truncate text-xs text-muted-foreground">
                    Freelancer workspace
                  </p>
                </div>
              </Link>

              {/* Nav Links */}
              <nav className="mt-5 space-y-1" aria-label="Primary navigation">
                {nav.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href, item.exact);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeDrawer}
                      className={cn(
                        "group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium transition",
                        active
                          ? "border border-sky-400/20 bg-sky-400/10 text-foreground"
                          : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      <div
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition",
                          active
                            ? "border-sky-400/25 bg-sky-400/10 text-sky-400"
                            : "border-border bg-muted/30 group-hover:border-border group-hover:bg-muted/60",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="flex-1">{item.label}</span>
                      {active && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-sky-400" />
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Push user card to bottom */}
              <div className="flex-1" />

              {/* User Info + Logout */}
              <div className="mt-6 rounded-2xl border border-border bg-muted/20 p-4">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/60">
                  Signed in as
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-500/15 ring-1 ring-sky-400/20">
                    <span className="text-xs font-bold text-sky-400">
                      {avatarText}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {profile?.name ??
                        (profile ? profile.email : "Loading...")}
                    </p>
                    {profile?.name && (
                      <p className="truncate text-xs text-muted-foreground">
                        {profile.email}
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="mt-4 flex w-full items-center gap-2.5 rounded-xl border border-border bg-muted/20 px-3 py-2.5 text-xs font-medium text-muted-foreground transition hover:border-rose-500/30 hover:bg-rose-500/5 hover:text-rose-500 disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" />
                  {isLoggingOut ? "Logging out…" : "Log out"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
