import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const revenueBars = [
  { month: "Jan", height: "h-20" },
  { month: "Feb", height: "h-28" },
  { month: "Mar", height: "h-24" },
  { month: "Apr", height: "h-36" },
  { month: "May", height: "h-32" },
  { month: "Jun", height: "h-40" },
];

const tasks = [
  { name: "Homepage redesign", due: "Today", status: "In review" },
  { name: "Retainer invoice", due: "Tomorrow", status: "Draft" },
  { name: "Kickoff notes", due: "Fri", status: "Shared" },
];

export function ProductPreview() {
  return (
    <section className="px-6 py-20 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="max-w-xl">
          <Badge className="mb-4">Product Preview</Badge>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            A workspace that keeps your entire business moving
          </h2>
          <p className="mt-4 text-lg leading-8 text-muted-foreground">
            ClientLane brings together your pipeline, execution, payments, and visibility in a layout that feels calm under pressure.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="bg-white/[0.04]">
            <CardContent className="p-6">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Revenue overview</p>
                  <p className="text-2xl font-semibold">$48,240</p>
                </div>
                <Badge variant="accent">+18.2%</Badge>
              </div>
              <div className="flex h-44 items-end gap-3 rounded-2xl border border-white/10 bg-black/20 p-4">
                {revenueBars.map((bar) => (
                  <div key={bar.month} className="flex flex-1 flex-col items-center gap-3">
                    <div
                      className={`w-full rounded-t-2xl bg-gradient-to-t from-sky-500 to-cyan-300 ${bar.height}`}
                    />
                    <span className="text-xs text-muted-foreground">{bar.month}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/[0.04]">
            <CardContent className="p-6">
              <div className="mb-5">
                <p className="text-sm text-muted-foreground">Upcoming work</p>
                <p className="text-2xl font-semibold">Delivery board</p>
              </div>

              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.name}
                    className="rounded-2xl border border-white/10 bg-black/20 p-4 transition hover:border-white/20"
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{task.name}</p>
                      <Badge>{task.status}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">Due {task.due}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/[0.04] md:col-span-2">
            <CardContent className="p-6">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Client pipeline</p>
                  <p className="text-2xl font-semibold">Projects in progress</p>
                </div>
                <Badge>12 active accounts</Badge>
              </div>

              <div className="overflow-hidden rounded-2xl border border-white/10">
                <div className="grid grid-cols-[1.4fr_1fr_1fr] bg-white/[0.03] px-4 py-3 text-sm text-muted-foreground">
                  <span>Client</span>
                  <span>Stage</span>
                  <span>Value</span>
                </div>
                {[
                  ["Acme Studio", "In progress", "$5,600"],
                  ["Northstar Labs", "Proposal", "$2,100"],
                  ["Morrow & Co.", "Review", "$1,480"],
                ].map(([client, stage, value]) => (
                  <div
                    key={client}
                    className="grid grid-cols-[1.4fr_1fr_1fr] border-t border-white/10 px-4 py-4 text-sm"
                  >
                    <span className="font-medium">{client}</span>
                    <span className="text-muted-foreground">{stage}</span>
                    <span>{value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
