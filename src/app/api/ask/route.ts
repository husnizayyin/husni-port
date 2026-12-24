import { NextResponse } from 'next/server';
import type { ChatArticlePreview } from '@/lib/cms-types';
import {
  getPortfolioCaseStudies,
  getPortfolioExperiences,
  getPortfolioRepositories,
  getPortfolioTechStack,
  getPublishedArticles,
  getSiteProfile,
} from '@/lib/cms';

export const runtime = 'nodejs';

interface RagChunk {
  id: string;
  source: string;
  title: string;
  url?: string;
  content: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

function scoreChunk(chunk: RagChunk, queryTokens: string[]): number {
  if (queryTokens.length === 0) return 0;
  const titleLower = chunk.title.toLowerCase();
  const contentLower = chunk.content.toLowerCase();
  let score = 0;

  for (const token of queryTokens) {
    if (titleLower.includes(token)) score += 6;
    if (contentLower.includes(token)) score += 2;
  }
  return score;
}

async function buildKnowledgeBase(): Promise<{
  coreProfileText: string;
  chunks: RagChunk[];
  articleBySlug: Map<string, ChatArticlePreview>;
}> {
  const [profile, caseStudies, experiences, techStack, repositories, articles] =
    await Promise.all([
      getSiteProfile(),
      getPortfolioCaseStudies(),
      getPortfolioExperiences(),
      getPortfolioTechStack(),
      getPortfolioRepositories(),
      getPublishedArticles(),
    ]);

  const coreProfileText = [
    `Name: ${profile.name} (${profile.shortName}, ${profile.handle})`,
    `Role: ${profile.role} — ${profile.tagline}`,
    `Location: ${profile.location} (${profile.timezone})`,
    `Availability: ${profile.availability}`,
    `Email: ${profile.email}`,
    `CV / Resume URL: ${profile.cvUrl}`,
    `Headline: ${profile.heroHeadline}`,
    `Summary: ${profile.heroSubheadline}`,
    `Education: ${profile.education.degree}, ${profile.education.university} (GPA ${profile.education.gpa}). ${profile.education.thesis}`,
    `Socials: ${profile.socials.map((s) => `${s.label}: ${s.href}`).join(' | ')}`,
    `Flagship Product (Experiment): Cartivern: Pickup & Delivery (Shopify App, OS 2.0 Theme App Extensions, Remix, TypeScript, Shopify Functions, Prisma, slot capacity limits, postal zones, order tagging, printable packing lists & CSV exports for any Shopify store). Case Study URL: /articles/building-cartivern-shopify-pickup-and-local-delivery-app`,
  ].join('\n');

  const chunks: RagChunk[] = [];

  // Flagship Cartivern chunk
  chunks.push({
    id: 'flagship-cartivern',
    source: 'Experiment / Flagship Product',
    title: 'Cartivern: Pickup & Delivery (Shopify App)',
    url: '/articles/building-cartivern-shopify-pickup-and-local-delivery-app',
    content:
      'Cartivern is Husni Zayyin Ansori Shopify pickup and local delivery management app built with Remix, TypeScript, Online Store 2.0 Theme App Extensions, Checkout UI validation, Shopify Functions, Prisma, and Polaris. Designed for any business on Shopify, it lets customers choose local delivery or store pickup date and time slots, while merchants control lead times, cutoff hours, postal-code delivery zones, slot capacity limits, order tags, printable packing lists, and CSV exports. Read more at /articles/building-cartivern-shopify-pickup-and-local-delivery-app.',
  });

  // Case Studies chunks
  for (const cs of caseStudies) {
    chunks.push({
      id: `case-${cs.id}`,
      source: 'Case Study / Work',
      title: `${cs.title} (${cs.client})`,
      url: '/#work',
      content: [
        `Client: ${cs.client} (${cs.location}, ${cs.period})`,
        `Role: ${cs.role} | Metric: ${cs.heroMetric}`,
        `Summary: ${cs.summary}`,
        `Deliverables: ${cs.deliverables.map((d) => `${d.name} [${d.stack}]: ${d.detail}`).join('; ')}`,
        `Tags: ${cs.tags.join(', ')}`,
      ].join('\n'),
    });
  }

  // Career Experiences chunks
  for (const exp of experiences) {
    chunks.push({
      id: `exp-${exp.company}`,
      source: 'Career Experience',
      title: `${exp.role} at ${exp.company}`,
      url: '/#experience',
      content: [
        `${exp.role} at ${exp.company} (${exp.location}, ${exp.workMode}, ${exp.period})`,
        `Headline: ${exp.headline}`,
        `Description: ${exp.description}`,
        `Highlights: ${exp.highlights.join(' | ')}`,
        `Stack: ${exp.stack.join(', ')}`,
      ].join('\n'),
    });
  }

  // Tech Stack chunk
  chunks.push({
    id: 'tech-stack',
    source: 'Tech Stack',
    title: 'Husni Technical Stack & Tools',
    url: '/#stack',
    content: techStack
      .map((t) => `${t.name} (${t.category}): ${t.role}`)
      .join(' | '),
  });

  // Repositories chunks
  for (const repo of repositories) {
    chunks.push({
      id: `repo-${repo.name}`,
      source: 'Open Source Repository',
      title: `${repo.name} (${repo.language})`,
      url: '/#opensource',
      content: `${repo.name} [${repo.language}, ${repo.category}]: ${repo.description}. Topics: ${repo.topics.join(', ')}.`,
    });
  }

  // Published Articles chunks + preview metadata lookup
  const articleBySlug = new Map<string, ChatArticlePreview>();
  for (const art of articles) {
    const previewImage = art.heroImage?.src || art.meta?.image?.url || undefined;
    const previewImageAlt =
      art.heroImage?.alt || art.meta?.image?.alt || art.title;

    articleBySlug.set(art.slug, {
      slug: art.slug,
      title: art.title,
      url: `/articles/${art.slug}`,
      image: previewImage,
      imageAlt: previewImageAlt,
      category: art.category,
      readTime: art.readTime,
    });

    chunks.push({
      id: `article-${art.slug}`,
      source: 'Article',
      title: art.title,
      url: `/articles/${art.slug}`,
      content: [
        `Article Title: ${art.title}`,
        `URL: /articles/${art.slug}`,
        `Category: ${art.category} | Published: ${art.publishedAt} | Read time: ${art.readTime}`,
        `Excerpt: ${art.excerpt}`,
        art.keyTakeaways?.length
          ? `Key Takeaways: ${art.keyTakeaways.join(' | ')}`
          : '',
        art.tags?.length ? `Tags: ${art.tags.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    });
  }

  return { coreProfileText, chunks, articleBySlug };
}

function extractArticlePreviews(
  answerText: string | null,
  sources: { title: string; url: string }[],
  articleBySlug: Map<string, ChatArticlePreview>,
  topChunks: RagChunk[] = [],
  question = ''
): ChatArticlePreview[] {
  const seen = new Set<string>();
  const previews: ChatArticlePreview[] = [];

  const addSlug = (slug: string) => {
    if (seen.has(slug) || previews.length >= 4) return;
    const article = articleBySlug.get(slug);
    if (article) {
      seen.add(slug);
      previews.push(article);
    }
  };

  if (answerText) {
    const matches = answerText.matchAll(/\/articles\/([a-zA-Z0-9_-]+)/g);
    for (const m of matches) {
      if (m[1]) addSlug(m[1]);
    }
  }

  for (const src of sources) {
    const m = src.url.match(/^\/articles\/([a-zA-Z0-9_-]+)$/);
    if (m?.[1]) addSlug(m[1]);
  }

  const asksForArticles = /\b(article|articles|artikel|blog|post|posts|essay|essays|tulisan|wrote|written|tulis|baca)\b/i.test(
    question
  );

  for (const chunk of topChunks) {
    if (chunk.source !== 'Article' || !chunk.url) continue;
    const m = chunk.url.match(/^\/articles\/([a-zA-Z0-9_-]+)$/);
    if (m?.[1]) addSlug(m[1]);
  }

  if (asksForArticles && previews.length < 4) {
    for (const slug of articleBySlug.keys()) {
      addSlug(slug);
      if (previews.length >= 4) break;
    }
  }

  return previews;
}

function stripDuplicateArticleLinks(
  text: string,
  articles: ChatArticlePreview[]
): string {
  if (!articles.length) return text;

  const lines = text.split('\n');
  const cleaned = lines
    .map((line) => {
      // Remove standalone bullet/list lines that are just an article link
      if (/^\s*([-*•]|\d+\.)?\s*\[[^\]]+\]\(\/articles\/[a-zA-Z0-9_-]+\)\s*$/.test(line)) {
        return '';
      }
      // Replace inline markdown article links with plain title text (cards below handle clicks)
      return line.replace(/\[([^\]]+)\]\(\/articles\/[a-zA-Z0-9_-]+\)/g, '$1');
    })
    .filter((line, idx, arr) => {
      if (line.trim() !== '') return true;
      return idx > 0 && arr[idx - 1].trim() !== '';
    })
    .join('\n')
    .trim();

  return cleaned || 'Husni writes technical notes and architecture breakdowns from real production systems, covering Next.js, Payload CMS v3, custom Shopify apps, and his remote software engineering journey. Feel free to explore his published articles in the cards below.';
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      question?: string;
      history?: ChatMessage[];
    };
    const question = (body.question || '').trim();
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    if (!question) {
      return NextResponse.json(
        { error: 'Question is required.' },
        { status: 400 }
      );
    }

    if (question.length > 600) {
      return NextResponse.json(
        { error: 'Question is too long (max 600 characters).' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured on the server.' },
        { status: 500 }
      );
    }

    // 1. Live RAG Retrieval from Portfolio CMS & Articles
    const { coreProfileText, chunks, articleBySlug } = await buildKnowledgeBase();
    const queryTokens = tokenize(question);

    const ranked = chunks
      .map((chunk) => ({ chunk, score: scoreChunk(chunk, queryTokens) }))
      .sort((a, b) => b.score - a.score);

    const topChunks = ranked.slice(0, 8).map((r) => r.chunk);
    const retrievedContext = topChunks
      .map(
        (c, i) =>
          `[Doc ${i + 1} · ${c.source}] ${c.title}${c.url ? ` (${c.url})` : ''}\n${c.content}`
      )
      .join('\n\n');

    const systemInstruction = `You speak on behalf of Husni Zayyin Ansori's portfolio website (husnizayn.com) in a natural, warm, concise, human tone.

STRICT GROUNDING & STYLE RULES:
1. NEVER sound robotic or refer to yourself as an AI, language model, or RAG system. Write naturally like a helpful studio representative with a warm, engaging opening (2-3 sentences).
2. ONLY answer questions directly related to Husni Zayyin Ansori, his profile, career experience, shipped projects (such as Cartivern, ParentGuide SG, Anyar Group ERP/mobile apps, Mining HRIS), his tech stack, his published articles on this website, his open-source repositories, and how to contact or hire him.
3. NEVER answer general-knowledge, off-topic, news, math, or unrelated questions outside Husni's website. If someone asks something off-topic, politely redirect them in 1-2 natural sentences to ask about Husni's work, articles, or contact info.
4. NEVER invent facts, URLs, prices, or metrics not present in the context.
5. IMPORTANT FOR ARTICLES: The UI automatically displays clickable visual article cards right below your reply. Therefore, when answering about Husni's articles, write a warm 2-3 sentence introduction summarizing the topics he writes about (e.g., Next.js, Payload CMS v3, custom Shopify apps, and his remote engineering journey) and invite the visitor to pick a card below. Do NOT output a bullet list of /articles/... links or raw article URLs. For non-article sections, you may still use clean markdown links like [Selected Work](/#work) or [Services](/services/shopify-nextjs-developer).
6. Keep answers crisp (2-4 sentences). Match the visitor's language (English by default, Indonesian if they ask in Indonesian).

=== CORE PROFILE & CONTACT (ALWAYS AVAILABLE) ===
${coreProfileText}

=== WEBSITE KNOWLEDGE ===
${retrievedContext}`;

    const contents = [
      ...history.map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      })),
      {
        role: 'user',
        parts: [{ text: question }],
      },
    ];

    // Call Gemini REST API directly (zero extra dependency required)
    const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
    let answerText: string | null = null;
    let lastError = '';
    let isBusyOrExhausted = false;

    for (const model of models) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }],
            },
            contents,
            generationConfig: {
              temperature: 0.25,
              maxOutputTokens: 450,
            },
          }),
        }
      );

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const text = data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('')
          .trim();
        if (text) {
          answerText = text;
          break;
        }
      } else {
        lastError = await res.text().catch(() => `HTTP ${res.status}`);
        if (
          res.status === 429 ||
          res.status === 403 ||
          /quota|resource_exhausted|rate.?limit|billing/i.test(lastError)
        ) {
          isBusyOrExhausted = true;
        }
      }
    }

    const rawSources = topChunks
      .filter((c) => c.url && scoreChunk(c, queryTokens) > 0)
      .slice(0, 3)
      .map((c) => ({ title: c.title, url: c.url! }));

    const referencedArticles = extractArticlePreviews(
      answerText,
      rawSources,
      articleBySlug,
      topChunks,
      question
    );
    const articleUrlSet = new Set(referencedArticles.map((a) => a.url));
    const sources = rawSources.filter((s) => !articleUrlSet.has(s.url));

    if (!answerText) {
      console.error('Gemini assistant unavailable:', lastError);

      const politeFallback = isBusyOrExhausted
        ? 'The assistant is taking a short breather right now due to high visitor activity. In the meantime, feel free to explore featured projects at /#work, read articles at /articles, or reach out to Husni directly at husni.zayyin98@gmail.com.'
        : 'Sorry, the assistant is temporarily unavailable right now. You can still browse Husni’s work at /#work, read articles at /articles, or reach out directly at husni.zayyin98@gmail.com.';

      return NextResponse.json(
        {
          answer: politeFallback,
          sources,
          articles: referencedArticles,
        },
        { status: 200 }
      );
    }

    const finalAnswer = stripDuplicateArticleLinks(
      answerText,
      referencedArticles
    );

    return NextResponse.json({
      answer: finalAnswer,
      sources,
      articles: referencedArticles,
    });
  } catch (err) {
    console.error('/api/ask error:', err);
    return NextResponse.json(
      { error: 'Failed to process request.' },
      { status: 500 }
    );
  }
}
