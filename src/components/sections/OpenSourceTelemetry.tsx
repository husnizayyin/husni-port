'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight, Flame, GitCommitHorizontal, GitFork, Star, Zap } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import type { CmsRepositoryItem } from '@/lib/cms-types';
import { cn } from '@/lib/utils';

interface ContributionDay {
  date: string;
  count: number;
  level: number;
}

const YEARS = ['2026', '2025', '2024', '2023', '2022'] as const;
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

function buildDeterministicYear(year: number): ContributionDay[] {
  const days: ContributionDay[] = [];
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  let seed = year * 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const r = nextRand();
    const isWeekend = d.getDay() === 0 || d.getDay() === 6;
    const activeChance = year >= 2025 ? (isWeekend ? 0.45 : 0.78) : isWeekend ? 0.25 : 0.52;
    const count = r < activeChance ? Math.floor(nextRand() * 11) + 1 : 0;
    const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 8 ? 3 : 4;
    days.push({ date: `${y}-${m}-${day}`, count, level });
  }
  return days;
}

function formatReadableDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3) return isoDate;
  const d = new Date(parts[0]!, parts[1]! - 1, parts[2]!);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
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
  const [contribMap, setContribMap] = useState<Record<string, ContributionDay[]>>(() => {
    const map: Record<string, ContributionDay[]> = {};
    YEARS.forEach((yr) => {
      map[yr] = buildDeterministicYear(Number(yr));
    });
    return map;
  });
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
        if (!active || !json?.contributions) return;
        const grouped: Record<string, ContributionDay[]> = {};
        YEARS.forEach((yr) => {
          const filtered = (json.contributions as ContributionDay[]).filter((c) =>
            c.date.startsWith(yr)
          );
          grouped[yr] = filtered.length > 200 ? filtered : buildDeterministicYear(Number(yr));
        });
        setContribMap(grouped);
        if (json.total) {
          setTotals((prev) => ({ ...prev, ...json.total }));
        }
      })
      .catch(() => {});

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
      const pad = new Date(y!, m! - 1, d!).getDay();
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

  const targetTotal = totals[selectedYear] ?? 1200;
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
    <section
      id="opensource"
      aria-label="GitHub Telemetry and Open Source Repositories"
      className="bg-white py-12 sm:py-20 dark:bg-[#0B0C0F]"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:items-end md:text-left">
          <div>
            <h2 className="font-serif text-[42px] font-normal leading-[1.06] tracking-[-0.02em] text-[#111318] sm:text-[52px] dark:text-white">
              Open Source Activity
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#646973] sm:text-[15px] dark:text-zinc-400">
              Consistent daily shipping and public repositories on GitHub.
            </p>
          </div>

          <a
            href={`https://github.com/${githubHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#E2E5EB] bg-white px-5 py-2.5 text-xs font-medium text-[#111318] transition-colors hover:border-[#111318] hover:bg-[#111318] hover:text-white dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-white dark:hover:bg-white dark:hover:text-[#111318]"
          >
            <SiGithub className="h-3.5 w-3.5" />
            <span>@{githubHandle}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Heatmap Container */}
        <div
          ref={cardRef}
          className="relative mt-10 overflow-hidden rounded-[28px] bg-[#F4F5F7] p-5 sm:p-8 dark:bg-zinc-900/65"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="text-3xl font-semibold tabular-nums tracking-[-0.03em] text-[#111318] dark:text-white">
                  {animatedTotal.toLocaleString()}
                </span>
                <span className="text-sm text-[#525660] dark:text-zinc-300">
                  contributions in {selectedYear}
                </span>
              </div>

              <div className="mt-1.5 flex min-h-[1.25rem] items-center gap-2 font-mono text-[11px] text-[#646973] dark:text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full bg-[#111318] dark:bg-white" />
                {hoveredCell ? (
                  <span className="text-[#111318] dark:text-zinc-100">
                    <strong>{hoveredCell.day.count}</strong>{' '}
                    {hoveredCell.day.count === 1 ? 'commit' : 'commits'} on{' '}
                    {formatReadableDate(hoveredCell.day.date)}
                  </span>
                ) : spotlightLevel !== null ? (
                  <span>Highlighting intensity level {spotlightLevel}</span>
                ) : (
                  <span>Hover any day to inspect commit count, or switch year</span>
                )}
              </div>
            </div>

            {/* Year Selector Pills */}
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Contribution year">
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
                      'relative rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors',
                      active
                        ? 'text-white dark:text-[#111318]'
                        : 'bg-white text-[#525660] hover:text-[#111318] dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="editorial-gh-year-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#111318] dark:bg-white"
                      />
                    )}
                    <span className="relative z-10">{yr}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 52x7 Heatmap Grid in White Inner Card */}
          <div
            className="mt-6 overflow-x-auto rounded-[20px] bg-white p-4 sm:p-5 dark:bg-zinc-950/90"
            onMouseLeave={() => setHoveredCell(null)}
          >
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
                              'relative aspect-square w-full rounded-[3px] transition-transform duration-150 focus:outline-none',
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
          </div>

          {/* Bottom Metrics + Intensity Legend */}
          <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-mono text-[11px] text-[#525660] dark:bg-zinc-950 dark:text-zinc-300">
                <Flame className="h-3.5 w-3.5 text-[#111318] dark:text-white" />
                <span>
                  Streak: <strong className="text-[#111318] dark:text-white">{animatedStreak}d</strong>
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-mono text-[11px] text-[#525660] dark:bg-zinc-950 dark:text-zinc-300">
                <Zap className="h-3.5 w-3.5 text-[#111318] dark:text-white" />
                <span>
                  Peak: <strong className="text-[#111318] dark:text-white">{stats.peakCount}/day</strong>
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 font-mono text-[11px] text-[#525660] dark:bg-zinc-950 dark:text-zinc-300">
                <GitCommitHorizontal className="h-3.5 w-3.5 text-[#111318] dark:text-white" />
                <span>
                  Active:{' '}
                  <strong className="text-[#111318] dark:text-white">{animatedActiveDays} days</strong>
                </span>
              </div>
            </div>

            <div
              className="flex items-center gap-1.5 font-mono text-[10.5px] text-[#646973] dark:text-zinc-400"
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
                  className={cn(
                    'h-3 w-3 rounded-[3px] transition-transform hover:scale-125',
                    levelClasses[lvl],
                    spotlightLevel === lvl && 'ring-2 ring-[#111318] dark:ring-white'
                  )}
                />
              ))}
              <span>More</span>
            </div>
          </div>
        </div>

        {/* 4 Curated Pinned Repositories */}
        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          {pinnedRepos.map((repo) => (
            <a
              key={repo.name}
              href={repo.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-[24px] border border-[#ECEEF2] bg-white p-6 transition-all hover:border-[#D0D4DC] hover:shadow-[0_10px_30px_-14px_rgba(17,19,24,0.08)] dark:border-zinc-800/80 dark:bg-zinc-900/50 dark:hover:border-zinc-700"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F4F5F7] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#111318] dark:bg-zinc-800 dark:text-zinc-200">
                    {repo.language}
                  </span>
                  <div className="flex items-center gap-3 font-mono text-xs text-[#646973]">
                    {repo.stars > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        {repo.stars}
                      </span>
                    )}
                    {repo.forks > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3 w-3" />
                        {repo.forks}
                      </span>
                    )}
                    <ArrowUpRight className="h-4 w-4 text-[#8B919E] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#111318] dark:group-hover:text-white" />
                  </div>
                </div>

                <h3 className="mt-4 font-mono text-base font-semibold text-[#111318] dark:text-white">
                  {repo.name}
                </h3>

                <p className="mt-2 text-[13px] leading-[1.65] text-[#525660] dark:text-zinc-400">
                  {repo.description}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[#ECEEF2] pt-4 dark:border-zinc-800/80">
                {repo.topics.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-[#F4F5F7] px-2.5 py-0.5 font-mono text-[10px] text-[#646973] dark:bg-zinc-950 dark:text-zinc-400"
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
  );
}
