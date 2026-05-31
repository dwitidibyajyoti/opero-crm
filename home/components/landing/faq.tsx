"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const faqs = [
  {
    q: "Is the CRM available today?",
    a: "Yes. You can create an account and start managing clients and deals immediately. All core features — client management, deal pipeline, comments, file uploads, and analytics — are live right now.",
  },
  {
    q: "Is pricing available?",
    a: "Pricing is currently being finalized. The CRM is completely free to use while we continue building and improving the platform. We'll notify users when pricing becomes available.",
  },
  {
    q: "Who is this CRM built for?",
    a: "ClientLane is built specifically for freelancers, consultants, solopreneurs, and small businesses. We've deliberately kept it simple and focused — no unnecessary enterprise complexity.",
  },
  {
    q: "Will more features be added?",
    a: "Absolutely. The roadmap includes multi-user team collaboration (V2), client portals (V3), invoicing and billing (V4), and full payment workflows (V5). We're actively building and shipping new features.",
  },
  {
    q: "Can I invite my team to collaborate?",
    a: "Multi-user support is coming in Version 2 of the platform. Right now, the CRM is designed for single-user workspaces, which is perfect for solo freelancers and consultants.",
  },
  {
    q: "Do I need a credit card to sign up?",
    a: "No. Creating an account is completely free with no credit card required.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="contact" className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          {/* Left */}
          <div className="lg:sticky lg:top-28">
            <Badge className="mb-4">FAQ</Badge>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Frequently Asked Questions
            </h2>
            <p className="mt-4 text-lg text-muted-foreground leading-8">
              Have a question? Reach out at{" "}
              <a
                href="mailto:dwitidibyajyoti@gmail.com"
                className="text-accent hover:underline"
              >
                dwitidibyajyoti@gmail.com
              </a>
            </p>

            {/* Quick stats */}
            <div className="mt-10 grid grid-cols-2 gap-4">
              {[
                { label: "Features Live Now", value: "6" },
                { label: "Versions Planned", value: "5" },
                { label: "Setup Time", value: "0 min" },
                { label: "Credit Card", value: "Not needed" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4"
                >
                  <p className="text-xl font-bold text-accent">{stat.value}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Accordion */}
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className={`rounded-2xl border transition-all duration-300 ${
                  open === i
                    ? "border-accent/25 bg-accent/[0.05]"
                    : "border-white/[0.07] bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.05]"
                }`}
              >
                <button
                  className="flex w-full items-center justify-between px-6 py-5 text-left"
                  onClick={() => setOpen(open === i ? null : i)}
                  aria-expanded={open === i}
                  id={`faq-${i}`}
                >
                  <span className="text-sm font-semibold pr-4">{faq.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 flex-shrink-0 text-muted-foreground transition-transform duration-300 ${
                      open === i ? "rotate-180 text-accent" : ""
                    }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ${
                    open === i ? "max-h-96 pb-5" : "max-h-0"
                  }`}
                >
                  <p className="px-6 text-sm leading-7 text-muted-foreground">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
