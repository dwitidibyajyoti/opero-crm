"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";

export function ClientSearch({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(initialQuery);
  const [, startTransition] = useTransition();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      const nextQuery = query.trim();

      if (nextQuery) {
        params.set("q", nextQuery);
      } else {
        params.delete("q");
      }

      const nextUrl = params.toString()
        ? `/app/clients?${params.toString()}`
        : "/app/clients";

      startTransition(() => {
        router.replace(nextUrl);
      });
    }, 250);

    return () => window.clearTimeout(timer);
  }, [query, router, searchParams]);

  return (
    <div className="relative w-full">
      <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Searches across company, email, phone, and GSTIN."
        className="pl-11 pr-10"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery("")}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white transition"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
