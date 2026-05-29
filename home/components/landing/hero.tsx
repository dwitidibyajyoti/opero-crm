import Link from "next/link";
import { ArrowRight, Play, TrendingUp } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const pipeline = [
  { label: "New Leads", value: "24" },
  { label: "Invoices Paid", value: "$18.4k" },
  { label: "Tasks Due", value: "7" },
];

const activities = [
  { name: "Acme Studio", status: "Invoice sent", amount: "$1,200" },
  { name: "Northstar Labs", status: "Kickoff scheduled", amount: "$3,600" },
  { name: "Morrow & Co.", status: "Feedback received", amount: "$860" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pb-20 pt-16 lg:px-8 lg:pb-28 lg:pt-24">
      <div className="absolute inset-0 -z-10 bg-hero-grid bg-[size:100%_100%,36px_36px,36px_36px] opacity-40" />
      <div className="absolute left-1/2 top-20 -z-10 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-500/20 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="animate-fade-in">
          <Badge variant="accent" className="mb-6">
            Built for solo operators and growing studios
          </Badge>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-7xl">
            Manage Your Freelance Business in One Place
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground sm:text-xl">
            Clients, invoices, tasks, and communication — all simplified.
          </p>

          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <Button asChild size="lg" className="group">
              <Link href="/signup">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button size="lg" variant="outline">
              <Play className="mr-2 h-4 w-4" />
              View Demo
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap gap-6 text-sm text-muted-foreground">
            <div>
              <p className="text-2xl font-semibold text-foreground">10k+</p>
              <p>Freelancers onboarded</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">4.9/5</p>
              <p>Average satisfaction rating</p>
            </div>
            <div>
              <p className="text-2xl font-semibold text-foreground">32%</p>
              <p>Faster payment turnaround</p>
            </div>
          </div>
        </div>

        <Card className="animate-fade-in border-white/15 bg-white/5 p-3 [animation-delay:120ms]">
          <CardContent className="space-y-4 p-3">
            <div className="rounded-[1.25rem] border border-white/10 bg-slate-950/80 p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Today’s snapshot</p>
                  <h3 className="mt-1 text-xl font-semibold">Freelance dashboard</h3>
                </div>
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-300">
                  <TrendingUp className="h-5 w-5" />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {pipeline.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition hover:border-white/20 hover:bg-white/[0.05]"
                  >
                    <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="mt-3 text-2xl font-semibold">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Client activity</p>
                    <p className="text-sm text-muted-foreground">Latest updates across accounts</p>
                  </div>
                  <Badge>Live</Badge>
                </div>

                <div className="space-y-3">
                  {activities.map((activity) => (
                    <div
                      key={activity.name}
                      className="flex items-center justify-between rounded-2xl border border-white/5 bg-black/20 px-4 py-3 transition hover:border-white/15"
                    >
                      <div>
                        <p className="font-medium">{activity.name}</p>
                        <p className="text-sm text-muted-foreground">{activity.status}</p>
                      </div>
                      <p className="text-sm font-semibold text-emerald-300">{activity.amount}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
