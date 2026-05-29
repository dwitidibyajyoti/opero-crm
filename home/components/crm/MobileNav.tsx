"use client";

import Link from "next/link";
import {
  Handshake,
  KanbanSquare,
  LayoutDashboard,
  Menu,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { useState } from "react";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/clients", label: "Clients", icon: UserRound },
  { href: "/app/deals", label: "Deals", icon: KanbanSquare },
  { href: "/app/profile", label: "Profile", icon: Settings },
];

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setOpen(true)}>
        <Menu className="h-4 w-4" />
        <span className="sr-only">Open menu</span>
      </Button>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-[360px] max-w-[92vw] border-r border-white/10 bg-background shadow-glow">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-5 top-5 rounded-full border border-white/10 bg-white/[0.03] p-2 text-muted-foreground transition hover:border-white/20 hover:bg-white/[0.06] hover:text-foreground"
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>

            <div className="relative h-full p-6">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.14),transparent_55%)]" />

              <Link
                href="/app"
                onClick={() => setOpen(false)}
                className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20 hover:bg-white/[0.06]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/10">
                  <Handshake className="h-5 w-5 text-sky-200" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">Opero CRM</p>
                  <p className="truncate text-xs text-muted-foreground">Freelancer workspace</p>
                </div>
              </Link>

              <div className="mt-6 rounded-2xl border border-white/10 bg-black/10 p-2">
                <nav className="space-y-1">
                  {nav.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "group flex items-center gap-3 rounded-2xl px-3 py-3 text-sm transition",
                          isActive
                            ? "border border-sky-400/20 bg-sky-400/10 text-foreground"
                            : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground",
                        )}
                        aria-current={isActive ? "page" : undefined}
                      >
                        <div
                          className={cn(
                            "flex h-9 w-9 items-center justify-center rounded-2xl border border-white/10 bg-card transition",
                            isActive ? "border-sky-400/20 bg-sky-400/10 text-sky-200" : "group-hover:border-white/20",
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="font-medium">{item.label}</span>
                        {isActive ? <span className="ml-auto h-2 w-2 rounded-full bg-sky-300" /> : null}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">Signed in</p>
                <div className="mt-3 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/10">
                    <span className="text-xs font-semibold">AM</span>
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">Aarav Mehta</p>
                    <p className="truncate text-xs text-muted-foreground">aarav@opero.app</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 text-xs text-muted-foreground">
                Tip: Use the stage dropdown on mobile deals instead of drag-and-drop.
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
