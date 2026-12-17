'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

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
            className="inline-flex items-baseline gap-0.5 font-medium text-[var(--p-fg)] underline decoration-[var(--p-fg)]/35 underline-offset-4 transition-colors hover:text-[var(--brand-text)] hover:decoration-[var(--brand-text)]"
          >
            <span>{cleanLabel}</span>
            <ArrowUpRight className="inline h-3 w-3 shrink-0 translate-y-[1px]" />
          </a>
        );
      } else {
        nodes.push(
          <Link
            key={`link-${keyIdx++}`}
            href={mdHref}
            className="inline-flex items-baseline gap-0.5 font-medium text-[var(--p-fg)] underline decoration-[var(--p-fg)]/35 underline-offset-4 transition-colors hover:text-[var(--brand-text)] hover:decoration-[var(--brand-text)]"
          >
            <span>{cleanLabel}</span>
            <ArrowUpRight className="inline h-3 w-3 shrink-0 translate-y-[1px]" />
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
          className="inline-flex items-baseline gap-0.5 font-medium text-[var(--p-fg)] underline decoration-[var(--p-fg)]/35 underline-offset-4 transition-colors hover:text-[var(--brand-text)] hover:decoration-[var(--brand-text)]"
        >
          <span>{internalPath}</span>
          <ArrowUpRight className="inline h-3 w-3 shrink-0 translate-y-[1px]" />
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
