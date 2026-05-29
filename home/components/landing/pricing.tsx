import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const tiers = [
  {
    name: "Free",
    price: "$0",
    description: "Perfect for getting organized",
    features: ["1 workspace", "Basic client records", "Simple invoicing"],
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$19",
    description: "Best for active freelancers",
    features: ["Unlimited clients", "Automated invoices", "Task boards", "Revenue insights"],
    highlighted: true,
  },
  {
    name: "Premium",
    price: "$49",
    description: "For boutique studios and teams",
    features: ["Team seats", "Advanced analytics", "Priority support", "Custom reporting"],
    highlighted: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-2xl">
          <Badge className="mb-4">Pricing</Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Simple pricing that scales with your freelance business
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Start free, upgrade when your workflow gets busy, and keep everything under one roof.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {tiers.map((tier) => (
            <Card
              key={tier.name}
              className={
                tier.highlighted
                  ? "relative border-sky-400/30 bg-gradient-to-b from-sky-400/10 to-transparent"
                  : "bg-white/[0.03]"
              }
            >
              <CardContent className="p-6">
                {tier.highlighted ? (
                  <Badge variant="accent" className="mb-5">
                    Most Popular
                  </Badge>
                ) : null}

                <div className="flex items-end justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-semibold">{tier.name}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{tier.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-4xl font-semibold">{tier.price}</p>
                    <p className="text-sm text-muted-foreground">/month</p>
                  </div>
                </div>

                <div className="mt-8 space-y-3">
                  {tier.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-3 text-sm">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-300">
                        <Check className="h-4 w-4" />
                      </div>
                      <span className="text-muted-foreground">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  className="mt-8 w-full"
                  variant={tier.highlighted ? "default" : "outline"}
                >
                  {tier.highlighted ? "Start Pro" : `Choose ${tier.name}`}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
