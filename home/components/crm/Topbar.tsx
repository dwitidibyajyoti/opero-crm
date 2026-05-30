import Link from "next/link";
import { Plus, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/crm/ThemeToggle";
import { LogoutButton } from "@/components/crm/LogoutButton";

type TopbarProps = {
  title: string;
  subtitle?: string;
  primaryHref?: string;
  primaryLabel?: string;
};

// Desktop-only sticky page header (hidden on mobile — layout.tsx provides mobile header)
export function Topbar({ title, subtitle, primaryHref, primaryLabel }: TopbarProps) {
  return (
    <header className="hidden sticky top-0 z-30 border-b border-border bg-background/70 px-6 py-4 backdrop-blur-xl lg:block lg:px-8">
      <div className="mx-auto flex max-w-7xl items-start justify-between gap-6">
        {/* Page title */}
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">CRM</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle ? (
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-3">
          <ThemeToggle />
          <Button asChild variant="outline" size="sm">
            <Link href="/app/profile">
              <UserRound className="mr-2 h-4 w-4" />
              Profile
            </Link>
          </Button>
          <LogoutButton />
          {primaryHref && primaryLabel ? (
            <Button asChild size="sm">
              <Link href={primaryHref}>
                <Plus className="mr-2 h-4 w-4" />
                {primaryLabel}
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
