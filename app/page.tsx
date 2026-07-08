import { Nav } from "@/app/components/landing/Nav";
import { Hero } from "@/app/components/landing/Hero";
import { StatsBar } from "@/app/components/landing/StatsBar";
import { HowItWorks } from "@/app/components/landing/HowItWorks";
import { RiskDeepDive } from "@/app/components/landing/RiskDeepDive";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Nav />
      <Hero />
      <StatsBar />
      <HowItWorks />
      <RiskDeepDive />
    </div>
  );
}
