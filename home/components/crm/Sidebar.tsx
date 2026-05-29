"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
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

const nav = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/clients", label: "Clients", icon: Users },
  { href: "/app/deals", label: "Deals", icon: KanbanSquare },
  { href: "/app/profile", label: "Profile", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("opero_sidebar_collapsed");
      if (stored === "1") setCollapsed(true);
    } catch {}
  }, []);

  function toggleCollapsed() {
    setCollapsed((current) => {
      const next = !current;
      try {
        localStorage.setItem("opero_sidebar_collapsed", next ? "1" : "0");
      } catch {}
      return next;
    });
  }

  const activeHref = useMemo(() => {
    if (!pathname) return "/app";
    if (pathname === "/app") return "/app";
    if (pathname.startsWith("/app/clients")) return "/app/clients";
    if (pathname.startsWith("/app/deals")) return "/app/deals";
    if (pathname.startsWith("/app/profile")) return "/app/profile";
    return "/app";
  }, [pathname]);

  return (
    <aside
      className={cn(
        "hidden shrink-0 border-r border-white/5 bg-background/60 p-5 backdrop-blur-xl lg:block",
        "sticky top-0 h-screen",
        collapsed ? "w-[88px]" : "w-[280px]",
      )}
    >
      <div className="flex h-full flex-col">
        {collapsed ? (
          <div className="flex items-center justify-center rounded-2xl p-3">
            <button
              type="button"
              onClick={toggleCollapsed}
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-muted-foreground transition",
                "hover:border-white/20 hover:bg-white/[0.06] hover:text-foreground",
              )}
              aria-label="Expand sidebar"
              title="Expand sidebar"
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl p-3">
            <Link href="/app" className="flex items-center gap-3 transition">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/10">
                <Handshake className="h-5 w-5 text-sky-200" />
              </div>
              <div>
                <p className="text-sm font-semibold">Opero CRM</p>
                <p className="text-xs text-muted-foreground">Freelancer workspace</p>
              </div>
            </Link>

            <button
              type="button"
              onClick={toggleCollapsed}
              className={cn(
                "ml-auto inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-muted-foreground transition",
                "hover:border-white/20 hover:bg-white/[0.06] hover:text-foreground",
              )}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
          </div>
        )}

        <nav className="mt-6 space-y-1">
          {nav.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === activeHref;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm transition",
                  collapsed ? "justify-center" : "",
                  isActive
                    ? "border border-sky-400/20 bg-sky-400/10 text-foreground"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
                )}
                aria-current={isActive ? "page" : undefined}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-4 w-4" />
                {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
              </Link>
            );
          })}
        </nav>

        

       
      </div>
    </aside>
  );
}
