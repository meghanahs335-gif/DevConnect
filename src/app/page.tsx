import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { FeaturedProjects } from "@/components/landing/FeaturedProjects";
import { CommunitySection } from "@/components/landing/CommunitySection";
import { CTASection } from "@/components/landing/CTASection";
import { Footer } from "@/components/landing/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-navy-950 text-slate-100 flex flex-col selection:bg-violet-600 selection:text-white overflow-x-hidden w-full max-w-full">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <FeaturedProjects />
      <CommunitySection />
      <CTASection />
      <Footer />
    </main>
  );
}
