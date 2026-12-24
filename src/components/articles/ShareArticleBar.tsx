'use client';

import React, { useEffect, useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';
import { FaInstagram, FaLinkedinIn, FaWhatsapp, FaXTwitter } from 'react-icons/fa6';
import type { CmsArticle } from '@/lib/cms-types';
import { trackEvent } from '@/lib/analytics';
import { LiquidActionGroup } from '@/components/ui/LibrariesFx';
import { StoryShareModal } from './StoryShareModal';

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://husnizayn.com').replace(/\/$/, '');

interface ShareArticleBarProps {
  article: CmsArticle;
  authorName: string;
  variant?: 'compact' | 'footer';
}

export function ShareArticleBar({ article, authorName, variant = 'compact' }: ShareArticleBarProps) {
  const [copied, setCopied] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState(`${SITE_URL}/articles/${article.slug}`);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setShareUrl(`${window.location.origin}/articles/${article.slug}`);
      setCanNativeShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function');
    }
  }, [article.slug]);

  const shareTitle = `${article.title} | Husni Zayyin Ansori`;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(shareTitle);
  const encodedWhatsApp = encodeURIComponent(`${article.title}\n\n${shareUrl}`);

  const platforms = [
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      Icon: FaLinkedinIn,
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
      Icon: FaXTwitter,
    },
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodedWhatsApp}`,
      Icon: FaWhatsapp,
    },
  ] as const;

  const recordShare = (method: string) => {
    trackEvent('article_share', {
      share_method: method,
      article_slug: article.slug,
      article_title: article.title,
      article_category: article.category,
    });
  };

  const handleCopyLink = async () => {
    recordShare('copy_link');
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleNativeShare = async () => {
    recordShare('native_share');
    try {
      await navigator.share({
        title: shareTitle,
        text: article.excerpt,
        url: shareUrl,
      });
    } catch {
      // Dismissed
    }
  };

  return (
    <div
      className={
        variant === 'footer'
          ? 'flex flex-col justify-between gap-4 border-t border-[#ECEEF2] pt-8 sm:flex-row sm:items-center dark:border-zinc-800/80'
          : 'flex flex-wrap items-center gap-2'
      }
      aria-label="Share this article"
    >
      {variant === 'footer' ? (
        <div>
          <div className="font-serif text-[22px] font-medium text-[#111318] dark:text-white">
            Share this note
          </div>
          <p className="mt-0.5 text-xs text-[#646973] dark:text-zinc-400">
            Send to a teammate or save the link for reference.
          </p>
        </div>
      ) : (
        <span className="mr-1 text-xs font-medium text-[#8B919E]">Share</span>
      )}

      <LiquidActionGroup>
        {platforms.map(({ name, href, Icon }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share on ${name}`}
            title={`Share on ${name}`}
            onClick={() => recordShare(name.toLowerCase())}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E5EB] bg-white text-[#525660] transition-colors hover:border-[#111318] hover:bg-[#111318] hover:text-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-white dark:hover:bg-white dark:hover:text-[#111318]"
          >
            <Icon className="h-3.5 w-3.5" />
          </a>
        ))}

        <button
          type="button"
          onClick={() => {
            recordShare('instagram_story_open');
            setStoryOpen(true);
          }}
          aria-label="Create 9:16 Instagram Story image"
          title="Download 9:16 Instagram Story OG Frame"
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#111318] px-3.5 text-xs font-medium text-white transition-colors hover:bg-[#232730] dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
        >
          <FaInstagram className="h-3.5 w-3.5" />
          <span>Instagram</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E2E5EB] bg-white px-3.5 text-xs font-medium text-[#111318] transition-colors hover:border-[#111318] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5" />
              <span>Copy link</span>
            </>
          )}
        </button>

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            aria-label="More share options"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E5EB] bg-white text-[#525660] transition-colors hover:border-[#111318] hover:text-[#111318] dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-white dark:hover:text-white"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        )}
      </LiquidActionGroup>

      <StoryShareModal
        article={article}
        authorName={authorName}
        open={storyOpen}
        onClose={() => setStoryOpen(false)}
      />
    </div>
  );
}
