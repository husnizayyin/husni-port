'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight, Flame, GitCommitHorizontal, GitFork, Star, Zap } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import type { CmsRepositoryItem } from '@/lib/cms-types';
import { SectionDividerTicks } from '@/components/shell/SiteShell';
import { cn } from '@/lib/utils';

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

const YEARS = ['2026', '2025', '2024', '2023', '2022'] as const;
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

function formatReadableDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const d = new Date(Date.UTC(parts[0]!, parts[1]! - 1, parts[2]!));
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function useAnimatedNumber(target: number, durationMs = 480) {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const from = currentRef.current;
    if (from === target) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(from + (target - from) * eased);
      currentRef.current = val;
      setDisplay(val);
      if (t < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, durationMs]);

  return display;
}

interface OpenSourceTelemetryProps {
  repositories: CmsRepositoryItem[];
  fallbackTotals: Record<string, number>;
  githubHandle: string;
}

export function OpenSourceTelemetry({
  repositories,
  fallbackTotals,
  githubHandle,
}: OpenSourceTelemetryProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const heatmapInView = useInView(cardRef, { once: true, margin: '-80px' });

  const [selectedYear, setSelectedYear] = useState<string>('2026');
  const [waveTick, setWaveTick] = useState<number>(0);
  const [contribStatus, setContribStatus] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [contribMap, setContribMap] = useState<Record<string, ContributionDay[]>>({});
  const [totals, setTotals] = useState<Record<string, number>>(fallbackTotals);
  const [hoveredCell, setHoveredCell] = useState<{
    w: number;
    d: number;
    day: ContributionDay;
  } | null>(null);
  const [spotlightLevel, setSpotlightLevel] = useState<number | null>(null);

  const [repos, setRepos] = useState<CmsRepositoryItem[]>(repositories);

  useEffect(() => {
    let active = true;
    fetch(`https://github-contributions-api.jogruber.de/v4/${githubHandle}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active) return;
        if (!json?.contributions) {
          setContribStatus('unavailable');
          return;
        }
        const grouped: Record<string, ContributionDay[]> = {};
        YEARS.forEach((yr) => {
          grouped[yr] = (json.contributions as ContributionDay[]).filter((c) =>
            c.date.startsWith(yr)
          );
        });
        setContribMap(grouped);
        if (json.total) {
          setTotals((prev) => ({ ...prev, ...json.total }));
        }
        setContribStatus('ready');
      })
      .catch(() => {
        if (active) setContribStatus('unavailable');
      });

    fetch(`https://api.github.com/users/${githubHandle}/repos?sort=updated&per_page=30`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !Array.isArray(data)) return;
        setRepos((prev) =>
          prev.map((cur) => {
            const match = data.find(
              (item: { name?: string }) =>
                item.name?.toLowerCase() === cur.name.toLowerCase()
            );
            if (!match) return cur;
            return {
              ...cur,
              stars: match.stargazers_count ?? cur.stars,
              forks: match.forks_count ?? cur.forks,
            };
          })
        );
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [githubHandle]);

  const days = useMemo(() => contribMap[selectedYear] ?? [], [contribMap, selectedYear]);

  const { weeks, monthLabels, stats } = useMemo(() => {
    const cols: (ContributionDay | null)[][] = [];
    let current: (ContributionDay | null)[] = [];
    if (days.length > 0) {
      const [y, m, d] = days[0]!.date.split('-').map(Number);
      const pad = new Date(Date.UTC(y!, m! - 1, d!)).getUTCDay();
      for (let i = 0; i < pad; i++) current.push(null);
    }
    days.forEach((day) => {
      current.push(day);
      if (current.length === 7) {
        cols.push(current);
        current = [];
      }
    });
    if (current.length > 0) {
      while (current.length < 7) current.push(null);
      cols.push(current);
    }

    const labels: Array<{ col: number; label: string }> = [];
    let lastMonth = -1;
    cols.forEach((col, cIdx) => {
      const firstReal = col.find(Boolean);
      if (!firstReal) return;
      const monthIdx = Number(firstReal.date.split('-')[1]) - 1;
      if (monthIdx !== lastMonth && monthIdx >= 0 && monthIdx < 12) {
        if (labels.length === 0 || cIdx - labels[labels.length - 1]!.col >= 3) {
          labels.push({ col: cIdx, label: MONTH_SHORT[monthIdx]! });
        }
        lastMonth = monthIdx;
      }
    });

    let longestStreak = 0;
    let runningStreak = 0;
    let peakCount = 0;
    let activeDays = 0;
    for (const day of days) {
      if (day.count > 0) {
        activeDays++;
        runningStreak++;
        if (runningStreak > longestStreak) longestStreak = runningStreak;
        if (day.count > peakCount) peakCount = day.count;
      } else {
        runningStreak = 0;
      }
    }

    return {
      weeks: cols,
      monthLabels: labels,
      stats: { longestStreak, peakCount, activeDays },
    };
  }, [days]);

  const targetTotal = totals[selectedYear] ?? 0;
  const animatedTotal = useAnimatedNumber(targetTotal);
  const animatedStreak = useAnimatedNumber(stats.longestStreak, 420);
  const animatedActiveDays = useAnimatedNumber(stats.activeDays, 460);

  const pinnedRepos = useMemo(() => repos.slice(0, 4), [repos]);

  // Monochrome editorial intensity scale
  const levelClasses = [
    'bg-[#ECEEF2] dark:bg-zinc-800/80',
    'bg-[#CFD4DD] dark:bg-zinc-700',
    'bg-[#9CA3AF] dark:bg-zinc-500',
    'bg-[#4B5160] dark:bg-zinc-300',
    'bg-[#111318] dark:bg-white',
  ];

  const handleSelectYear = (yr: string) => {
    if (yr === selectedYear) return;
    setSelectedYear(yr);
    setHoveredCell(null);
    setWaveTick((n) => n + 1);
  };

  return (
    <div className="mx-auto max-w-[1200px] border-x border-[var(--p-rail)]">
      <SectionDividerTicks />
      <section
        id="opensource"
        aria-label="GitHub Telemetry and Open Source Repositories"
        className="scroll-mt-24 px-6 py-12 sm:px-10 sm:py-20 lg:py-24"
      >
        <div>
          {/* Header */}
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="font-mono text-[12px] uppercase tracking-normal text-[var(--p-muted)]">
                Telemetry
              </p>
              <h2 className="mt-2 text-[32px] font-medium leading-[42px] tracking-[-0.04em] text-[var(--p-fg)]">
                Open source activity
              </h2>
              <p className="mt-2 text-[15px] leading-[1.6] text-[var(--p-muted)]">
                Consistent daily shipping and public repositories on GitHub.
              </p>
            </div>

            <a
              href={`https://github.com/${githubHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 self-start rounded-full border border-[var(--p-border)] bg-[var(--p-card)] px-4 py-2 text-[13.5px] font-medium text-[var(--p-fg)] transition-colors hover:border-[var(--p-fg)]/40 md:self-end"
            >
              <SiGithub className="h-4 w-4" />
              <span>@{githubHandle}</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          {/* Heatmap Container */}
          <div
            ref={cardRef}
            className="relative mt-8 overflow-hidden rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5 sm:mt-10 sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-start">
              <div>
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-[34px] font-semibold leading-none tabular-nums tracking-[-0.04em] text-[var(--p-fg)]">
                    {animatedTotal.toLocaleString('en-US')}
                  </span>
                  <span className="text-[14px] text-[var(--p-muted)]">
                    contributions in {selectedYear}
                  </span>
                </div>

                <div className="mt-2 flex min-h-[1.25rem] items-center gap-2 font-mono text-[11.5px] tracking-normal text-[var(--p-muted)]">
                  {hoveredCell ? (
                    <span className="text-[var(--p-fg)]">
                      <strong>{hoveredCell.day.count}</strong>{' '}
                      {hoveredCell.day.count === 1 ? 'commit' : 'commits'} on{' '}
                      {formatReadableDate(hoveredCell.day.date)}
                    </span>
                  ) : spotlightLevel !== null ? (
                    <span>Highlighting intensity level {spotlightLevel}</span>
                  ) : (
                    <span>Tap or hover any day to inspect commits</span>
                  )}
                </div>
              </div>

              {/* Year Selector Pills (single-row scroll on mobile to avoid orphan 2022) */}
              <div
                className="ui-scroll flex flex-nowrap gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
                role="tablist"
                aria-label="Contribution year"
              >
                {YEARS.map((yr) => {
                  const active = selectedYear === yr;
                  return (
                    <button
                      key={yr}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleSelectYear(yr)}
                      className={cn(
                        'relative inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full px-3.5 py-2 font-mono text-[12px] tracking-normal transition-colors sm:min-h-[36px] sm:py-1.5',
                        active
                          ? 'text-[var(--p-bg)]'
                          : 'border border-[var(--p-border)] bg-[var(--p-card-deep)] text-[var(--p-muted)] hover:text-[var(--p-fg)]'
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="gh-year-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[var(--p-fg)]"
                        />
                      )}
                      <span className="relative z-10">{yr}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 52x7 Heatmap Grid */}
            <div
              className="mt-6 overflow-x-auto rounded-xl border border-[var(--p-border)] bg-[var(--p-card-deep)] p-4 sm:p-5"
              onMouseLeave={() => setHoveredCell(null)}
            >
            {contribStatus === 'loading' ? (
              <div className="flex min-h-[132px] items-center justify-center font-mono text-[12px] text-[var(--p-muted)]">
                Loading live GitHub contributions for {selectedYear}...
              </div>
            ) : contribStatus === 'unavailable' || weeks.length === 0 ? (
              <div className="flex min-h-[132px] flex-col items-center justify-center gap-2 text-center">
                <p className="font-mono text-[12px] text-[var(--p-muted)]">
                  Live GitHub contribution telemetry is temporarily unavailable.
                </p>
                <a
                  href={`https://github.com/${githubHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[12px] font-medium text-[var(--p-fg)] underline underline-offset-4"
                >
                  <span>Inspect live profile on GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : (
            <div className="w-full min-w-[720px]">
              <div className="mb-2 flex items-center gap-2.5">
                <div className="w-7 shrink-0" aria-hidden="true" />
                <div className="relative h-4 flex-1 font-mono text-[10px] text-[#8B919E] dark:text-zinc-500">
                  {monthLabels.map((m) => (
                    <span
                      key={`${selectedYear}-${m.label}-${m.col}`}
                      style={{ left: `${(m.col / Math.max(1, weeks.length)) * 100}%` }}
                      className="absolute top-0 whitespace-nowrap"
                    >
                      {m.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-stretch gap-2.5">
                <div className="grid w-7 shrink-0 grid-rows-7 gap-[4px] font-mono text-[9.5px] text-[#8B919E] dark:text-zinc-500">
                  <span className="flex items-center" />
                  <span className="flex items-center">Mon</span>
                  <span className="flex items-center" />
                  <span className="flex items-center">Wed</span>
                  <span className="flex items-center" />
                  <span className="flex items-center">Fri</span>
                  <span className="flex items-center" />
                </div>

                <div
                  key={`${selectedYear}-${waveTick}`}
                  style={{
                    gridTemplateColumns: `repeat(${Math.max(1, weeks.length)}, minmax(0, 1fr))`,
                  }}
                  className="grid flex-1 gap-[4px]"
                >
                  {weeks.map((week, wIdx) => (
                    <motion.div
                      key={wIdx}
                      initial={heatmapInView ? { opacity: 0, scale: 0.9 } : false}
                      animate={heatmapInView ? { opacity: 1, scale: 1 } : undefined}
                      transition={{
                        duration: 0.3,
                        delay: Math.min(wIdx * 0.008, 0.4),
                      }}
                      className="grid grid-rows-7 gap-[4px]"
                    >
                      {week.map((day, dIdx) => {
                        if (!day) {
                          return (
                            <div
                              key={`empty-${wIdx}-${dIdx}`}
                              className="aspect-square w-full"
                            />
                          );
                        }

                        const isHovered =
                          hoveredCell?.w === wIdx && hoveredCell?.d === dIdx;
                        const dimmed =
                          spotlightLevel !== null && day.level !== spotlightLevel;

                        return (
                          <button
                            key={day.date}
                            type="button"
                            aria-label={`${day.count} commits on ${day.date}`}
                            onMouseEnter={() => setHoveredCell({ w: wIdx, d: dIdx, day })}
                            onFocus={() => setHoveredCell({ w: wIdx, d: dIdx, day })}
                            onClick={() => setHoveredCell({ w: wIdx, d: dIdx, day })}
                            className={cn(
                              'relative aspect-square w-full rounded-[3px] transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-[var(--brand-text)]',
                              levelClasses[day.level] ?? levelClasses[0],
                              isHovered && 'z-20 scale-125 ring-2 ring-[#111318] dark:ring-white',
                              dimmed && 'opacity-20'
                            )}
                          />
                        );
                      })}
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
            )}
          </div>

          {/* Bottom Metrics + Intensity Legend */}
          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card-deep)] px-3.5 py-1.5 font-mono text-[11px] text-[var(--p-muted)]">
                <Flame className="h-3.5 w-3.5 text-[var(--p-fg)]" />
                <span>
                  Streak: <strong className="text-[var(--p-fg)]">{animatedStreak}d</strong>
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card-deep)] px-3.5 py-1.5 font-mono text-[11px] text-[var(--p-muted)]">
                <Zap className="h-3.5 w-3.5 text-[var(--p-fg)]" />
                <span>
                  Peak: <strong className="text-[var(--p-fg)]">{stats.peakCount}/day</strong>
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--p-border)] bg-[var(--p-card-deep)] px-3.5 py-1.5 font-mono text-[11px] text-[var(--p-muted)]">
                <GitCommitHorizontal className="h-3.5 w-3.5 text-[var(--p-fg)]" />
                <span>
                  Active:{' '}
                  <strong className="text-[var(--p-fg)]">{animatedActiveDays} days</strong>
                </span>
              </div>
            </div>

            <div
              className="flex items-center gap-1 font-mono text-[10.5px] text-[var(--p-muted)]"
              onMouseLeave={() => setSpotlightLevel(null)}
            >
              <span>Less</span>
              {[0, 1, 2, 3, 4].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  aria-label={`Highlight intensity level ${lvl}`}
                  onMouseEnter={() => setSpotlightLevel(lvl)}
                  onClick={() => setSpotlightLevel((prev) => (prev === lvl ? null : lvl))}
                  className="inline-flex h-11 w-7 items-center justify-center rounded-md sm:h-7 sm:w-5"
                >
                  <span
                    className={cn(
                      'block h-3 w-3 rounded-[3px] transition-transform',
                      levelClasses[lvl],
                      spotlightLevel === lvl && 'scale-125 ring-2 ring-[#111318] dark:ring-white'
                    )}
                  />
                </button>
              ))}
              <span>More</span>
            </div>
          </div>
        </div>

          {/* 4 Curated Pinned Repositories */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {pinnedRepos.map((repo) => (
              <a
                key={repo.name}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-2xl border border-[var(--p-border)] bg-[var(--p-card)] p-5 transition-colors hover:border-[var(--p-fg)]/35"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--p-surface)] px-2.5 py-0.5 font-mono text-[11px] tracking-normal text-[var(--p-fg)]">
                      {repo.language}
                    </span>
                    <div className="flex items-center gap-3 font-mono text-[12px] tracking-normal text-[var(--p-muted)]">
                      {repo.stars > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 text-[var(--brand-text)]" />
                          {repo.stars}
                        </span>
                      )}
                      {repo.forks > 0 && (
                        <span className="inline-flex items-center gap-1">
                          <GitFork className="h-3.5 w-3.5" />
                          {repo.forks}
                        </span>
                      )}
                      <ArrowUpRight className="h-4 w-4 text-[var(--p-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--p-fg)]" />
                    </div>
                  </div>

                  <h3 className="mt-4 font-mono text-[15px] font-medium tracking-normal text-[var(--p-fg)]">
                    {repo.name}
                  </h3>

                  <p className="mt-1.5 text-[13.5px] leading-[1.6] text-[var(--p-muted)]">
                    {repo.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--p-border)] pt-3.5">
                  {repo.topics.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-[var(--p-card-deep)] px-2.5 py-0.5 font-mono text-[10.5px] tracking-normal text-[var(--p-muted)]"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
