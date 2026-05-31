import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function Pricing() {
  return (
    <section id="pricing" className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="mb-4">Pricing</Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Pricing Coming Soon
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            We&apos;re currently finalizing pricing while actively improving the platform. Start using the CRM today for free.
          </p>
        </div>

        {/* Coming Soon card */}
        <div className="mx-auto mt-14 max-w-2xl">
          <Card className="relative overflow-hidden border-accent/20 bg-gradient-to-br from-accent/10 via-white/[0.03] to-transparent">
            {/* Decorative glow */}
            <div className="absolute -top-12 left-1/2 h-32 w-64 -translate-x-1/2 rounded-full bg-accent/20 blur-3xl" />

            <CardContent className="relative p-10 text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-accent/30 bg-accent/10 text-accent">
                <Clock className="h-8 w-8" />
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-sm font-semibold text-amber-400 mb-6">
                <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                Coming Soon
              </div>

              <h3 className="text-2xl font-semibold">Free While We Build</h3>
              <p className="mt-4 text-muted-foreground max-w-md mx-auto leading-7">
                We&apos;re actively improving the platform every week. Start using ClientLane today, completely free, and stay updated when pricing becomes available.
              </p>

              {/* What's included now */}
              <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-left">
                <p className="text-sm font-semibold mb-4 text-center">What&apos;s included today — completely free</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    "Client Management",
                    "Deal Management",
                    "Comments",
                    "File Uploads",
                    "Analytics Dashboard",
                    "Single User Workspace",
                  ].map((f) => (
                    <div key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-emerald-400" />
                      {f}
                    </div>
                  ))}
                </div>
              </div>

              <Button
                asChild
                size="lg"
                className="mt-8 w-full bg-accent hover:bg-accent/90 text-white shadow-xl shadow-accent/25"
              >
                <Link href="/signup">
                  Create Free Account
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <p className="mt-3 text-sm text-muted-foreground">No credit card required</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
