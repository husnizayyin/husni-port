'use client';

import React from 'react';
import { Check, Copy } from 'lucide-react';
import type { LexicalContent, LexicalNode } from '@/lib/cms-types';
import { extractNodeText, slugifyHeading } from '@/lib/lexical-utils';
import { MermaidDiagram } from './MermaidDiagram';

// Lexical text format bitmask constants
const IS_BOLD = 1;
const IS_ITALIC = 1 << 1;
const IS_STRIKETHROUGH = 1 << 2;
const IS_UNDERLINE = 1 << 3;
const IS_CODE = 1 << 4;

interface LexicalArticleRendererProps {
  content: LexicalContent;
  copiedFile: string | null;
  onCopySnippet: (filename: string, code: string) => void;
}

function renderInlineNodes(nodes?: LexicalNode[]): React.ReactNode {
  if (!Array.isArray(nodes)) return null;

  return nodes.map((node, idx) => {
    if (node.type === 'linebreak') {
      return <br key={idx} />;
    }

    if (node.type === 'text') {
      let el: React.ReactNode = node.text ?? '';
      const fmt = typeof node.format === 'number' ? node.format : 0;

      if (fmt & IS_CODE) {
        el = (
          <code className="rounded border border-[var(--p-border)] bg-[var(--p-card)] px-1.5 py-0.5 font-mono text-[13.5px] text-[var(--p-fg)]">
            {el}
          </code>
        );
      }
      if (fmt & IS_BOLD) {
        el = <strong className="font-semibold text-[var(--p-fg)]">{el}</strong>;
      }
      if (fmt & IS_ITALIC) {
        el = <em>{el}</em>;
      }
      if (fmt & IS_UNDERLINE) {
        el = <span className="underline underline-offset-4">{el}</span>;
      }
      if (fmt & IS_STRIKETHROUGH) {
        el = <span className="line-through">{el}</span>;
      }
      return <React.Fragment key={idx}>{el}</React.Fragment>;
    }

    if (node.type === 'link' || node.type === 'autolink') {
      const fields = node.fields as { url?: string; newTab?: boolean } | undefined;
      const href = fields?.url ?? node.url ?? '#';
      const newTab = Boolean(fields?.newTab ?? node.newTab ?? href.startsWith('http'));
      return (
        <a
          key={idx}
          href={href}
          target={newTab ? '_blank' : undefined}
          rel={newTab ? 'noopener noreferrer' : undefined}
          className="font-medium text-[var(--p-fg)] underline decoration-[var(--p-border)] underline-offset-4 transition-colors hover:decoration-[var(--p-fg)]"
        >
          {renderInlineNodes(node.children)}
        </a>
      );
    }

    if (Array.isArray(node.children)) {
      return <React.Fragment key={idx}>{renderInlineNodes(node.children)}</React.Fragment>;
    }

    return null;
  });
}

