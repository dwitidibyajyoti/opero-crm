import { Badge } from "@/components/ui/badge";
import { Check, Minus } from "lucide-react";

const versions = [
  {
    version: "Version 1.0",
    title: "Foundation — Live Today",
    status: "live",
    statusLabel: "Live",
    description:
      "The core CRM experience. Manage clients, track deals, collaborate with comments, and upload files — all backed by a real-time analytics dashboard.",
    features: [
      { name: "Client directory with GSTIN & address", done: true },
      { name: "Deal management & tracking", done: true },
      { name: "Comments & collaboration feed", done: true },
      { name: "File uploads via Amazon S3", done: true },
      { name: "Analytics dashboard with charts", done: true },
      { name: "Secure JWT authentication", done: true },
    ],
  },
  {
    version: "Version 2.0",
    title: "Pipeline Power-Ups — Live Today",
    status: "live",
    statusLabel: "Live",
    description:
      "Customizable workflows, deal archiving, reminders, and a polished mobile experience for managing your CRM on the go.",
    features: [
      { name: "Dynamic deal pipelines", done: true },
      { name: "Custom deal stages (create, reorder, delete)", done: true },
      { name: "Deal archiving & restore", done: true },
      { name: "Reminders & due dates on deals", done: false },
      { name: "Currency settings (per-user)", done: true },
      { name: "User profile management", done: true },
      { name: "Password reset flow", done: true },
      { name: "Mobile-responsive deal board", done: true },
    ],
  },
  {
    version: "Version 3.0",
    title: "Invoicing & Billing",
    status: "planned",
    statusLabel: "Planned",
    description:
      "Generate, send, and track invoices directly from deals. Create professional invoices and manage billing from one platform.",
    features: [
      { name: "Invoice generation from deals", done: false },
      { name: "PDF invoice templates", done: false },
      { name: "Send invoices via email", done: false },
      { name: "Invoice status tracking (Draft → Sent → Paid)", done: false },
      { name: "Tax & line-item support", done: false },
    ],
  },
  {
    version: "Version 4.0",
    title: "Multi-User & Teams",
    status: "planned",
    statusLabel: "Planned",
    description:
      "Built for growing businesses. Invite team members, assign deals, and collaborate with role-based permissions.",
    features: [
      { name: "Multi-user workspaces", done: false },
      { name: "Team invitations", done: false },
      { name: "Role-based access control", done: false },
      { name: "Deal assignment & ownership", done: false },
      { name: "Team activity feeds", done: false },
    ],
  },
  {
    version: "Version 5.0",
    title: "Client Portal & Payments",
    status: "future",
    statusLabel: "Future Vision",
    description:
      "Let clients view deals, download invoices, and make payments — turning ClientLane into a complete client-to-payment workflow.",
    features: [
      { name: "Client-facing portal", done: false },
      { name: "Shareable deal links with OTP auth", done: false },
      { name: "Payment requests & tracking", done: false },
      { name: "Partial & full payments", done: false },
      { name: "Client file uploads & downloads", done: false },
    ],
  },
];

const statusStyles: Record<string, string> = {
  live: "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
  "in-progress": "border-sky-500/30 bg-sky-500/10 text-sky-400",
  planned: "border-violet-500/30 bg-violet-500/10 text-violet-400",
  future: "border-amber-500/30 bg-amber-500/10 text-amber-400",
};

const dotStyles: Record<string, string> = {
  live: "border-emerald-400 bg-emerald-400 shadow-lg shadow-emerald-400/50",
  "in-progress": "border-sky-400 bg-sky-400 shadow-lg shadow-sky-400/40",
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
              const completedCount = v.features.filter((f) => f.done).length;
              const totalCount = v.features.length;
              const progressPct = Math.round((completedCount / totalCount) * 100);

              return (
                <div key={v.version} className="relative flex items-start gap-6 pl-16 lg:pl-0">
                  {/* Dot */}
                  <div
                    className={`absolute left-[18px] top-6 h-4 w-4 rounded-full border-2 ${dotStyles[v.status]} lg:left-1/2 lg:-translate-x-1/2`}
                  />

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
                          : v.status === "in-progress"
                          ? "border-sky-500/20 hover:border-sky-500/40 shadow-lg shadow-sky-500/5"
                          : "border-white/[0.08] hover:border-white/20"
                      }`}
                    >
                      <div
                        className={`mb-4 flex items-center gap-3 ${isEven ? "lg:flex-row-reverse lg:justify-start" : ""}`}
                      >
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[v.status]}`}
                        >
                          {(v.status === "live" || v.status === "in-progress") && (
                            <span
                              className={`h-1.5 w-1.5 rounded-full animate-pulse ${
                                v.status === "live" ? "bg-emerald-400" : "bg-sky-400"
                              }`}
                            />
                          )}
                          {v.statusLabel}
                        </span>
                        <span className="text-xs text-muted-foreground">{v.version}</span>
                      </div>

                      <h3 className="text-lg font-semibold">{v.title}</h3>
                      <p className="mt-1.5 text-sm text-muted-foreground">{v.description}</p>

                      {/* Progress bar for in-progress versions */}
                      {v.status === "in-progress" && (
                        <div className={`mt-4 flex items-center gap-3 ${isEven ? "lg:flex-row-reverse" : ""}`}>
                          <div className="h-1.5 flex-1 rounded-full bg-white/[0.06] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-sky-400 transition-all duration-500"
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                          <span className="text-xs text-sky-400 font-medium whitespace-nowrap">
                            {completedCount}/{totalCount} done
                          </span>
                        </div>
                      )}

                      <ul className={`mt-4 space-y-2 ${isEven ? "lg:items-end" : ""} flex flex-col`}>
                        {v.features.map((f) => (
                          <li
                            key={f.name}
                            className={`flex items-center gap-2 text-sm ${
                              isEven ? "lg:flex-row-reverse" : ""
                            } ${f.done ? "text-foreground" : "text-muted-foreground"}`}
                          >
                            {f.done ? (
                              <Check className="h-3.5 w-3.5 flex-shrink-0 text-emerald-400" />
                            ) : (
                              <Minus className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground/50" />
                            )}
                            {f.name}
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
