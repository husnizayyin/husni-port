import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { SiteShell } from '@/components/shell/SiteShell';
import { HeroSection } from '@/components/sections/HeroSection';
import { EditorialStatement } from '@/components/sections/EditorialStatement';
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
    'Husni Zayyin Ansori | Senior Full-Stack Software Engineer';
  const description =
    'Senior Full-Stack Software Engineer (5+ yrs) architecting scalable Next.js, Payload CMS v3, Flutter & custom Shopify systems for global remote product teams.';
  const ogImage = buildOgImageFromCms(
    profile.meta?.image,
    '/og-image.jpg',
    `${profile.name}: ${profile.role}`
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
      locale: 'en_US',
      alternateLocale: ['id_ID'],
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
    <SiteShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeJsonLd) }}
      />
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <EditorialStatement />
        <CaseStudies caseStudies={caseStudies} />
        <AboutSection profile={profile} />
        <ExperienceTimeline experiences={experiences} />
        <TechMatrix techStack={techStack} />
        <FeaturedArticles articles={articles} />
        <OpenSourceTelemetry
          repositories={repositories}
          fallbackTotals={profile.fallbackContributionTotals}
          githubHandle={profile.githubHandle}
        />
      </main>
      <Footer profile={profile} />
    </SiteShell>
  );
}
