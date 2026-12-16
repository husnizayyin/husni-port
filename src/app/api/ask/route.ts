import { NextResponse } from 'next/server';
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
    `Flagship Product (Experiment): Cartivern — Easy Delivery & Pickup (Shopify App Store, OS 2.0 Theme App Extensions, Remix, TypeScript, Shopify Functions, Prisma, slot capacity throttling, postal zones, printable kitchen prep sheets). Case Study URL: /articles/building-cartivern-shopify-pickup-and-local-delivery-app`,
  ].join('\n');

  const chunks: RagChunk[] = [];

  // Flagship Cartivern chunk
  chunks.push({
    id: 'flagship-cartivern',
    source: 'Experiment / Flagship Product',
    title: 'Cartivern — Easy Delivery & Pickup (Shopify App)',
    url: '/articles/building-cartivern-shopify-pickup-and-local-delivery-app',
    content:
      'Cartivern is Husni Zayyin Ansori flagship Shopify App Store product built with Remix, TypeScript, Online Store 2.0 Theme App Extensions, Checkout UI validation, Shopify Functions, Prisma, and Polaris. It lets Shopify merchants offer local delivery and store pickup date/time slots, lead times, cutoff hours, postal-code rate zones, slot capacity limits, and printable kitchen prep sheets. Read more at /articles/building-cartivern-shopify-pickup-and-local-delivery-app.',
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

  // Published Articles chunks
  for (const art of articles) {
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

  return { coreProfileText, chunks };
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
    const { coreProfileText, chunks } = await buildKnowledgeBase();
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

    const systemInstruction = `You are the official on-site AI assistant for Husni Zayyin Ansori's portfolio website (husnizayn.com).

STRICT GROUNDING & SCOPE RULES (NEVER VIOLATE):
1. You ONLY answer questions directly related to Husni Zayyin Ansori, his profile, career experience, shipped projects (such as Cartivern, ParentGuide SG, Anyar Group ERP/mobile apps, Mining HRIS), his tech stack, his published articles on this website, his open-source repositories, and how to contact or hire him.
2. NEVER answer general-knowledge, off-topic, news, math, coding homework, or unrelated questions outside Husni's website. If a user asks something unrelated to Husni or this website, politely decline in 1-2 sentences and invite them to ask about Husni's projects, articles, experience, or contact details instead.
3. NEVER invent facts, URLs, prices, or metrics not present in the provided context. Only reference internal website paths (like /articles/..., /#work, /#experiments, /#contact) or Husni's official contact links provided below.
4. Reply concisely (2-5 sentences or short clean bullets), warmly, and professionally. Always match the user's language (Indonesian if they write in Indonesian, English if they write in English).
5. When mentioning an article or section, include its exact path from the context (e.g., /articles/building-cartivern-shopify-pickup-and-local-delivery-app) so the visitor stays inside this website.

=== CORE PROFILE & CONTACT (ALWAYS AVAILABLE) ===
${coreProfileText}

=== RETRIEVED WEBSITE KNOWLEDGE (RAG CONTEXT) ===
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

    const sources = topChunks
      .filter((c) => c.url && scoreChunk(c, queryTokens) > 0)
      .slice(0, 3)
      .map((c) => ({ title: c.title, url: c.url! }));

    if (!answerText) {
      console.error('Gemini RAG unavailable:', lastError);
      const looksIndonesian =
        /\b(apa|siapa|bagaimana|gimana|dimana|kapan|tentang|saya|kamu|artikel|proyek|kontak|hubungi|pengalaman|kerja|bisa|buat|ceritakan|ringkas)\b/i.test(
          question
        );

      const politeFallback = isBusyOrExhausted
        ? looksIndonesian
          ? 'Asisten saat ini sedang beristirahat sejenak karena tingginya kunjungan. Sambil menunggu, kamu tetap bisa menjelajahi proyek unggulan di /#work, membaca catatan teknis di /articles, atau menghubungi Husni secara langsung melalui husni.zayyin98@gmail.com.'
          : 'The assistant is taking a short breather right now due to high visitor activity. In the meantime, feel free to explore featured projects at /#work, read engineering notes at /articles, or reach out to Husni directly at husni.zayyin98@gmail.com.'
        : looksIndonesian
          ? 'Maaf, asisten sedang belum dapat merespons saat ini. Kamu tetap bisa melihat karya Husni di /#work, membaca artikel di /articles, atau menghubungi langsung melalui husni.zayyin98@gmail.com.'
          : 'Sorry, the assistant is temporarily unavailable right now. You can still browse Husni’s work at /#work, read articles at /articles, or reach out directly at husni.zayyin98@gmail.com.';

      return NextResponse.json(
        {
          answer: politeFallback,
          sources,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({
      answer: answerText,
      sources,
    });
  } catch (err) {
    console.error('/api/ask error:', err);
    return NextResponse.json(
      { error: 'Failed to process request.' },
      { status: 500 }
    );
  }
}
