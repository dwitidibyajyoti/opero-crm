import { BarChart3, BriefcaseBusiness, CircleDollarSign, ListTodo } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: BriefcaseBusiness,
    title: "Client Management",
    description: "Keep every client, project, contract, and conversation organized in one calm workspace.",
  },
  {
    icon: CircleDollarSign,
    title: "Invoicing",
    description: "Generate polished invoices, monitor payment status, and reduce late follow-ups.",
  },
  {
    icon: ListTodo,
    title: "Task Tracking",
    description: "Turn deliverables into visible timelines with priorities, deadlines, and momentum.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Track revenue, utilization, and project health without touching a spreadsheet.",
  },
];

export function Features() {
  return (
    <section id="features" className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <Badge className="mb-4">Features</Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything you need to run client work without the clutter
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Designed to feel fast, focused, and premium from first lead to final payment.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <Card
                key={feature.title}
                className="group animate-fade-in bg-white/[0.03] transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.05]"
                style={{ animationDelay: `${index * 120}ms` }}
              >
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-400/10 text-sky-200 ring-1 ring-sky-400/20 transition group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="pt-4">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-sm leading-7">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
