import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';
import { getPayload } from 'payload';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import { ARTICLES, type ArticleSection } from '../data/articles';
import { CAREER_TIMELINE, CASE_STUDIES } from '../data/experience';
import { TECH_STACK } from '../data/techStack';
import { CURATED_REPOSITORIES, FALLBACK_CONTRIBUTION_TOTALS } from '../data/repositories';
import { PROFILE } from '../data/profile';
import { TECH_ICON_MAP } from '../lib/tech-icons';
import type { TECH_ICON_KEYS } from './collections/TechStack';

type TechIconKey = (typeof TECH_ICON_KEYS)[number];

function makeTextNode(text: string) {
  return {
    type: 'text',
    detail: 0,
    format: 0,
    mode: 'normal',
    style: '',
    text,
    version: 1,
  };
}

function sectionsToLexical(sections: ArticleSection[]) {
  const children: { type: string; version: number; [k: string]: unknown }[] = [];

  for (const sec of sections) {
    children.push({
      type: 'heading',
      tag: 'h2',
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
      children: [makeTextNode(sec.heading)],
    });

    for (const p of sec.paragraphs) {
      children.push({
        type: 'paragraph',
        direction: 'ltr',
        format: '',
        indent: 0,
        textFormat: 0,
        textStyle: '',
        version: 1,
        children: [makeTextNode(p)],
      });
    }

    if (sec.bullets && sec.bullets.length > 0) {
      children.push({
        type: 'list',
        listType: 'bullet',
        tag: 'ul',
        start: 1,
        direction: 'ltr',
        format: '',
        indent: 0,
        version: 1,
        children: sec.bullets.map((b, idx) => ({
          type: 'listitem',
          value: idx + 1,
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
          children: [makeTextNode(b)],
        })),
      });
    }

    if (sec.images && sec.images.length > 0) {
      for (const img of sec.images) {
        children.push({
          type: 'block',
          format: '',
          version: 2,
          fields: {
            id: crypto.randomUUID(),
            blockName: '',
            blockType: 'articleImage',
            externalUrl: img.src,
            alt: img.alt,
            caption: img.caption ?? '',
          },
        });
      }
    }

    if (sec.code) {
      children.push({
        type: 'block',
        format: '',
        version: 2,
        fields: {
          id: crypto.randomUUID(),
          blockName: '',
          blockType: 'codeBlock',
          filename: sec.code.filename,
          language: sec.code.language,
          snippet: sec.code.snippet,
        },
      });
    }
  }

  return {
    root: {
      type: 'root',
      children,
      direction: 'ltr' as const,
      format: '' as const,
      indent: 0,
      version: 1,
    },
  };
}

function findIconKey(iconComponent: unknown): TechIconKey {
  for (const [key, comp] of Object.entries(TECH_ICON_MAP)) {
    if (comp === iconComponent) {
      return key as TechIconKey;
    }
  }
  return 'TbApi';
}

