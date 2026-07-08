import { Nav } from "@/app/components/landing/Nav";
import { Hero } from "@/app/components/landing/Hero";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <Nav />
      <Hero />
    </div>
  );
}
