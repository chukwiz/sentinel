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
    <div className="relative min-h-screen bg-slate-950 text-slate-50">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(56,189,248,0.12), transparent), radial-gradient(ellipse 60% 40% at 90% 30%, rgba(167,139,250,0.10), transparent), radial-gradient(ellipse 60% 40% at 10% 70%, rgba(56,189,248,0.08), transparent)",
        }}
      />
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
