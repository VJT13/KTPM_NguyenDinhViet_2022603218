import { Header } from "@/components/header";
import { Hero } from "@/components/hero";
import { Features } from "@/components/features";
import { HowItWorks } from "@/components/how-it-works";
import { DemoSection } from "@/components/demo-section";
import { TargetAudience } from "@/components/target-audience";
import { CTASection } from "@/components/cta-section";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <Header />
      <Hero />
      <Features />
      <HowItWorks />
      <DemoSection />
      <TargetAudience />
      <CTASection />
      <Footer />
    </main>
  );
}
