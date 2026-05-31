import { CTASection } from "@/components/landing/cta";
import { FAQ } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { Footer } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Navbar } from "@/components/landing/navbar";
import { Pricing } from "@/components/landing/pricing";
import { ProblemSection } from "@/components/landing/problem-section";
import { ProductPreview } from "@/components/landing/product-preview";
import { Roadmap } from "@/components/landing/roadmap";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Navbar />
      <Hero />
      <ProblemSection />
      <Features />
      <ProductPreview />
      <HowItWorks />
      <Roadmap />
      <Pricing />
      <FAQ />
      <CTASection />
      <Footer />
    </main>
  );
}