export function LexicalArticleRenderer({
  content,
  copiedFile,
  onCopySnippet,
}: LexicalArticleRendererProps) {
  const nodes = content?.root?.children ?? [];

  // Group nodes by H2 heading into editorial <section> blocks matching original layout 1:1
  const sections: { heading?: string; id?: string; nodes: LexicalNode[] }[] = [];
  let current: { heading?: string; id?: string; nodes: LexicalNode[] } = { nodes: [] };

  for (const node of nodes) {
    if (node.type === 'heading' && node.tag === 'h2') {
      if (current.heading || current.nodes.length > 0) {
        sections.push(current);
      }
      const heading = extractNodeText(node).trim();
      current = {
        heading,
        id: slugifyHeading(heading),
        nodes: [],
      };
    } else {
      current.nodes.push(node);
    }
  }
  if (current.heading || current.nodes.length > 0) {
    sections.push(current);
  }

  const renderBlockNode = (node: LexicalNode, idx: number): React.ReactNode => {
    if (node.type === 'heading' && node.tag === 'h3') {
      return (
        <h3
          key={idx}
          className="text-[20px] font-medium leading-[1.28] tracking-[-0.025em] text-[var(--p-fg)] sm:text-[23px]"
        >
          {renderInlineNodes(node.children)}
        </h3>
      );
    }

    if (node.type === 'paragraph') {
      const text = extractNodeText(node).trim();
      if (!text && (!node.children || node.children.length === 0)) return null;
      return (
        <p
          key={idx}
          className="text-[16px] leading-[1.82] text-[var(--p-fg)]/85"
        >
          {renderInlineNodes(node.children)}
        </p>
      );
    }

    if (node.type === 'list') {
      const isOrdered = node.listType === 'number' || node.tag === 'ol';
      const ListTag = isOrdered ? 'ol' : 'ul';
      const listClass = isOrdered
        ? 'list-decimal space-y-3 pl-5'
        : 'space-y-3 border-l-2 border-[var(--p-border)] pl-5';

      return (
        <ListTag key={idx} className={listClass}>
          {(node.children ?? []).map((item, liIdx) => (
            <li
              key={liIdx}
              className="text-[15.5px] leading-[1.74] text-[var(--p-fg)]/85"
            >
              {renderInlineNodes(item.children)}
            </li>
          ))}
        </ListTag>
      );
    }

    if (node.type === 'quote') {
      return (
        <blockquote
          key={idx}
          className="border-l-2 border-[var(--brand-text)] pl-5 text-[16px] italic leading-[1.8] text-[var(--p-muted)]"
        >
          {renderInlineNodes(node.children)}
        </blockquote>
      );
    }

    if (node.type === 'block' && node.fields) {
      const blockType = node.fields.blockType as string | undefined;

      if (blockType === 'codeBlock') {
        const filename = String(node.fields.filename ?? 'snippet.ts');
        const language = String(node.fields.language ?? '').toLowerCase();
        const snippet = String(node.fields.snippet ?? '');

        if (language === 'mermaid' || filename.toLowerCase().endsWith('.mmd')) {
          return (
            <MermaidDiagram
              key={idx}
              chart={snippet}
              filename={filename}
              isCopied={copiedFile === filename}
              onCopy={() => onCopySnippet(filename, snippet)}
            />
          );
        }

        return (
          <div
            key={idx}
            className="overflow-hidden rounded-[20px] border border-zinc-800 bg-[#111318] text-zinc-100"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
              <span className="font-mono text-[11px] text-zinc-400">{filename}</span>
              <button
                type="button"
                onClick={() => onCopySnippet(filename, snippet)}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[11px] text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                {copiedFile === filename ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-zinc-200">
              <code>{snippet}</code>
            </pre>
          </div>
        );
      }

      if (blockType === 'articleImage') {
        const media = node.fields.media as { url?: string; alt?: string } | null | undefined;
        const externalUrl = node.fields.externalUrl as string | undefined;
        const src = (media && typeof media === 'object' ? media.url : undefined) || externalUrl;
        if (!src) return null;
        const alt = String(node.fields.alt ?? (media && typeof media === 'object' ? media.alt : '') ?? '');
        const caption = node.fields.caption ? String(node.fields.caption) : undefined;

        return (
          <div key={idx} className="mt-6 space-y-6">
            <figure>
              <div className="overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={alt}
                  loading="lazy"
                  className="block h-auto w-full rounded-xl"
                />
              </div>
              {caption && (
                <figcaption className="mt-2.5 text-xs leading-relaxed text-[var(--p-muted)]">
                  {caption}
                </figcaption>
              )}
            </figure>
          </div>
        );
      }
    }

    return null;
  };

  return (
    <div className="mt-12 space-y-12">
      {sections.map((sec, sIdx) => (
        <section
          key={sec.id ?? `section-${sIdx}`}
          id={sec.id}
          className="scroll-mt-28 space-y-5"
        >
          {sec.heading && (
            <h2 className="text-[26px] font-medium leading-[1.2] tracking-[-0.03em] text-[var(--p-fg)] sm:text-[30px]">
              {sec.heading}
            </h2>
          )}
          {sec.nodes.map((node, nIdx) => renderBlockNode(node, nIdx))}
        </section>
      ))}
    </div>
  );
}
