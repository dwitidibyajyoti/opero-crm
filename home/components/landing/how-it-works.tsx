import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  {
    number: "01",
    title: "Add Client",
    description: "Capture contact details, proposals, and project context the moment a lead turns real.",
  },
  {
    number: "02",
    title: "Manage Work",
    description: "Track tasks, milestones, files, and updates so every project stays on course.",
  },
  {
    number: "03",
    title: "Get Paid",
    description: "Send invoices, monitor status, and follow payment progress without chasing across tools.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <Badge className="mb-4">How It Works</Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            From client intake to paid invoice in three clear steps
          </h2>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {steps.map((step) => (
            <Card key={step.number} className="bg-white/[0.03]">
              <CardContent className="p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-400/20 bg-sky-400/10 text-sm font-semibold text-sky-200">
                  {step.number}
                </div>
                <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
                <p className="mt-3 leading-7 text-muted-foreground">{step.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
