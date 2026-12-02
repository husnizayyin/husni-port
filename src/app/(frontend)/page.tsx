import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/components/sections/HeroSection';
import { AboutSection } from '@/components/sections/AboutSection';
import { CaseStudies } from '@/components/sections/CaseStudies';
import { ExperienceTimeline } from '@/components/sections/ExperienceTimeline';
import { FeaturedArticles } from '@/components/sections/FeaturedArticles';
import { TechMatrix } from '@/components/sections/TechMatrix';
import { OpenSourceTelemetry } from '@/components/sections/OpenSourceTelemetry';
import { Footer } from '@/components/layout/Footer';
import {
  getPortfolioCaseStudies,
  getPortfolioExperiences,
  getPortfolioRepositories,
  getPortfolioTechStack,
  getPublishedArticles,
  getSiteProfile,
} from '@/lib/cms';

export const revalidate = 3600;

export default async function HomePage() {
  const [profile, caseStudies, experiences, articles, techStack, repositories] =
    await Promise.all([
      getSiteProfile(),
      getPortfolioCaseStudies(),
      getPortfolioExperiences(),
      getPublishedArticles(),
      getPortfolioTechStack(),
      getPortfolioRepositories(),
    ]);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-white dark:bg-[#0B0C0F]">
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <AboutSection profile={profile} />
        <CaseStudies caseStudies={caseStudies} />
        <ExperienceTimeline experiences={experiences} profile={profile} />
        <FeaturedArticles articles={articles} />
        <TechMatrix techStack={techStack} />
        <OpenSourceTelemetry
          repositories={repositories}
          fallbackTotals={profile.fallbackContributionTotals}
          githubHandle={profile.githubHandle}
        />
      </main>
      <Footer profile={profile} />
    </div>
  );
}
