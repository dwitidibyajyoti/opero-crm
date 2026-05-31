import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-white/5 px-6 py-10 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-semibold text-foreground">ClientLane</p>
          <p className="mt-1">CRM for freelancers who want a calmer business backend.</p>
        </div>

        <div className="flex flex-wrap gap-6">
          <Link href="/" className="transition hover:text-foreground">
            Product
          </Link>
          <Link href="/" className="transition hover:text-foreground">
            Pricing
          </Link>
          <Link href="/" className="transition hover:text-foreground">
            Terms
          </Link>
          <Link href="/" className="transition hover:text-foreground">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
