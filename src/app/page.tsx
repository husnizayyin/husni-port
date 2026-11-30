import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutPillars } from '@/components/sections/AboutPillars';
import { CaseStudies } from '@/components/sections/CaseStudies';
import { FeaturedArticles } from '@/components/sections/FeaturedArticles';
import { ExperienceTimeline } from '@/components/sections/ExperienceTimeline';
import { TechMatrix } from '@/components/sections/TechMatrix';
import { OpenSourceTelemetry } from '@/components/sections/OpenSourceTelemetry';
import { Footer } from '@/components/layout/Footer';
import { AllocationFigure } from '@/components/figures/allocation-rig/figure';
import { HzChronometerFigure } from '@/components/figures/hz-chronometer/figure';
import { VernierDivider } from '@/components/figures/vernier-rail/art';

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <VernierDivider code="AXIS 01" sectionLabel="Capabilities & Delivery Scale" />
        <AboutPillars scopeFigure={<AllocationFigure />} />
        <CaseStudies />
        <VernierDivider code="AXIS 02" sectionLabel="Engineering Journal & Architecture" />
        <FeaturedArticles />
        <ExperienceTimeline />
        <TechMatrix />
        <OpenSourceTelemetry />
      </main>
      <Footer chronometerFigure={<HzChronometerFigure />} />
    </div>
  );
}
