import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function CTASection() {
  return (
    <section className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Card className="relative overflow-hidden border-accent/20 bg-gradient-to-br from-accent/15 via-white/[0.03] to-violet-500/5">
          {/* Background glow */}
          <div className="absolute -top-20 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />
          <div className="absolute -bottom-20 right-20 h-40 w-60 rounded-full bg-violet-500/15 blur-3xl" />

          <CardContent className="relative flex flex-col items-center gap-8 px-8 py-16 text-center sm:px-12 lg:py-20">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-sm font-semibold text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Free to use today
            </div>

            <div className="max-w-2xl">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                Start Managing Clients Smarter
              </h2>
              <p className="mt-6 text-lg leading-8 text-muted-foreground">
                Everything you need to manage clients, track deals, collaborate through comments, store files, and grow your business.
              </p>
            </div>

            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="group bg-accent hover:bg-accent/90 text-white shadow-2xl shadow-accent/30 transition-all duration-300 hover:scale-[1.03] hover:shadow-accent/50"
              >
                <Link href="/signup">
                  Create Free Account
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <p className="text-sm text-muted-foreground">No credit card required</p>
            </div>

            {/* Features row */}
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {["Client Management", "Deal Pipeline", "Comments", "File Uploads", "Analytics"].map((f) => (
                <span
                  key={f}
                  className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-muted-foreground"
                >
                  {f}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
