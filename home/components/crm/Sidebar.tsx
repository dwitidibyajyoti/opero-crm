"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  ChevronsLeft,
  ChevronsRight,
  Handshake,
  KanbanSquare,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { cn } from "@/lib/utils";
import Image from "next/image";

const nav = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/deals", label: "Deals", icon: KanbanSquare },
  { href: "/app/clients", label: "Clients", icon: Users },
  { href: "/app/archived", label: "Archived", icon: Archive },
  { href: "/app/profile", label: "Profile", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("clientlane_sidebar_collapsed");
      if (stored === "1") setCollapsed(true);
    } catch {}
  }, []);

  function toggleCollapsed() {
    setCollapsed((current) => {
      const next = !current;
      try {
        localStorage.setItem("clientlane_sidebar_collapsed", next ? "1" : "0");
      } catch {}
      return next;
    });
  }

  const activeHref = useMemo(() => {
    if (!pathname) return "/app";
    if (pathname === "/app") return "/app";
    if (pathname.startsWith("/app/clients")) return "/app/clients";
    if (pathname.startsWith("/app/deals")) return "/app/deals";
    if (pathname.startsWith("/app/archived")) return "/app/archived";
    if (pathname.startsWith("/app/profile")) return "/app/profile";
    return "/app";
  }, [pathname]);

  return (
    <aside
      className={cn(
        // Hidden below lg — MobileNav handles navigation on mobile
        // z-0 ensures this never competes with the mobile drawer overlay (z-[100])
        "hidden shrink-0 border-r border-border/60 bg-background/60 p-5 backdrop-blur-xl lg:block",
        "sticky top-0 z-0 h-screen",
        collapsed ? "w-[80px]" : "w-[260px]",
        "transition-[width] duration-200",
      )}
    >
      <div className="flex h-full flex-col">
        {/* ── Brand / Collapse header ─────────────────────────────────────── */}
        {collapsed ? (
          <div className="flex items-center justify-center rounded-2xl p-2">
            <button
              type="button"
              onClick={toggleCollapsed}
              className={cn(
                "inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-muted/30 text-muted-foreground transition",
                "hover:border-border/80 hover:bg-muted/60 hover:text-foreground",
              )}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl p-2">
            <Link
              href="/app"
              className="flex min-w-0 flex-1 items-center gap-2 transition"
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
                <p className="truncate text-sm font-semibold">ClientLane</p>
                <p className="truncate text-xs text-muted-foreground">
                    Freelancer workspace
                  </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={toggleCollapsed}
              className={cn(
                "ml-auto inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/30 text-muted-foreground transition",
                "hover:border-border/80 hover:bg-muted/60 hover:text-foreground",
              )}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* ── Navigation ─────────────────────────────────────────────────── */}
        <nav className="mt-5 space-y-0.5" aria-label="Sidebar navigation">
          {nav.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === activeHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  collapsed ? "justify-center" : "",
                  isActive
                    ? "bg-sky-400/10 text-foreground ring-1 ring-sky-400/20"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                )}
                aria-current={isActive ? "page" : undefined}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    isActive ? "text-sky-400" : "",
                  )}
                />
                {!collapsed && <span>{item.label}</span>}
                {collapsed && <span className="sr-only">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
