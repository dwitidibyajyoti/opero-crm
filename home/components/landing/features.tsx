import {
  Users,
  TrendingUp,
  MessageSquare,
  Paperclip,
  BarChart2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Users,
    title: "Client Management",
    description: "Manage all client information from a single place.",
    features: ["Client profiles", "Contact information", "Company details", "Notes and history"],
    color: "bg-sky-500/10 text-sky-400 ring-sky-500/20",
    badge: "Live",
  },
  {
    icon: TrendingUp,
    title: "Deal Management",
    description: "Track opportunities from start to finish.",
    features: ["Create deals", "Update deal status", "Track deal value", "Expected close dates"],
    color: "bg-violet-500/10 text-violet-400 ring-violet-500/20",
    badge: "Live",
  },
  {
    icon: MessageSquare,
    title: "Comments & Collaboration",
    description: "Keep every conversation attached to the deal.",
    features: ["Internal comments", "Discussion history", "Activity tracking", "Centralized communication"],
    color: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
    badge: "Live",
  },
  {
    icon: Paperclip,
    title: "File Management",
    description: "Store important files directly inside deals.",
    features: ["Upload files", "Download files", "Organize deal documents", "Keep everything in one place"],
    color: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
    badge: "Live",
  },
  {
    icon: BarChart2,
    title: "Analytics Dashboard",
    description: "Understand how your business is performing.",
    features: ["Deal analytics", "Revenue insights", "Activity overview", "Business performance tracking"],
    color: "bg-pink-500/10 text-pink-400 ring-pink-500/20",
    badge: "Live",
  },
];

export function Features() {
  return (
    <section id="features" className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="mb-4">Features</Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything you need to run your freelance business
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            All current features are live today. Create an account and start managing your business immediately.
          </p>
        </div>

        {/* Feature grid */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="group relative overflow-hidden border-white/[0.08] bg-white/[0.03] transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.06] hover:shadow-glow"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-6">
                  <div className="mb-5 flex items-start justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 transition group-hover:scale-110 ${feature.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {feature.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">{feature.description}</p>

                  <ul className="mt-5 space-y-2">
                    {feature.features.map((f) => (
                      <li key={f} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                        <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}

          {/* Wide CTA card */}
          <Card className="border-accent/20 bg-gradient-to-br from-accent/10 via-white/[0.02] to-transparent sm:col-span-2 lg:col-span-1">
            <CardContent className="flex h-full flex-col items-start justify-center p-6">
              <p className="text-sm text-muted-foreground">All features are available</p>
              <p className="mt-2 text-xl font-semibold">Start for free today</p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                No complex setup. No credit card required. Just create an account and start organizing your clients and deals.
              </p>
              <a
                href="/signup"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/30 transition hover:bg-accent/90 hover:scale-[1.02]"
              >
                Create Free Account →
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
