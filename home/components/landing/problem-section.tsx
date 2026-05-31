import { AlertCircle, FileX, BellOff, EyeOff, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const problems = [
  {
    icon: FileX,
    title: "Missing Files",
    description: "Important documents lost across email attachments, Drive folders, and WhatsApp chats.",
  },
  {
    icon: BellOff,
    title: "Forgotten Follow-ups",
    description: "Deals die silently because there's no central place to track what needs action next.",
  },
  {
    icon: AlertCircle,
    title: "Lost Conversations",
    description: "Client discussions scattered across email threads, messages, and sticky notes.",
  },
  {
    icon: EyeOff,
    title: "Poor Visibility",
    description: "No clear picture of which deals are active, stalled, or about to close.",
  },
  {
    icon: Users,
    title: "Difficult Client Management",
    description: "Client information spread across spreadsheets, apps, and your memory.",
  },
];

const tools = ["Spreadsheets", "Email", "WhatsApp", "Google Drive", "Sticky Notes"];

export function ProblemSection() {
  return (
    <section className="px-6 py-20 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-8 lg:p-12">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
            {/* Left */}
            <div>
              <Badge className="mb-4 border-red-500/20 bg-red-500/10 text-red-400">The Problem</Badge>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                Still managing clients through scattered tools?
              </h2>
              <p className="mt-4 text-lg leading-8 text-muted-foreground">
                Most freelancers and small businesses piece together a workflow using disconnected tools — and pay the price every day.
              </p>

              <div className="mt-8 flex flex-wrap gap-2">
                {tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-red-500/20 bg-red-500/[0.06] px-3 py-1.5 text-sm text-red-400 line-through opacity-70"
                  >
                    {tool}
                  </span>
                ))}
              </div>

              <div className="mt-8 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.05] p-5">
                <p className="text-sm font-semibold text-emerald-400">✓ ClientLane keeps everything in one place</p>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  One workspace for clients, deals, conversations, files, and analytics.
                </p>
              </div>
            </div>

            {/* Right — Problem cards */}
            <div className="grid gap-3 sm:grid-cols-2">
              {problems.map((problem, i) => {
                const Icon = problem.icon;
                return (
                  <Card
                    key={problem.title}
                    className="group border-white/[0.07] bg-white/[0.03] transition duration-300 hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.05]"
                    style={{ animationDelay: `${i * 80}ms` }}
                  >
                    <CardContent className="p-5">
                      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 transition group-hover:scale-105">
                        <Icon className="h-4 w-4" />
                      </div>
                      <p className="text-sm font-semibold">{problem.title}</p>
                      <p className="mt-1.5 text-xs leading-6 text-muted-foreground">{problem.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
              {/* Spacer for odd count */}
              <div className="hidden sm:block" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
