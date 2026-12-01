import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutSection } from '@/components/sections/AboutSection';
import { CaseStudies } from '@/components/sections/CaseStudies';
import { ExperienceTimeline } from '@/components/sections/ExperienceTimeline';
import { FeaturedArticles } from '@/components/sections/FeaturedArticles';
import { TechMatrix } from '@/components/sections/TechMatrix';
import { OpenSourceTelemetry } from '@/components/sections/OpenSourceTelemetry';
import { Footer } from '@/components/layout/Footer';

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-white dark:bg-[#0B0C0F]">
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <AboutSection />
        <CaseStudies />
        <ExperienceTimeline />
        <FeaturedArticles />
        <TechMatrix />
        <OpenSourceTelemetry />
      </main>
      <Footer />
    </div>
  );
}
