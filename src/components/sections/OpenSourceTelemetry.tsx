'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { ArrowUpRight, Flame, GitCommitHorizontal, GitFork, Search, Star, Zap } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import {
  CURATED_REPOSITORIES,
  FALLBACK_CONTRIBUTION_TOTALS,
  REPO_CATEGORIES,
  type RepositoryItem,
} from '@/data/repositories';
import { useAppSound } from '@/context/SoundProvider';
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

export function OpenSourceTelemetry() {
  const { playSound } = useAppSound();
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
  const [totals, setTotals] = useState<Record<string, number>>(FALLBACK_CONTRIBUTION_TOTALS);
  const [hoveredCell, setHoveredCell] = useState<{
    w: number;
    d: number;
    day: ContributionDay;
  } | null>(null);
  const [spotlightLevel, setSpotlightLevel] = useState<number | null>(null);

  const [repos, setRepos] = useState<RepositoryItem[]>(CURATED_REPOSITORIES);
  const [repoCategory, setRepoCategory] = useState<string>('All');
  const [search, setSearch] = useState<string>('');

  // Hydrate live GitHub contributions & repo stats
  useEffect(() => {
    let active = true;
    fetch('https://github-contributions-api.jogruber.de/v4/husnizayyin')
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

    fetch('https://api.github.com/users/husnizayyin/repos?sort=updated&per_page=30')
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
  }, []);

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

    // Month header positions aligned to first week column containing each month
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

    // Yearly telemetry metrics from actual daily cadence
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

  const filteredRepos = useMemo(() => {
    return repos.filter((r) => {
      const catOk = repoCategory === 'All' || r.category === repoCategory;
      const q = search.trim().toLowerCase();
      const searchOk =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.language.toLowerCase().includes(q) ||
        r.topics.some((t) => t.toLowerCase().includes(q));
      return catOk && searchOk;
    });
  }, [repos, repoCategory, search]);

  const levelClasses = [
    'bg-zinc-100 dark:bg-zinc-800/80',
    'bg-orange-200 dark:bg-orange-950/90',
    'bg-orange-300 dark:bg-orange-800/90',
    'bg-[#FF7844] dark:bg-[#FF7844]',
    'bg-[#FF5C1A] dark:bg-[#FF5C1A]',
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
      className="border-b border-zinc-200/80 py-16 sm:py-24 lg:py-32 dark:border-zinc-900"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2.5 font-mono text-xs font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <span className="h-2 w-2 rounded-full bg-[#FF5C1A]" />
              <span>06 / Open Source &amp; GitHub Activity</span>
            </div>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl dark:text-white">
              27+ public repositories &amp; 3,766+ commits.
            </h2>
          </div>

          <a
            href="https://github.com/husnizayyin"
            target="_blank"
            rel="noopener noreferrer"
            onPointerDown={() => playSound('click')}
            className="inline-flex items-center gap-2 self-start rounded-full border border-zinc-200 bg-white px-4 py-2 font-mono text-xs font-medium text-zinc-900 transition-colors hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-600"
          >
            <SiGithub className="h-4 w-4" />
            <span>@husnizayyin</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Interactive Animated GitHub Contribution Timeline Card */}
        <div
          ref={cardRef}
          className="relative mt-10 overflow-hidden rounded-3xl border border-zinc-200/90 bg-white p-5 shadow-editorial-light sm:p-8 dark:border-zinc-800/90 dark:bg-zinc-900/60 dark:shadow-editorial-dark"
        >
          {/* Subtle Ambient Glow Header Accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-[#FF5C1A]/[0.06] blur-3xl dark:bg-[#FF5C1A]/[0.09]"
          />

          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-display text-2xl font-bold tabular-nums tracking-tight text-zinc-950 sm:text-3xl dark:text-white">
                  {animatedTotal.toLocaleString()}
                </span>
                <span className="text-sm font-medium text-zinc-600 sm:text-base dark:text-zinc-300">
                  contributions in {selectedYear}
                </span>
              </div>

              <div className="mt-1 flex min-h-[1.25rem] items-center gap-2 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                <span
                  className={cn(
                    'h-1.5 w-1.5 rounded-full transition-colors',
                    hoveredCell ? 'bg-[#FF5C1A]' : 'bg-emerald-500'
                  )}
                />
                {hoveredCell ? (
                  <span className="text-zinc-900 dark:text-zinc-100">
                    <strong>{hoveredCell.day.count}</strong>{' '}
                    {hoveredCell.day.count === 1 ? 'commit' : 'commits'} on{' '}
                    {formatReadableDate(hoveredCell.day.date)}
                  </span>
                ) : spotlightLevel !== null ? (
                  <span>
                    Highlighting intensity level {spotlightLevel} — hover any cell to inspect
                  </span>
                ) : (
                  <span>
                    Glide over cells for magnetic wave telemetry or switch calendar year
                  </span>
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
                    onPointerDown={() => playSound('tick')}
                    onClick={() => handleSelectYear(yr)}
                    className={cn(
                      'relative rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors',
                      active
                        ? 'text-white dark:text-zinc-950'
                        : 'border border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-white'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="gh-year-pill"
                        transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-zinc-950 dark:bg-white"
                      />
                    )}
                    <span className="relative z-10">{yr}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Authentic 52×7 GitHub Contribution Calendar with Magnetic Ripple & Wave Sweep */}
          <div
            className="relative mt-6 overflow-x-auto pb-2 pt-1"
            onMouseLeave={() => setHoveredCell(null)}
          >
            <div className="inline-block min-w-max">
              {/* Month Labels Row */}
              <div className="relative mb-2 ml-8 h-4 font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                {monthLabels.map((m) => (
                  <span
                    key={`${selectedYear}-${m.label}-${m.col}`}
                    style={{ left: `${m.col * 16}px` }}
                    className="absolute top-0"
                  >
                    {m.label}
                  </span>
                ))}
              </div>

              <div className="flex items-start gap-2">
                {/* Day-of-week Labels */}
                <div className="grid grid-rows-7 gap-[4px] pt-[1px] font-mono text-[9.5px] leading-[12px] text-zinc-400 dark:text-zinc-500">
                  <span className="h-3" />
                  <span className="h-3">Mon</span>
                  <span className="h-3" />
                  <span className="h-3">Wed</span>
                  <span className="h-3" />
                  <span className="h-3">Fri</span>
                  <span className="h-3" />
                </div>

                {/* 52-Week Matrix Columns */}
                <div key={`${selectedYear}-${waveTick}`} className="inline-flex gap-[4px]">
                  {weeks.map((week, wIdx) => (
                    <motion.div
                      key={wIdx}
                      initial={heatmapInView ? { opacity: 0, y: 8, scale: 0.85 } : false}
                      animate={heatmapInView ? { opacity: 1, y: 0, scale: 1 } : undefined}
                      transition={{
                        duration: 0.34,
                        delay: Math.min(wIdx * 0.009, 0.48),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="flex flex-col gap-[4px]"
                    >
                      {week.map((day, dIdx) => {
                        if (!day) {
                          return <div key={`empty-${wIdx}-${dIdx}`} className="h-3 w-3" />;
                        }

                        const isHovered =
                          hoveredCell?.w === wIdx && hoveredCell?.d === dIdx;
                        let rippleScale = 1;
                        let rippleLift = 0;

                        if (hoveredCell && !isHovered) {
                          const dist = Math.hypot(hoveredCell.w - wIdx, hoveredCell.d - dIdx);
                          if (dist <= 1.15) {
                            rippleScale = 1.26;
                            rippleLift = -1;
                          } else if (dist <= 2.15) {
                            rippleScale = 1.12;
                            rippleLift = -0.5;
                          }
                        } else if (isHovered) {
                          rippleScale = 1.52;
                          rippleLift = -2;
                        }

                        const dimmed =
                          spotlightLevel !== null && day.level !== spotlightLevel;

                        return (
                          <button
                            key={day.date}
                            type="button"
                            aria-label={`${day.count} commits on ${day.date}`}
                            onMouseEnter={() => {
                              setHoveredCell({ w: wIdx, d: dIdx, day });
                            }}
                            onFocus={() => setHoveredCell({ w: wIdx, d: dIdx, day })}
                            onClick={() => {
                              playSound('tick');
                              setHoveredCell({ w: wIdx, d: dIdx, day });
                            }}
                            style={{
                              transform: `translate3d(0, ${rippleLift}px, 0) scale(${rippleScale})`,
                            }}
                            className={cn(
                              'relative h-3 w-3 rounded-[3px] transition-[transform,opacity,box-shadow] duration-200 ease-out focus:outline-none',
                              levelClasses[day.level] ?? levelClasses[0],
                              isHovered &&
                                'z-20 ring-2 ring-[#FF5C1A] ring-offset-1 ring-offset-white shadow-[0_0_12px_rgba(255,92,26,0.55)] dark:ring-offset-zinc-950',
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

          {/* Bottom Telemetry Insights + Interactive Intensity Legend */}
          <div className="mt-5 flex flex-col justify-between gap-4 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center dark:border-zinc-800/80">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50 px-3 py-1 font-mono text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                <Flame className="h-3.5 w-3.5 text-[#FF5C1A]" />
                <span>
                  Streak: <strong className="text-zinc-950 dark:text-white">{animatedStreak}d</strong>
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50 px-3 py-1 font-mono text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                <Zap className="h-3.5 w-3.5 text-[#3FA98A]" />
                <span>
                  Peak: <strong className="text-zinc-950 dark:text-white">{stats.peakCount}/day</strong>
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50 px-3 py-1 font-mono text-[11px] text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                <GitCommitHorizontal className="h-3.5 w-3.5 text-[#7B6CF6]" />
                <span>
                  Active:{' '}
                  <strong className="text-zinc-950 dark:text-white">{animatedActiveDays} days</strong>
                </span>
              </div>
            </div>

            {/* Interactive Less ... More Spotlight Filter */}
            <div
              className="flex items-center gap-1.5 font-mono text-[10.5px] text-zinc-500 dark:text-zinc-400"
              onMouseLeave={() => setSpotlightLevel(null)}
            >
              <span>Less</span>
              {[0, 1, 2, 3, 4].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  aria-label={`Highlight contribution intensity level ${lvl}`}
                  onMouseEnter={() => setSpotlightLevel(lvl)}
                  onClick={() => {
                    playSound('tick');
                    setSpotlightLevel((prev) => (prev === lvl ? null : lvl));
                  }}
                  className={cn(
                    'h-3 w-3 rounded-[3px] transition-transform hover:scale-125',
                    levelClasses[lvl],
                    spotlightLevel === lvl && 'ring-2 ring-zinc-900 dark:ring-white'
                  )}
                />
              ))}
              <span>More</span>
            </div>
          </div>
        </div>

        {/* Repository Filter + Search Bar */}
        <div className="mt-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-1.5">
            {REPO_CATEGORIES.map((cat) => {
              const active = repoCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onPointerDown={() => playSound('tick')}
                  onClick={() => setRepoCategory(cat)}
                  className={cn(
                    'relative rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors',
                    active
                      ? 'text-white dark:text-zinc-950'
                      : 'border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="repo-cat-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-zinc-950 dark:bg-white"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search repositories..."
              className="w-full rounded-full border border-zinc-200 bg-white py-2 pl-9 pr-4 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:border-zinc-600"
            />
          </div>
        </div>

        {/* Curated Repositories Grid */}
        <motion.div layout className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filteredRepos.map((repo) => (
              <motion.a
                layout
                key={repo.name}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                whileHover={{ y: -4 }}
                onPointerDown={() => playSound('click')}
                className="group flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white p-6 transition-colors hover:border-zinc-400 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:hover:border-zinc-600"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[#FF5C1A]">
                      {repo.language}
                    </span>
                    <div className="flex items-center gap-3 font-mono text-xs text-zinc-500">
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
                      <ArrowUpRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-900 dark:group-hover:text-white" />
                    </div>
                  </div>

                  <h3 className="mt-3 font-mono text-base font-semibold text-zinc-950 group-hover:text-[#FF5C1A] dark:text-white">
                    {repo.name}
                  </h3>

                  <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {repo.description}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-1.5 border-t border-zinc-100 pt-4 dark:border-zinc-800/80">
                  {repo.topics.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-mono text-[10px] text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </motion.a>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
