import Link from "next/link";
import { Plus, UserRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MobileNav } from "@/components/crm/MobileNav";
import { LogoutButton } from "@/components/crm/LogoutButton";

type TopbarProps = {
  title: string;
  subtitle?: string;
  primaryHref?: string;
  primaryLabel?: string;
};

export function Topbar({ title, subtitle, primaryHref, primaryLabel }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/5 bg-background/70 px-6 py-4 backdrop-blur-xl lg:px-8">
      <div className="mx-auto flex max-w-7xl items-start justify-between gap-6">
        <div className="flex items-start gap-3">
          <MobileNav />
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground">CRM</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
            {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button asChild variant="outline" className="hidden sm:inline-flex">
            <Link href="/app/profile">
              <UserRound className="mr-2 h-4 w-4" />
              Profile
            </Link>
          </Button>
          <div className="hidden sm:block">
            <LogoutButton />
          </div>
          {primaryHref && primaryLabel ? (
            <Button asChild>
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
