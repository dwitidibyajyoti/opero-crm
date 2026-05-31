import Link from "next/link";
import { ArrowRight, Users, TrendingUp, MessageSquare, Paperclip, BarChart2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const pipeline = [
  { label: "Active Clients", value: "12", color: "text-sky-400" },
  { label: "Open Deals", value: "₹4.2L", color: "text-emerald-400" },
  { label: "Won This Month", value: "5", color: "text-violet-400" },
];

const deals = [
  { client: "Arjun Mehta", deal: "Brand Identity Project", stage: "Proposal Sent", value: "₹85,000", dot: "bg-amber-400" },
  { client: "Priya Sharma", deal: "Website Redesign", stage: "Contacted", value: "₹1,20,000", dot: "bg-sky-400" },
  { client: "Ravi Industries", deal: "SEO Retainer", stage: "Won", value: "₹60,000", dot: "bg-emerald-400" },
];

const features = [
  { icon: Users, label: "Client Management" },
  { icon: TrendingUp, label: "Deal Pipeline" },
  { icon: MessageSquare, label: "Comments" },
  { icon: Paperclip, label: "File Uploads" },
  { icon: BarChart2, label: "Analytics" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden px-6 pb-24 pt-16 lg:px-8 lg:pb-32 lg:pt-24">
      {/* Background blobs */}
      <div className="absolute inset-0 -z-10 bg-hero-grid bg-[size:100%_100%,36px_36px,36px_36px] opacity-30" />
      <div className="absolute left-1/4 top-0 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-sky-500/15 blur-3xl" />
      <div className="absolute right-1/4 top-20 -z-10 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

      <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
        {/* Left — Copy */}
        <div className="animate-fade-in">
          <Badge variant="accent" className="mb-6 gap-2">
            <span className="inline-block h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Built for Freelancers &amp; Small Businesses
          </Badge>

          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight leading-tight sm:text-5xl lg:text-6xl xl:text-[4rem]">
            Manage Clients, Deals &amp; Business Growth From One Simple CRM
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
            Built for freelancers and small businesses who need a simple way to organize clients, manage deals, collaborate through comments, store files, and track business growth — without the complexity of enterprise CRMs.
          </p>

          {/* Feature pills */}
          <div className="mt-8 flex flex-wrap gap-2">
            {features.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-muted-foreground backdrop-blur-sm"
              >
                <Icon className="h-3.5 w-3.5 text-sky-400" />
                {label}
              </div>
            ))}
          </div>

          {/* CTAs */}
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Button
              asChild
              size="lg"
              className="group bg-accent hover:bg-accent/90 text-white shadow-xl shadow-accent/25 transition-all duration-300 hover:shadow-accent/40 hover:scale-[1.02]"
            >
              <Link href="/signup">
                Create Free Account
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <p className="text-sm text-muted-foreground">No credit card required</p>
          </div>
        </div>

        {/* Right — Dashboard mockup */}
        <Card className="animate-fade-in border-white/10 bg-white/[0.03] p-3 [animation-delay:150ms] shadow-glow">
          <CardContent className="space-y-3 p-3">
            {/* Header bar */}
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/30 px-4 py-3">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Dashboard</p>
                <p className="mt-0.5 text-base font-semibold">Business Overview</p>
              </div>
              <Badge variant="accent" className="text-xs">Live</Badge>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2">
              {pipeline.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-3 transition hover:border-white/20 hover:bg-white/[0.05]"
                >
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{item.label}</p>
                  <p className={`mt-2 text-xl font-bold ${item.color}`}>{item.value}</p>
                </div>
              ))}
            </div>

            {/* Deal pipeline list */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-medium">Deal Pipeline</p>
                <p className="text-xs text-muted-foreground">3 active</p>
              </div>
              <div className="space-y-2">
                {deals.map((deal) => (
                  <div
                    key={deal.deal}
                    className="flex items-center justify-between rounded-xl border border-white/5 bg-black/20 px-3 py-2.5 transition hover:border-white/10"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`h-2 w-2 rounded-full ${deal.dot}`} />
                      <div>
                        <p className="text-xs font-medium leading-none">{deal.deal}</p>
                        <p className="mt-1 text-[11px] text-muted-foreground">{deal.client}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-emerald-400">{deal.value}</p>
                      <p className="text-[11px] text-muted-foreground">{deal.stage}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
