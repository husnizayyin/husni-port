import { getPublishedArticles, getSiteProfile } from '@/lib/cms';
import { SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

export async function GET() {
  const [profile, articles] = await Promise.all([
    getSiteProfile(),
    getPublishedArticles(),
  ]);

  const featured = articles.filter((a) => a.featured);
  const others = articles.filter((a) => !a.featured);

  const lines: string[] = [
    `# ${profile.name} (${SITE_URL.replace(/^https?:\/\//, '')})`,
    '',
    `> Senior Full-Stack Software Engineer (5+ years experience) architecting scalable Next.js, Payload CMS v3, Flutter, PostgreSQL, and custom Shopify app systems for global and Singapore teams.`,
    '',
    `- **Role:** Senior Full-Stack Software Engineer at Archangel Digital Studios (Singapore, Remote)`,
    `- **Education:** Bachelor of Informatics Engineering, Universitas 17 Agustus 1945 Surabaya`,
    `- **Location & Overlap:** ${profile.location} (${profile.timezone}), full workday overlap with Singapore (SGT / UTC+8) & APAC, plus EU overlap`,
    `- **GitHub:** https://github.com/${profile.githubHandle || 'husnizayyin'}`,
    `- **LinkedIn:** https://www.linkedin.com/in/husnizayn/`,
    `- **Contact:** ${profile.email}`,
    '',
    '## Primary Pages',
    '',
    `- [Homepage: Portfolio & Engineering Overview](${SITE_URL}/): Overview of 15+ production systems shipped across Shopify, Next.js, Payload CMS v3, and Flutter.`,
    `- [Custom Shopify App & Next.js Full-Stack Development Services](${SITE_URL}/services/shopify-nextjs-developer): Commercial capabilities, 3-6 week Shopify app delivery timelines, Next.js + Payload CMS v3 architecture advantages, Flutter ERP/HRIS systems, and remote availability FAQ.`,
    `- [Engineering Articles & Production Case Studies](${SITE_URL}/articles): Full index of ${articles.length} technical breakdowns and architecture case notes.`,
    `- [HTML Sitemap](${SITE_URL}/sitemap): Complete categorized directory of all pages and articles on husnizayn.com.`,
    `- [Full LLM Context](${SITE_URL}/llms-full.txt): Expanded markdown summary with key takeaways from every published article.`,
    '',
  ];

  if (featured.length > 0) {
    lines.push('## Flagship Articles & Case Studies', '');
    for (const article of featured) {
      const summary = (article.meta?.description || article.excerpt || article.subtitle).replace(/\s+/g, ' ').trim();
      lines.push(`- [${article.title}](${SITE_URL}/articles/${article.slug}): ${summary}`);
    }
    lines.push('');
  }

  if (others.length > 0) {
    lines.push('## Additional Engineering Articles & Case Studies', '');
    for (const article of others) {
      const summary = (article.meta?.description || article.excerpt || article.subtitle).replace(/\s+/g, ' ').trim();
      lines.push(`- [${article.title}](${SITE_URL}/articles/${article.slug}): ${summary}`);
    }
    lines.push('');
  }

  return new Response(lines.join('\n'), {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
