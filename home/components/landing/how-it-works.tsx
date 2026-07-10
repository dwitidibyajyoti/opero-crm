import { Zap, Package, Rocket, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const reasons = [
  {
    icon: Zap,
    title: "Built For Freelancers",
    description: "No unnecessary enterprise complexity. We built exactly what freelancers, consultants, and small businesses actually need — nothing more.",
    color: "bg-amber-500/10 text-amber-400 ring-amber-500/20",
  },
  {
    icon: Package,
    title: "Everything In One Place",
    description: "Clients, deals, comments, files, and analytics. One workspace, zero context switching.",
    color: "bg-sky-500/10 text-sky-400 ring-sky-500/20",
  },
  {
    icon: Rocket,
    title: "Easy To Start",
    description: "Create an account and start managing your business immediately. No training, no setup calls, no complexity.",
    color: "bg-violet-500/10 text-violet-400 ring-violet-500/20",
  },
  {
    icon: Sparkles,
    title: "Continuous Updates",
    description: "We regularly release updates, enhancements, and new client features without ever interrupting your daily workflow.",
    color: "bg-emerald-500/10 text-emerald-400 ring-emerald-500/20",
  },
];

export function HowItWorks() {
  return (
    <section className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="mb-4">Why Choose Us</Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            A CRM that respects your time and focus
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Designed for solo operators who need clarity, not complexity.
          </p>
        </div>

        {/* Cards */}
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason, index) => {
            const Icon = reason.icon;
            return (
              <Card
                key={reason.title}
                className="group border-white/[0.07] bg-white/[0.03] transition duration-300 hover:-translate-y-1.5 hover:border-white/20 hover:shadow-glow"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-6">
                  <div
                    className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl ring-1 transition group-hover:scale-110 ${reason.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold">{reason.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{reason.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
