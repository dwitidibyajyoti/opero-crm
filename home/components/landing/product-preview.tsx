import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const revenueBars = [
  { month: "Jan", pct: 40 },
  { month: "Feb", pct: 55 },
  { month: "Mar", pct: 48 },
  { month: "Apr", pct: 70 },
  { month: "May", pct: 63 },
  { month: "Jun", pct: 85 },
];

const deals = [
  { name: "Logo Design", client: "Arjun Mehta", stage: "Won", value: "₹85,000", color: "bg-emerald-400" },
  { name: "Website Build", client: "Priya Sharma", stage: "Proposal Sent", value: "₹1,20,000", color: "bg-amber-400" },
  { name: "SEO Retainer", client: "Ravi Industries", stage: "Contacted", value: "₹60,000", color: "bg-sky-400" },
];

const comments = [
  { user: "AM", name: "Arjun Mehta", comment: "Can we finalize the logo by Friday?", time: "2m ago" },
  { user: "You", name: "You", comment: "Sure! I'll send the final files by EOD Thursday.", time: "1m ago" },
  { user: "PS", name: "Priya Sharma", comment: "Love the homepage draft 🔥", time: "Just now" },
];

const files = [
  { name: "brand-guidelines.pdf", size: "2.4 MB", type: "PDF" },
  { name: "logo-final-v3.ai", size: "8.1 MB", type: "AI" },
  { name: "contract-signed.pdf", size: "1.2 MB", type: "PDF" },
];

export function ProductPreview() {
  return (
    <section className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <Badge className="mb-4">Product Preview</Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            A complete view of your business, always
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Everything lives together — clients, deals, conversations, and files in one clean workspace.
          </p>
        </div>

        {/* Grid of preview cards */}
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {/* Analytics card */}
          <Card className="border-white/[0.08] bg-white/[0.03]">
            <CardContent className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">Analytics</p>
                  <p className="mt-0.5 text-xl font-bold text-emerald-400">₹4,24,000</p>
                  <p className="text-xs text-muted-foreground">Total deal value</p>
                </div>
                <Badge variant="accent" className="text-xs">+18.2%</Badge>
              </div>
              <div className="flex h-32 items-end gap-2 rounded-xl border border-white/10 bg-black/20 p-3">
                {revenueBars.map((bar) => (
                  <div key={bar.month} className="flex flex-1 flex-col items-center gap-1.5">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-sky-500 to-cyan-300 transition-all duration-500"
                      style={{ height: `${bar.pct}%` }}
                    />
                    <span className="text-[9px] text-muted-foreground">{bar.month}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Deal Pipeline card */}
          <Card className="border-white/[0.08] bg-white/[0.03]">
            <CardContent className="p-5">
              <div className="mb-4">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Deal Pipeline</p>
                <p className="mt-0.5 text-base font-semibold">Active Deals</p>
              </div>
              <div className="space-y-2">
                {deals.map((deal) => (
                  <div
                    key={deal.name}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/20 px-3 py-2.5 transition hover:border-white/15"
                  >
                    <span className={`h-2 w-2 flex-shrink-0 rounded-full ${deal.color}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{deal.name}</p>
                      <p className="text-[11px] text-muted-foreground">{deal.client}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs font-semibold text-emerald-400">{deal.value}</p>
                      <p className="text-[10px] text-muted-foreground">{deal.stage}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Comments card */}
          <Card className="border-white/[0.08] bg-white/[0.03]">
            <CardContent className="p-5">
              <div className="mb-4">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Comments</p>
                <p className="mt-0.5 text-base font-semibold">Deal Conversations</p>
              </div>
              <div className="space-y-3">
                {comments.map((c, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-accent/20 text-[10px] font-bold text-accent">
                      {c.user}
                    </div>
                    <div className="flex-1 rounded-xl rounded-tl-none border border-white/[0.07] bg-black/20 px-3 py-2">
                      <p className="text-[10px] text-muted-foreground">{c.name} · {c.time}</p>
                      <p className="mt-0.5 text-xs">{c.comment}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Client list card */}
          <Card className="border-white/[0.08] bg-white/[0.03]">
            <CardContent className="p-5">
              <div className="mb-4">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Clients</p>
                <p className="mt-0.5 text-base font-semibold">Client Directory</p>
              </div>
              <div className="overflow-hidden rounded-xl border border-white/[0.08]">
                <div className="grid grid-cols-[1fr_auto] bg-white/[0.03] px-3 py-2 text-[10px] uppercase tracking-widest text-muted-foreground">
                  <span>Client</span>
                  <span>Deals</span>
                </div>
                {[
                  { name: "Arjun Mehta", company: "AM Design Co.", deals: 3 },
                  { name: "Priya Sharma", company: "Webify Studios", deals: 1 },
                  { name: "Ravi Industries", company: "Ravi Ind.", deals: 2 },
                  { name: "Nisha Kapoor", company: "NK Consulting", deals: 1 },
                ].map((c) => (
                  <div
                    key={c.name}
                    className="grid grid-cols-[1fr_auto] border-t border-white/[0.05] px-3 py-2.5 text-xs transition hover:bg-white/[0.02]"
                  >
                    <div>
                      <p className="font-medium">{c.name}</p>
                      <p className="text-[11px] text-muted-foreground">{c.company}</p>
                    </div>
                    <span className="self-center text-muted-foreground">{c.deals}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* File uploads card */}
          <Card className="border-white/[0.08] bg-white/[0.03]">
            <CardContent className="p-5">
              <div className="mb-4">
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Files</p>
                <p className="mt-0.5 text-base font-semibold">Deal Attachments</p>
              </div>
              <div className="space-y-2">
                {files.map((file) => (
                  <div
                    key={file.name}
                    className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-black/20 px-3 py-2.5 transition hover:border-white/15"
                  >
                    <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg border border-white/10 bg-accent/10 text-[9px] font-bold text-accent">
                      {file.type}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-medium">{file.name}</p>
                      <p className="text-[11px] text-muted-foreground">{file.size}</p>
                    </div>
                    <button className="flex-shrink-0 rounded-md px-2 py-1 text-[10px] text-accent hover:bg-accent/10 transition">↓</button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Summary / CTA card */}
          <Card className="border-accent/20 bg-gradient-to-br from-accent/10 via-white/[0.02] to-transparent">
            <CardContent className="flex h-full flex-col items-start justify-center p-6">
              <div className="flex flex-wrap gap-1.5 mb-4">
                {["Clients", "Deals", "Comments", "Files", "Analytics"].map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[11px] text-muted-foreground">
                    {tag}
                  </span>
                ))}
              </div>
              <p className="text-xl font-semibold">All in one workspace</p>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">
                Stop switching between tools. Manage your entire client workflow from a single, focused dashboard.
              </p>
              <a
                href="/signup"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/30 transition hover:bg-accent/90"
              >
                Try It Free →
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
