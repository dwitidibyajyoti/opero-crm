const logos = ["Northstar", "Acme", "Studio77", "Vertex", "Lumen", "Foundry"];

export function SocialProof() {
  return (
    <section className="px-6 py-10 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-center text-sm uppercase tracking-[0.3em] text-muted-foreground">
          Trusted by ambitious freelancers and boutique teams
        </p>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {logos.map((logo) => (
            <div
              key={logo}
              className="flex h-16 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03] text-sm font-semibold text-white/70 transition hover:border-white/20 hover:bg-white/[0.05]"
            >
              {logo}
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          “ClientLane helped me replace four disconnected tools and finally run my freelance business with clarity.”
        </p>
      </div>
    </section>
  );
}
