import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type AuthCardProps = {
  title: string;
  description: string;
  children: React.ReactNode;
};

export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <Card className="w-full max-w-md border-white/10 bg-card/85 shadow-glow">
      <CardHeader className="space-y-5 px-6 pb-2 pt-6 sm:px-8 sm:pt-8">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/10">
            <span className="text-sm font-semibold">O</span>
          </div>
          <div>
            <p className="text-sm font-semibold">Opero</p>
            <p className="text-xs text-muted-foreground">CRM for freelancers</p>
          </div>
        </Link>

        <div className="space-y-2">
          <CardTitle className="text-2xl sm:text-3xl">{title}</CardTitle>
          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </CardHeader>

      <CardContent className="px-6 pb-6 pt-4 sm:px-8 sm:pb-8">{children}</CardContent>
    </Card>
  );
}
