import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function CTASection() {
  return (
    <section className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Card className="overflow-hidden border-sky-400/20 bg-gradient-to-br from-sky-500/15 via-white/[0.04] to-transparent">
          <CardContent className="flex flex-col gap-8 p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm uppercase tracking-[0.3em] text-sky-200">Ready to streamline?</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                Run your freelance business with less friction and more focus
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Join freelancers using ClientLane to centralize clients, work, and payments in one premium workflow.
              </p>
            </div>

            <Button asChild size="lg" className="group w-full sm:w-auto">
              <Link href="/signup">
                Get Started Today
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
