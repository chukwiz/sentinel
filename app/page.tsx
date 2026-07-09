import { Nav } from "@/app/components/landing/Nav";
import { Hero } from "@/app/components/landing/Hero";
import { BuiltWith } from "@/app/components/landing/BuiltWith";
import { StatsBar } from "@/app/components/landing/StatsBar";
import { HowItWorks } from "@/app/components/landing/HowItWorks";
import { CodePanel } from "@/app/components/landing/CodePanel";
import { RiskDeepDive } from "@/app/components/landing/RiskDeepDive";
import { CTABand } from "@/app/components/landing/CTABand";
import { Footer } from "@/app/components/landing/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen text-slate-50">
      <Nav />
      <Hero />
      <BuiltWith />
      <StatsBar />
      <HowItWorks />
      <CodePanel />
      <RiskDeepDive />
      <CTABand />
      <Footer />
    </div>
  );
}
