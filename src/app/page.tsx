import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutPillars } from '@/components/sections/AboutPillars';
import { CaseStudies } from '@/components/sections/CaseStudies';
import { FeaturedArticles } from '@/components/sections/FeaturedArticles';
import { ExperienceTimeline } from '@/components/sections/ExperienceTimeline';
import { TechMatrix } from '@/components/sections/TechMatrix';
import { OpenSourceTelemetry } from '@/components/sections/OpenSourceTelemetry';
import { Footer } from '@/components/layout/Footer';
import { WorkstationBenchFigure } from '@/components/figures/workstation-bench/figure';
import { CommitMatrixFigure } from '@/components/figures/commit-matrix/figure';
import { HzMacroPadFigure } from '@/components/figures/hz-macropad/figure';

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <AboutPillars />
        <CaseStudies />
        <FeaturedArticles />
        <ExperienceTimeline />
        <TechMatrix benchFigure={<WorkstationBenchFigure />} />
        <OpenSourceTelemetry commitFigure={<CommitMatrixFigure />} />
      </main>
      <Footer contactFigure={<HzMacroPadFigure />} />
    </div>
  );
}