async function seed() {
  console.log('Connecting to Neon PostgreSQL via Payload...');
  const { default: configPromise } = await import('../payload.config');
  const payload = await getPayload({ config: configPromise });

  // 1. Seed Site Profile Global
  console.log('Seeding Site Profile global...');
  await payload.updateGlobal({
    slug: 'site-profile',
    data: {
      name: PROFILE.name,
      shortName: PROFILE.shortName,
      handle: PROFILE.handle,
      githubHandle: PROFILE.githubHandle,
      role: PROFILE.role,
      tagline: PROFILE.tagline,
      location: PROFILE.location,
      timezone: PROFILE.timezone,
      availability: PROFILE.availability,
      email: PROFILE.email,
      cvUrl: PROFILE.cvUrl,
      heroHeadline: PROFILE.heroHeadline,
      heroSubheadline: PROFILE.heroSubheadline,
      education: {
        university: PROFILE.education.university,
        degree: PROFILE.education.degree,
        gpa: PROFILE.education.gpa,
        thesis: PROFILE.education.thesis,
      },
      ledger: PROFILE.ledger.map((l) => ({
        label: l.label,
        value: l.value,
        detail: l.detail,
      })),
      socials: PROFILE.socials.map((s) => ({
        platformId: s.id,
        label: s.label,
        href: s.href,
      })),
      fallbackContributionTotals: Object.entries(FALLBACK_CONTRIBUTION_TOTALS).map(
        ([year, total]) => ({ year, total })
      ),
    },
  });

  // 2. Seed Articles
  console.log(`Seeding ${ARTICLES.length} articles...`);
  for (const article of ARTICLES) {
    const existing = await payload.find({
      collection: 'articles',
      where: { slug: { equals: article.slug } },
      limit: 1,
    });

    const data = {
      slug: article.slug,
      title: article.title,
      subtitle: article.subtitle,
      excerpt: article.excerpt,
      category: article.category,
      publishedAt: article.publishedAt,
      publishedIso: article.publishedIso,
      readTime: article.readTime,
      featured: article.featured,
      accent: article.accent,
      liveUrl: article.liveUrl,
      liveDomain: article.liveDomain,
      liveCtaLabel: article.liveCtaLabel,
      repoName: article.repoName,
      repoUrl: article.repoUrl,
      heroImage: article.heroImage
        ? {
            url: article.heroImage.src,
            alt: article.heroImage.alt,
            caption: article.heroImage.caption,
          }
        : undefined,
      tags: article.tags.map((tag) => ({ tag })),
      keyTakeaways: article.keyTakeaways.map((point) => ({ point })),
      content: sectionsToLexical(article.sections),
      _status: 'published' as const,
    };

    if (existing.docs[0]) {
      await payload.update({
        collection: 'articles',
        id: existing.docs[0].id,
        data,
      });
    } else {
      await payload.create({
        collection: 'articles',
        data,
      });
    }
  }

  // 3. Seed Case Studies
  console.log(`Seeding ${CASE_STUDIES.length} case studies...`);
  for (let i = 0; i < CASE_STUDIES.length; i++) {
    const cs = CASE_STUDIES[i]!;
    const existing = await payload.find({
      collection: 'case-studies',
      where: { slug: { equals: cs.id } },
      limit: 1,
    });

    const data = {
      order: i + 1,
      slug: cs.id,
      indexLabel: cs.index,
      title: cs.title,
      subtitle: cs.subtitle,
      client: cs.client,
      location: cs.location,
      period: cs.period,
      role: cs.role,
      accent: cs.accent,
      productsCount: cs.productsCount,
      heroMetric: cs.heroMetric,
      heroMetricLabel: cs.heroMetricLabel,
      summary: cs.summary,
      challenge: cs.challenge,
      architecture: cs.architecture.map((item) => ({ item })),
      outcomes: cs.outcomes.map((o) => ({ value: o.value, label: o.label })),
      deliverables: cs.deliverables.map((d) => ({
        name: d.name,
        stack: d.stack,
        detail: d.detail,
        url: d.url,
        linkType: d.linkType,
      })),
      tags: cs.tags.map((tag) => ({ tag })),
    };

    if (existing.docs[0]) {
      await payload.update({ collection: 'case-studies', id: existing.docs[0].id, data });
    } else {
      await payload.create({ collection: 'case-studies', data });
    }
  }

  // 4. Seed Experiences
  console.log(`Seeding ${CAREER_TIMELINE.length} career experiences...`);
  for (let i = 0; i < CAREER_TIMELINE.length; i++) {
    const exp = CAREER_TIMELINE[i]!;
    const existing = await payload.find({
      collection: 'experiences',
      where: {
        and: [
          { company: { equals: exp.company } },
          { period: { equals: exp.period } },
        ],
      },
      limit: 1,
    });

    const data = {
      order: i + 1,
      company: exp.company,
      location: exp.location,
      workMode: exp.workMode,
      role: exp.role,
      period: exp.period,
      accent: exp.accent,
      headline: exp.headline,
      description: exp.description,
      highlights: exp.highlights.map((text) => ({ text })),
      stack: exp.stack.map((tech) => ({ tech })),
      metrics: exp.metrics.map((m) => ({ value: m.value, label: m.label })),
    };

    if (existing.docs[0]) {
      await payload.update({ collection: 'experiences', id: existing.docs[0].id, data });
    } else {
      await payload.create({ collection: 'experiences', data });
    }
  }

  // 5. Seed Tech Stack
  console.log(`Seeding ${TECH_STACK.length} tech stack items...`);
  for (let i = 0; i < TECH_STACK.length; i++) {
    const item = TECH_STACK[i]!;
    const existing = await payload.find({
      collection: 'tech-stack',
      where: { name: { equals: item.name } },
      limit: 1,
    });

    const data = {
      order: i + 1,
      name: item.name,
      category: item.category,
      color: item.color,
      role: item.role,
      iconKey: findIconKey(item.Icon),
    };

    if (existing.docs[0]) {
      await payload.update({ collection: 'tech-stack', id: existing.docs[0].id, data });
    } else {
      await payload.create({ collection: 'tech-stack', data });
    }
  }

  // 6. Seed Repositories
  console.log(`Seeding ${CURATED_REPOSITORIES.length} curated repositories...`);
  for (let i = 0; i < CURATED_REPOSITORIES.length; i++) {
    const repo = CURATED_REPOSITORIES[i]!;
    const existing = await payload.find({
      collection: 'repositories',
      where: { name: { equals: repo.name } },
      limit: 1,
    });

    const data = {
      order: i + 1,
      name: repo.name,
      description: repo.description,
      language: repo.language,
      category: repo.category,
      stars: repo.stars,
      forks: repo.forks,
      topics: repo.topics.map((topic) => ({ topic })),
      htmlUrl: repo.html_url,
      homepage: repo.homepage,
      updatedAtDate: repo.updated_at,
    };

    if (existing.docs[0]) {
      await payload.update({ collection: 'repositories', id: existing.docs[0].id, data });
    } else {
      await payload.create({ collection: 'repositories', data });
    }
  }

  console.log('✅ Seed completed successfully!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
