'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { ImageGenerationHandle } from 'img-fx';
import { useTheme } from '@/context/ThemeProvider';
import { isWebGLAvailable } from '@/lib/webgl';
import { cn } from '@/lib/utils';

const BotAvatarDynamic = dynamic(
  () => import('bot-avatars').then((mod) => mod.BotAvatar),
  { ssr: false }
);

const ThinkingOrbDynamic = dynamic(
  () => import('thinking-orbs').then((mod) => mod.ThinkingOrb),
  { ssr: false }
);

const BorderBeamDynamic = dynamic(
  () => import('border-beam').then((mod) => mod.BorderBeam),
  { ssr: false }
);

const MetalFxDynamic = dynamic(
  () => import('metal-fx').then((mod) => mod.MetalFx),
  { ssr: false }
);

const ImageGenerationDynamic = dynamic(
  () => import('img-fx').then((mod) => mod.ImageGeneration),
  { ssr: false }
);

export function AiBotAvatar({
  working = false,
  size = 28,
  className,
}: {
  working?: boolean;
  size?: number;
  className?: string;
}) {
  const { theme } = useTheme();
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full',
        className
      )}
      style={{ width: size, height: size }}
    >
      <BotAvatarDynamic
        type="mech"
        shading="plastic"
        state={working ? 'working' : 'default'}
        size={size}
        color={theme === 'dark' ? '#adfa1d' : '#171717'}
        ink={theme === 'dark' ? '#0a0a0a' : '#fafafa'}
        theme={theme}
      />
    </span>
  );
}

export function AiThinkingOrb({
  size = 20,
  className,
}: {
  size?: 20 | 32 | 64;
  className?: string;
}) {
  const { theme } = useTheme();
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <ThinkingOrbDynamic
        state="composing"
        size={size}
        theme={theme}
        color={theme === 'dark' ? '#adfa1d' : '#3f6212'}
      />
    </span>
  );
}

export function MonochromeBorderBeam({
  children,
  borderRadius = 24,
  strength = 0.75,
  className,
}: {
  children: React.ReactNode;
  borderRadius?: number;
  strength?: number;
  className?: string;
}) {
  const { theme } = useTheme();
  return (
    <BorderBeamDynamic
      colorVariant="mono"
      size="md"
      theme={theme}
      staticColors
      strength={strength}
      glowSize={0.85}
      borderRadius={borderRadius}
      className={cn('w-full', className)}
    >
      {children}
    </BorderBeamDynamic>
  );
}

export function LiquidMetalCircle({
  children,
  strength = 0.85,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const { theme } = useTheme();
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    setWebglReady(isWebGLAvailable());
  }, []);

  if (!webglReady) {
    return <span className={cn('inline-flex', className)}>{children}</span>;
  }

  return (
    <MetalFxDynamic
      variant="circle"
      theme={theme}
      strength={strength}
      innerShadow
      className={cn('inline-flex', className)}
    >
      {children}
    </MetalFxDynamic>
  );
}

export function EditorialImageReveal({
  src,
  alt,
  width,
  height,
  className,
  imgClassName,
  borderRadius = 16,
  priority = false,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  imgClassName?: string;
  borderRadius?: number;
  priority?: boolean;
}) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const handleRef = useRef<ImageGenerationHandle | null>(null);

  useEffect(() => {
    setMounted(true);
    setWebglReady(isWebGLAvailable());
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setReducedMotion(true);
    }
  }, []);

  useEffect(() => {
    if (!mounted || !webglReady || reducedMotion) return;
    const timer = window.setTimeout(() => {
      handleRef.current?.triggerReveal({ hold: 'manual' });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [mounted, webglReady, reducedMotion, src]);

  const fallbackImg = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? undefined : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={cn('block h-full w-full object-cover', imgClassName)}
    />
  );

  if (!mounted || !webglReady || reducedMotion) {
    return (
      <div
        className={cn('relative overflow-hidden', className)}
        style={{ borderRadius }}
      >
        {fallbackImg}
      </div>
    );
  }

  return (
    <ImageGenerationDynamic
      ref={handleRef}
      preset="pixels-mechanic"
      theme={theme}
      images={src}
      autoReveal={false}
      borderRadius={borderRadius}
      cardBg={theme === 'dark' ? '#0d0d0d' : '#f5f5f5'}
      colors={
        theme === 'dark'
          ? ['#0d0d0d', '#1f1f1f', '#3a3a3a', '#adfa1d', '#fafafa']
          : ['#f5f5f5', '#e5e5e5', '#a3a3a3', '#3f6212', '#171717']
      }
      className={cn('block w-full', className)}
    >
      <div
        className="relative w-full overflow-hidden"
        style={{
          aspectRatio: `${width} / ${height}`,
          borderRadius,
        }}
      >
        {fallbackImg}
      </div>
    </ImageGenerationDynamic>
  );
}

export function LiquidCategoryTabs({
  tabs,
  selected,
  onSelect,
}: {
  tabs: string[];
  selected: string;
  onSelect: (tab: string) => void;
}) {
  return (
    <div
      className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
      role="tablist"
      aria-label="Filter articles by category"
    >
      {tabs.map((cat) => {
        const active = selected === cat;
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(cat)}
            className={cn(
              'relative inline-flex h-9 min-w-[52px] items-center justify-center whitespace-nowrap rounded-full border px-3.5 text-[13px] font-medium leading-none transition-colors after:absolute after:-inset-y-1 after:inset-x-0 after:content-[""] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111318] focus-visible:ring-offset-2 dark:focus-visible:ring-[#adfa1d] dark:focus-visible:ring-offset-[#0a0a0a]',
              active
                ? 'border-[#111318] bg-[#111318] text-white dark:border-[#adfa1d] dark:bg-[#adfa1d] dark:text-[#0a0a0a]'
                : 'border-[#E2E5EB] bg-[#F7F8FA] text-[#525660] hover:border-[#C5CAD3] hover:text-[#111318] dark:border-zinc-800 dark:bg-zinc-900/70 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-white'
            )}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}

export function LiquidActionGroup({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { theme } = useTheme();
  const [LiquidMod, setLiquidMod] = useState<
    typeof import('liquid-gooey').Liquid | null
  >(null);

  useEffect(() => {
    let active = true;
    import('liquid-gooey').then((mod) => {
      if (active) setLiquidMod(() => mod.Liquid);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!LiquidMod) {
    return (
      <div className={cn('flex flex-wrap items-center gap-2', className)}>
        {children}
      </div>
    );
  }

  const LiquidGroup = LiquidMod;
  const LiquidItem = LiquidMod.Item;
  const items = React.Children.toArray(children).filter(Boolean);

  return (
    <LiquidGroup
      blur={4}
      contrast={15}
      fill={theme === 'dark' ? '#171717' : '#f4f5f7'}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      {items.map((child, idx) => (
        <LiquidItem key={idx} effect="morph" observe>
          {child}
        </LiquidItem>
      ))}
    </LiquidGroup>
  );
}
