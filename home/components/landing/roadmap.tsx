import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

const versions = [
  {
    version: "Version 1",
    title: "Live Today",
    status: "live",
    statusLabel: "Live",
    description: "The foundation. Everything you need to start managing clients and deals right now.",
    features: [
      "Client Management",
      "Deal Management",
      "Comments & Collaboration",
      "File Uploads",
      "Analytics Dashboard",
      "Single User Workspace",
    ],
  },
  {
    version: "Version 2",
    title: "Coming Soon",
    status: "coming-soon",
    statusLabel: "Coming Soon",
    description: "Built for growing businesses that need teams working together.",
    features: [
      "Multi-user support",
      "Team collaboration",
      "Dynamic pipelines",
      "Custom deal stages",
      "Role-based access",
    ],
  },
  {
    version: "Version 3",
    title: "Client Portal",
    status: "planned",
    statusLabel: "Planned",
    description: "Allow clients to securely collaborate directly inside deals.",
    features: [
      "Client Portal",
      "Shareable deal links",
      "OTP authentication",
      "Client comments",
      "Client file uploads & downloads",
    ],
  },
  {
    version: "Version 4",
    title: "Invoicing & Billing",
    status: "planned",
    statusLabel: "Planned",
    description: "Manage invoicing and business subscriptions from one platform.",
    features: [
      "Invoice templates",
      "Send invoices",
      "Subscription plans",
      "Coupons",
      "Billing management",
    ],
  },
  {
    version: "Version 5",
    title: "Payments",
    status: "future",
    statusLabel: "Future Vision",
    description: "Turn the CRM into a complete client-to-payment workflow.",
    features: [
      "Payment requests",
      "Partial payments",
      "Full payments",
      "Payment tracking",
      "Client payment portal",
    ],
  },
];

const statusStyles: Record<string, string> = {
  live: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  "coming-soon": "border-sky-500/30 bg-sky-500/10 text-sky-400",
  planned: "border-violet-500/30 bg-violet-500/10 text-violet-400",
  future: "border-amber-500/30 bg-amber-500/10 text-amber-400",
};

const lineStyles: Record<string, string> = {
  live: "bg-emerald-400",
  "coming-soon": "bg-sky-400",
  planned: "bg-violet-400",
  future: "bg-amber-400",
};

const dotStyles: Record<string, string> = {
  live: "border-emerald-400 bg-emerald-400 shadow-lg shadow-emerald-400/50",
  "coming-soon": "border-sky-400 bg-sky-400/30",
  planned: "border-violet-400 bg-violet-400/20",
  future: "border-amber-400 bg-amber-400/20",
};

export function Roadmap() {
  return (
    <section id="roadmap" className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="mb-4">Roadmap</Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Where we are and where we&apos;re going
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            A transparent view of current features and the exciting functionality being built next.
          </p>
        </div>

        {/* Timeline */}
        <div className="relative mt-16">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-px bg-gradient-to-b from-emerald-400 via-sky-400/50 via-violet-400/30 to-amber-400/20 lg:left-1/2" />

          <div className="space-y-10">
            {versions.map((v, i) => {
              const isEven = i % 2 === 0;
              return (
                <div key={v.version} className="relative flex items-start gap-6 pl-16 lg:pl-0">
                  {/* Dot */}
                  <div className={`absolute left-[18px] top-6 h-4 w-4 rounded-full border-2 ${dotStyles[v.status]} lg:left-1/2 lg:-translate-x-1/2`} />

                  {/* Content — always right on mobile, alternating on desktop */}
                  <div
                    className={`w-full lg:w-[calc(50%-2.5rem)] ${
                      isEven ? "lg:mr-auto lg:pr-8 lg:text-right" : "lg:ml-auto lg:pl-8 lg:text-left"
                    }`}
                  >
                    <div
                      className={`group rounded-2xl border bg-white/[0.03] p-6 transition duration-300 hover:bg-white/[0.06] ${
                        v.status === "live"
                          ? "border-emerald-500/20 hover:border-emerald-500/40 shadow-lg shadow-emerald-500/5"
                          : "border-white/[0.08] hover:border-white/20"
                      }`}
                    >
                      <div className={`mb-4 flex items-center gap-3 ${isEven ? "lg:flex-row-reverse lg:justify-start" : ""}`}>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[v.status]}`}
                        >
                          {v.status === "live" && (
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          )}
                          {v.statusLabel}
                        </span>
                        <span className="text-xs text-muted-foreground">{v.version}</span>
                      </div>

                      <h3 className="text-lg font-semibold">{v.title}</h3>
                      <p className="mt-1.5 text-sm text-muted-foreground">{v.description}</p>

                      <ul className={`mt-4 space-y-2 ${isEven ? "lg:items-end" : ""} flex flex-col`}>
                        {v.features.map((f) => (
                          <li
                            key={f}
                            className={`flex items-center gap-2 text-sm ${
                              isEven ? "lg:flex-row-reverse" : ""
                            } ${
                              v.status === "live" ? "text-foreground" : "text-muted-foreground"
                            }`}
                          >
                            <Check
                              className={`h-3.5 w-3.5 flex-shrink-0 ${
                                v.status === "live" ? "text-emerald-400" : "text-muted-foreground/50"
                              }`}
                            />
                            {f}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
