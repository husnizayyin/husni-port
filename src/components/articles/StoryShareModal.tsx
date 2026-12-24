'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Moon, Sun, X } from 'lucide-react';
import type { CmsArticle } from '@/lib/cms-types';
import { trackEvent } from '@/lib/analytics';
import { AiThinkingOrb } from '@/components/ui/LibrariesFx';

interface StoryShareModalProps {
  article: CmsArticle;
  authorName: string;
  open: boolean;
  onClose: () => void;
}

type StoryTheme = 'light' | 'dark';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }

  if (lines.length === maxLines) {
    const usedWordCount = lines.join(' ').split(/\s+/).length;
    if (usedWordCount < words.length) {
      let last = lines[maxLines - 1] ?? '';
      while (last.length > 0 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = `${last}…`;
    }
  }

  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function StoryShareModal({ article, authorName, open, onClose }: StoryShareModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [storyTheme, setStoryTheme] = useState<StoryTheme>('light');
  const [rendering, setRendering] = useState(false);

  const renderStoryCanvas = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setRendering(true);

    if (typeof document !== 'undefined' && document.fonts) {
      try {
        await document.fonts.ready;
      } catch {
        // Continue with fallback fonts
      }
    }

    const W = 1080;
    const H = 1920;
    canvas.width = W;
    canvas.height = H;

    const isDark = storyTheme === 'dark';
    const bg = isDark ? '#0E1015' : '#FFFFFF';
    const surface = isDark ? '#171A21' : '#F4F5F7';
    const ink = isDark ? '#FFFFFF' : '#111318';
    const muted = isDark ? '#9BA1AE' : '#525660';
    const subtle = isDark ? '#262A34' : '#E5E7EB';

    // 1. Background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. Soft Outer Editorial Frame Card
    const padX = 76;
    const padTop = 128;
    const padBottom = 128;

    // Top Masthead Row
    ctx.fillStyle = ink;
    ctx.font = '500 54px "Cormorant Garamond", "Fraunces Variable", Georgia, serif';
    ctx.fillText('Husni', padX, padTop + 44);

    ctx.fillStyle = muted;
    ctx.font = '500 24px "Schibsted Grotesk Variable", system-ui, sans-serif';
    const journalLabel = 'ENGINEERING JOURNAL';
    const labelW = ctx.measureText(journalLabel).width;
    ctx.fillText(journalLabel, W - padX - labelW, padTop + 36);

    // Hairline divider
    ctx.strokeStyle = subtle;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(padX, padTop + 82);
    ctx.lineTo(W - padX, padTop + 82);
    ctx.stroke();

    // Category Pill + Read Time
    const metaY = padTop + 148;
    const pillText = article.category.toUpperCase();
    ctx.font = '600 22px "Schibsted Grotesk Variable", system-ui, sans-serif';
    const pillW = ctx.measureText(pillText).width + 52;
    drawRoundedRect(ctx, padX, metaY - 36, pillW, 54, 27);
    ctx.fillStyle = surface;
    ctx.fill();

    ctx.fillStyle = ink;
    ctx.fillText(pillText, padX + 26, metaY - 1);

    ctx.fillStyle = muted;
    ctx.font = '500 24px "JetBrains Mono Variable", monospace';
    const metaRight = `${article.publishedAt}  ·  ${article.readTime}`;
    const metaRightW = ctx.measureText(metaRight).width;
    ctx.fillText(metaRight, W - padX - metaRightW, metaY - 1);

    // 3. Framed Real Hero Image (16:10 editorial showcase)
    const imgFrameX = padX;
    const imgFrameY = metaY + 46;
    const imgFrameW = W - padX * 2;
    const imgFrameH = 600;

    drawRoundedRect(ctx, imgFrameX, imgFrameY, imgFrameW, imgFrameH, 36);
    ctx.fillStyle = surface;
    ctx.fill();

    const heroSrc = article.heroImage?.src ?? '/og-image.jpg';
    const [heroImg, avatarImg] = await Promise.all([
      loadImage(heroSrc),
      loadImage('/husni-portrait-hd.jpg'),
    ]);

    if (heroImg) {
      const innerPad = 18;
      const ix = imgFrameX + innerPad;
      const iy = imgFrameY + innerPad;
      const iw = imgFrameW - innerPad * 2;
      const ih = imgFrameH - innerPad * 2;

      ctx.save();
      drawRoundedRect(ctx, ix, iy, iw, ih, 24);
      ctx.clip();

      // Cover crop
      const scale = Math.max(iw / heroImg.width, ih / heroImg.height);
      const sw = heroImg.width * scale;
      const sh = heroImg.height * scale;
      const sx = ix + (iw - sw) / 2;
      const sy = iy + (ih - sh) / 2;
      ctx.drawImage(heroImg, sx, sy, sw, sh);
      ctx.restore();
    }

    // 4. Editorial Serif Headline
    const titleStartY = imgFrameY + imgFrameH + 102;
    ctx.fillStyle = ink;
    ctx.font = '500 70px "Cormorant Garamond", "Fraunces Variable", Georgia, serif';
    const titleLines = wrapLines(ctx, article.title, W - padX * 2, 4);
    let cursorY = titleStartY;
    for (const line of titleLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += 82;
    }

    // 5. Generous Full Excerpt (Up to 5 lines so there is no dead whitespace)
    const footerH = 156;
    const footerY = H - padBottom - footerH;
    const tagsRowY = footerY - 82;

    cursorY += 22;
    ctx.fillStyle = muted;
    ctx.font = '400 32px "Schibsted Grotesk Variable", system-ui, sans-serif';
    const fullCopy =
      article.subtitle.length >= article.excerpt.length
        ? article.subtitle
        : article.excerpt;
    const availableForExcerpt = Math.max(150, tagsRowY - cursorY - 36);
    const maxExcerptLines = Math.max(3, Math.min(6, Math.floor(availableForExcerpt / 50)));
    const excerptLines = wrapLines(ctx, fullCopy, W - padX * 2, maxExcerptLines);
    for (const line of excerptLines) {
      ctx.fillText(line, padX, cursorY);
      cursorY += 50;
    }

    // 6. Clean Pill Tags Anchored Above Footer (Strictly Bounded Within Right Margin)
    ctx.font = '500 22px "JetBrains Mono Variable", monospace';
    let tagX = padX;
    const maxTagRight = W - padX;
    for (const tag of article.tags.slice(0, 5)) {
      const tw = ctx.measureText(tag).width + 38;
      if (tagX + tw > maxTagRight) break;
      drawRoundedRect(ctx, tagX, tagsRowY - 34, tw, 48, 24);
      ctx.fillStyle = surface;
      ctx.fill();
      ctx.fillStyle = muted;
      ctx.fillText(tag, tagX + 19, tagsRowY - 3);
      tagX += tw + 14;
    }

    // 7. Bottom Author + CTA Card (Safe above IG Story reply bar)
    drawRoundedRect(ctx, padX, footerY, W - padX * 2, footerH, 32);
    ctx.fillStyle = surface;
    ctx.fill();

    // Circular Author Portrait
    const avatarSize = 86;
    const avatarX = padX + 34;
    const avatarY = footerY + (footerH - avatarSize) / 2;
    if (avatarImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      const s = Math.max(avatarSize / avatarImg.width, avatarSize / avatarImg.height);
      const dw = avatarImg.width * s;
      const dh = avatarImg.height * s;
      ctx.drawImage(avatarImg, avatarX + (avatarSize - dw) / 2, avatarY, dw, dh);
      ctx.restore();
    }

    const textX = avatarX + avatarSize + 26;
    ctx.fillStyle = ink;
    ctx.font = '600 28px "Schibsted Grotesk Variable", system-ui, sans-serif';
    ctx.fillText(authorName, textX, footerY + 70);

    ctx.fillStyle = muted;
    ctx.font = '400 23px "Schibsted Grotesk Variable", system-ui, sans-serif';
    ctx.fillText('husnizayn.com/articles', textX, footerY + 106);

    // Right Pill Badge inside Footer
    const ctaText = 'READ MORE ↗';
    ctx.font = '600 22px "Schibsted Grotesk Variable", system-ui, sans-serif';
    const ctaW = ctx.measureText(ctaText).width + 52;
    const ctaH = 60;
    const ctaX = W - padX - 34 - ctaW;
    const ctaY = footerY + (footerH - ctaH) / 2;
    drawRoundedRect(ctx, ctaX, ctaY, ctaW, ctaH, 30);
    ctx.fillStyle = ink;
    ctx.fill();

    ctx.fillStyle = bg;
    ctx.fillText(ctaText, ctaX + 26, ctaY + 38);

    setRendering(false);
  }, [article, authorName, storyTheme]);

  useEffect(() => {
    if (open) {
      renderStoryCanvas();
    }
  }, [open, renderStoryCanvas]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    trackEvent('article_share', {
      share_method: `instagram_story_9x16_${storyTheme}`,
      article_slug: article.slug,
      article_title: article.title,
      article_category: article.category,
    });
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${article.slug}-ig-story-9x16.png`;
    a.click();
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Instagram Story 9:16 OG Image Frame"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-[28px] bg-white p-5 shadow-2xl sm:p-6 dark:bg-zinc-950"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-[24px] font-medium leading-none text-[#111318] dark:text-white">
              Instagram Story Frame
            </h3>
            <p className="mt-1 font-mono text-[11px] text-[#646973] dark:text-zinc-400">
              1080 × 1920 px · Ratio 9:16
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E5EB] text-[#525660] transition-colors hover:border-[#111318] hover:text-[#111318] dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-white dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Live 9:16 Canvas Preview */}
        <div className="relative mt-4 flex flex-1 items-center justify-center overflow-hidden rounded-[20px] bg-[#F4F5F7] p-3 dark:bg-zinc-900">
          <canvas
            ref={canvasRef}
            className="max-h-[58vh] w-auto rounded-[14px] border border-[#E5E7EB] shadow-md dark:border-zinc-800"
            style={{ aspectRatio: '9 / 16' }}
          />
          {rendering && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-white/80 backdrop-blur-xs dark:bg-zinc-950/80"
            >
              <AiThinkingOrb size={32} />
              <span className="font-mono text-[11px] text-[#525660] dark:text-zinc-300">
                Rendering frame...
              </span>
            </div>
          )}
        </div>

        {/* Controls: Light / Dark Story Frame + Download PNG */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="inline-flex rounded-full border border-[#E2E5EB] bg-[#F4F5F7] p-1 dark:border-zinc-800 dark:bg-zinc-900">
            <button
              type="button"
              onClick={() => setStoryTheme('light')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                storyTheme === 'light'
                  ? 'bg-white text-[#111318] shadow-sm'
                  : 'text-[#646973] hover:text-[#111318] dark:text-zinc-400'
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setStoryTheme('dark')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                storyTheme === 'dark'
                  ? 'bg-[#111318] text-white shadow-sm'
                  : 'text-[#646973] hover:text-[#111318] dark:text-zinc-400'
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Dark</span>
            </button>
          </div>

          <button
            type="button"
            disabled={rendering}
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#232730] disabled:opacity-50 dark:bg-white dark:text-[#111318] dark:hover:bg-zinc-200"
          >
            {rendering ? (
              <AiThinkingOrb size={20} />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{rendering ? 'Rendering...' : 'Download PNG'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
