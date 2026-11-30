'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight, GitFork, Search, Star } from 'lucide-react';
import { SiGithub } from 'react-icons/si';
import {
  CURATED_REPOSITORIES,
  FALLBACK_CONTRIBUTION_TOTALS,
  REPO_CATEGORIES,
  type RepositoryItem,
} from '@/data/repositories';
import {
  ROWS,
  buildDeterministicYearDays,
  hydrateLiveCommits,
  setCommitYear,
  useCommitMatrixState,
  type ContributionDayItem,
} from '@/components/figures/commit-matrix/store';
import { useAppSound } from '@/context/SoundProvider';
import { cn } from '@/lib/utils';

const YEARS = ['2026', '2025', '2024', '2023', '2022'] as const;

export function OpenSourceTelemetry({
  commitFigure,
}: {
  commitFigure?: React.ReactNode;
}) {
  const { playSound } = useAppSound();
  const matrixState = useCommitMatrixState();
  const selectedYear = matrixState.year;
  const [totals, setTotals] = useState<Record<string, number>>(FALLBACK_CONTRIBUTION_TOTALS);

  const [repos, setRepos] = useState<RepositoryItem[]>(CURATED_REPOSITORIES);
  const [repoCategory, setRepoCategory] = useState<string>('All');
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    let active = true;
    fetch('https://github-contributions-api.jogruber.de/v4/husnizayyin')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active || !json?.contributions) return;
        const grouped: Record<string, ContributionDayItem[]> = {};
        YEARS.forEach((yr) => {
          const filtered = (json.contributions as ContributionDayItem[]).filter((c) =>
            c.date.startsWith(yr)
          );
          grouped[yr] = filtered.length > 200 ? filtered : buildDeterministicYearDays(Number(yr));
        });
        if (json.total) {
          setTotals((prev) => ({ ...prev, ...json.total }));
        }
        hydrateLiveCommits(grouped, json.total);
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

  const activeBucket = useMemo(() => {
    const list = matrixState.bucketsByYear[selectedYear] ?? [];
    const [c, r] = matrixState.activeCell;
    return list[c * ROWS + r] ?? null;
  }, [matrixState.activeCell, matrixState.bucketsByYear, selectedYear]);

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

        {/* 3D Isometric Contribution Relief Card */}
        <div className="mt-10 rounded-3xl border border-zinc-200/90 bg-white p-6 shadow-editorial-light sm:p-8 dark:border-zinc-800/90 dark:bg-zinc-900/60 dark:shadow-editorial-dark">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-display text-2xl font-semibold text-zinc-950 dark:text-white">
                {(totals[selectedYear] ?? 1200).toLocaleString()} contributions in {selectedYear}
              </div>
              <div className="mt-0.5 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                {activeBucket
                  ? `Scanner locked on ${selectedYear} · ${activeBucket.label} — ${activeBucket.commits} commits`
                  : 'Glide across the 3D matrix or switch calendar year to inspect commit cadence'}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {YEARS.map((yr) => {
                const active = selectedYear === yr;
                return (
                  <button
                    key={yr}
                    type="button"
                    onPointerDown={() => playSound('tick')}
                    onClick={() => setCommitYear(yr)}
                    className={cn(
                      'relative rounded-full px-3 py-1 font-mono text-xs font-medium transition-colors',
                      active
                        ? 'text-white dark:text-zinc-950'
                        : 'border border-zinc-200 bg-zinc-50 text-zinc-600 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-white'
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

          {commitFigure ? <div className="mt-6">{commitFigure}</div> : null}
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
