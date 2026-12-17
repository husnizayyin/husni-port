'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { ChatArticlePreview } from '@/lib/cms-types';

/**
 * Renders chat replies cleanly:
 * - Converts markdown links [label](url), bare internal paths (/articles/...), and emails into real clickable links
 * - Converts **bold** into <strong>
 * - Formats bullet lines (* or -) into clean spaced lists
 */
function renderInline(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches: [label](href) | **bold** | bare email | bare internal /articles/... or /#...
  const pattern =
    /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})|(\/(?:articles\/[a-zA-Z0-9/_-]+|articles|services\/[a-zA-Z0-9/_-]+|#[a-zA-Z0-9_-]+)))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const [, , mdLabel, mdHref, boldText, email, internalPath] = match;

    if (mdLabel && mdHref) {
      const cleanLabel = mdLabel.replace(/^\*\*|\*\*$/g, '');
      const isExternal = mdHref.startsWith('http://') || mdHref.startsWith('https://');
      const isMail = mdHref.startsWith('mailto:');

      if (isExternal || isMail) {
        nodes.push(
          <a
            key={`link-${keyIdx++}`}
            href={mdHref}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="inline font-medium text-[var(--p-fg)] underline decoration-[var(--p-fg)]/35 underline-offset-4 transition-colors hover:text-[var(--brand-text)] hover:decoration-[var(--brand-text)]"
          >
            {cleanLabel}
            <ArrowUpRight
              aria-hidden="true"
              className="ml-0.5 inline-block h-3 w-3 shrink-0 align-baseline"
            />
          </a>
        );
      } else {
        nodes.push(
          <Link
            key={`link-${keyIdx++}`}
            href={mdHref}
            className="inline font-medium text-[var(--p-fg)] underline decoration-[var(--p-fg)]/35 underline-offset-4 transition-colors hover:text-[var(--brand-text)] hover:decoration-[var(--brand-text)]"
          >
            {cleanLabel}
            <ArrowUpRight
              aria-hidden="true"
              className="ml-0.5 inline-block h-3 w-3 shrink-0 align-baseline"
            />
          </Link>
        );
      }
    } else if (boldText) {
      // Handle nested markdown link inside **bold** e.g. **[Title](/path)**
      if (boldText.includes('](')) {
        nodes.push(
          <strong key={`b-${keyIdx++}`} className="font-semibold text-[var(--p-fg)]">
            {renderInline(boldText)}
          </strong>
        );
      } else {
        nodes.push(
          <strong key={`b-${keyIdx++}`} className="font-semibold text-[var(--p-fg)]">
            {boldText}
          </strong>
        );
      }
    } else if (email) {
      nodes.push(
        <a
          key={`mail-${keyIdx++}`}
          href={`mailto:${email}`}
          className="font-medium text-[var(--p-fg)] underline decoration-[var(--p-fg)]/35 underline-offset-4 transition-colors hover:text-[var(--brand-text)] hover:decoration-[var(--brand-text)]"
        >
          {email}
        </a>
      );
    } else if (internalPath) {
      nodes.push(
        <Link
          key={`path-${keyIdx++}`}
          href={internalPath}
          className="inline font-medium text-[var(--p-fg)] underline decoration-[var(--p-fg)]/35 underline-offset-4 transition-colors hover:text-[var(--brand-text)] hover:decoration-[var(--brand-text)]"
        >
          {internalPath}
          <ArrowUpRight
            aria-hidden="true"
            className="ml-0.5 inline-block h-3 w-3 shrink-0 align-baseline"
          />
        </Link>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function ChatMessageContent({ text }: { text: string }) {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: number) => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={`ul-${keyPrefix}`} className="my-2 space-y-2">
        {listItems.map((item, i) => (
          <li key={i} className="flex items-start gap-2.5">
            <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--p-muted)]/70" />
            <span className="leading-[1.6]">{renderInline(item)}</span>
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(idx);
      return;
    }

    const bulletMatch = trimmed.match(/^(?:[-*•]|\d+\.)\s+(.*)$/);
    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
    } else {
      flushList(idx);
      blocks.push(
        <p key={`p-${idx}`} className="leading-[1.65]">
          {renderInline(trimmed)}
        </p>
      );
    }
  });

  flushList(lines.length);

  return <div className="space-y-2">{blocks}</div>;
}

function ChatArticleCard({
  article,
  horizontal,
  compact,
}: {
  article: ChatArticlePreview;
  horizontal: boolean;
  compact: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(article.image) && !imgFailed;
  const metaParts = [article.category, article.readTime].filter(Boolean);

  return (
    <Link
      href={article.url}
      className={`group flex min-w-0 overflow-hidden rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] transition-[border-color,transform] duration-200 hover:border-[var(--p-fg)]/35 active:scale-[0.99] motion-reduce:transition-none motion-reduce:active:scale-100 ${
        horizontal ? 'flex-col sm:flex-row' : 'flex-col'
      }`}
    >
      {showImage && (
        <div
          className={`relative shrink-0 overflow-hidden bg-[var(--p-surface)] ${
            horizontal
              ? 'aspect-[16/9] w-full sm:aspect-[16/10] sm:w-[168px]'
              : 'aspect-[16/9] w-full'
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.image}
            alt={article.imageAlt || article.title}
            width={640}
            height={360}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>
      )}

      <div
        className={`flex min-w-0 flex-1 flex-col justify-between ${
          compact ? 'p-2.5' : 'p-3 sm:p-3.5'
        }`}
      >
        <div className="min-w-0">
          {metaParts.length > 0 && (
            <p className="truncate font-mono text-[10.5px] tracking-normal text-[var(--p-muted)]">
              {metaParts.join(' · ')}
            </p>
          )}
          <p
            className={`mt-1 line-clamp-2 font-medium leading-[1.35] text-[var(--p-fg)] transition-colors group-hover:text-[var(--brand-text)] ${
              compact ? 'text-[12.5px]' : 'text-[13.5px]'
            }`}
          >
            {article.title}
          </p>
        </div>

        <span className="mt-2 inline-flex items-center gap-1 font-mono text-[10.5px] tracking-normal text-[var(--p-muted)] transition-colors group-hover:text-[var(--brand-text)]">
          <span>Read article</span>
          <ArrowUpRight aria-hidden="true" className="h-3 w-3 shrink-0" />
        </span>
      </div>
    </Link>
  );
}

export function ChatArticleCards({
  articles,
  compact = false,
}: {
  articles?: ChatArticlePreview[];
  compact?: boolean;
}) {
  if (!articles || articles.length === 0) return null;

  const isSingleHorizontal = !compact && articles.length === 1;

  return (
    <div
      className={
        compact
          ? 'mt-2.5 space-y-2'
          : isSingleHorizontal
            ? 'mt-3.5'
            : 'mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2'
      }
    >
      {articles.map((article) => (
        <ChatArticleCard
          key={article.slug}
          article={article}
          horizontal={isSingleHorizontal}
          compact={compact}
        />
      ))}
    </div>
  );
}
