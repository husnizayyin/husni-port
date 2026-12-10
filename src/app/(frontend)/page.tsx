import type { Metadata } from 'next';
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
import {
  SITE_URL,
  buildHomePageJsonLd,
  buildOgImageFromCms,
  serializeJsonLd,
} from '@/lib/seo';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const [profile, caseStudies] = await Promise.all([
    getSiteProfile(),
    getPortfolioCaseStudies(),
  ]);

  const title =
    'Husni Zayyin Ansori | Senior Full-Stack & Shopify App Engineer';
  const description =
    'Senior Software Engineer (5+ yrs) building custom Shopify apps, Next.js platforms, Payload CMS & Flutter enterprise systems across Singapore & global teams.';
  const ogImage = buildOgImageFromCms(
    profile.meta?.image,
    '/og-image.jpg',
    `${profile.name} — ${profile.role}`
  );

  const caseStudyTags = Array.from(
    new Set(caseStudies.flatMap((cs) => cs.tags).slice(0, 10))
  );

  return {
    title: { absolute: title },
    description,
    keywords: [
      profile.name,
      profile.shortName,
      profile.role,
      ...caseStudyTags,
    ],
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      url: SITE_URL,
      siteName: profile.name,
      title,
      description,
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      site: profile.handle,
      creator: profile.handle,
      title,
      description,
      images: [ogImage.url],
    },
  };
}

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

  const homeJsonLd = buildHomePageJsonLd(profile, caseStudies, articles);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-white dark:bg-[#0B0C0F]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd) }}
      />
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
