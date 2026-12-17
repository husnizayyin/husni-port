import { getPortfolioCaseStudies, getPublishedArticles, getSiteProfile } from '@/lib/cms';
import { SITE_FAQS, SITE_URL } from '@/lib/seo';

export const revalidate = 3600;

export async function GET() {
  const [profile, articles, caseStudies] = await Promise.all([
    getSiteProfile(),
    getPublishedArticles(),
    getPortfolioCaseStudies(),
  ]);

  const lines: string[] = [
    `# ${profile.name} (${SITE_URL})`,
    '',
    `> Senior Full-Stack Software Engineer (5+ years) specializing in Next.js 15, Payload CMS v3, PostgreSQL, Flutter, and custom Shopify Apps (Remix, Checkout UI Extensions, Shopify Functions).`,
    '',
    '## Core Profile',
    `- Name: ${profile.name}`,
    `- Role: ${profile.role}`,
    `- Location: ${profile.location} (${profile.timezone})`,
    `- Availability: ${profile.availability}`,
    `- Email: ${profile.email}`,
    `- GitHub: https://github.com/${profile.githubHandle || 'husnizayyin'}`,
    `- LinkedIn: https://www.linkedin.com/in/husnizayn/`,
    '',
    '## Services & FAQ',
    `URL: ${SITE_URL}/services/shopify-nextjs-developer`,
    '',
    ...SITE_FAQS.flatMap((faq) => [`### ${faq.question}`, faq.answer, '']),
    '## Selected Production Systems',
    '',
    ...caseStudies.map(
      (cs) => `- **${cs.title}** (${cs.tags.join(', ')}): ${cs.summary.replace(/\s+/g, ' ').trim()}`
    ),
    '',
    `## Published Engineering Articles (${articles.length})`,
    '',
  ];

  for (const article of articles) {
    lines.push(`### ${article.title}`);
    lines.push(`- URL: ${SITE_URL}/articles/${article.slug}`);
    lines.push(`- Category: ${article.category} | Published: ${article.publishedIso} | Read time: ${article.readTime}`);
    lines.push(`- Tags: ${article.tags.join(', ')}`);
    lines.push(`- Summary: ${(article.meta?.description || article.excerpt || article.subtitle).replace(/\s+/g, ' ').trim()}`);
    if (article.keyTakeaways.length > 0) {
      lines.push('- Key Takeaways:');
      for (const point of article.keyTakeaways) {
        lines.push(`  - ${point.replace(/\s+/g, ' ').trim()}`);
      }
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
