'use client';

import { useSyncExternalStore } from 'react';
import { FALLBACK_CONTRIBUTION_TOTALS } from '@/data/repositories';
import {
  COLS,
  INITIAL_2026_BUCKETS,
  ROWS,
  aggregateDaysToBuckets,
  buildDeterministicYearDays,
  type CommitBucket,
  type ContributionDayItem,
} from './model';

export { COLS, INITIAL_2026_BUCKETS, ROWS, aggregateDaysToBuckets, buildDeterministicYearDays };
export type { CommitBucket, ContributionDayItem };

export interface CommitMatrixState {
  year: string;
  bucketsByYear: Record<string, CommitBucket[]>;
  totalsByYear: Record<string, number>;
  activeCell: [number, number];
}

const initialBucketsMap: Record<string, CommitBucket[]> = {
  '2026': INITIAL_2026_BUCKETS,
  '2025': aggregateDaysToBuckets(buildDeterministicYearDays(2025)),
  '2024': aggregateDaysToBuckets(buildDeterministicYearDays(2024)),
  '2023': aggregateDaysToBuckets(buildDeterministicYearDays(2023)),
  '2022': aggregateDaysToBuckets(buildDeterministicYearDays(2022)),
};

let matrixState: CommitMatrixState = {
  year: '2026',
  bucketsByYear: initialBucketsMap,
  totalsByYear: { ...FALLBACK_CONTRIBUTION_TOTALS },
  activeCell: [10, 3],
};

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

export function setCommitYear(year: string) {
  if (matrixState.year === year) return;
  matrixState = { ...matrixState, year };
  notify();
}

export function setActiveCommitCell(col: number, row: number) {
  const c = Math.min(COLS - 1, Math.max(0, col));
  const r = Math.min(ROWS - 1, Math.max(0, row));
  if (matrixState.activeCell[0] === c && matrixState.activeCell[1] === r) return;
  matrixState = { ...matrixState, activeCell: [c, r] };
  notify();
}

export function hydrateLiveCommits(
  groupedDays: Record<string, ContributionDayItem[]>,
  totals?: Record<string, number>
) {
  const nextBuckets = { ...matrixState.bucketsByYear };
  for (const [yr, days] of Object.entries(groupedDays)) {
    if (days.length > 0) {
      nextBuckets[yr] = aggregateDaysToBuckets(days);
    }
  }
  matrixState = {
    ...matrixState,
    bucketsByYear: nextBuckets,
    totalsByYear: totals ? { ...matrixState.totalsByYear, ...totals } : matrixState.totalsByYear,
  };
  notify();
}

const SERVER_STATE: CommitMatrixState = {
  year: '2026',
  bucketsByYear: initialBucketsMap,
  totalsByYear: { ...FALLBACK_CONTRIBUTION_TOTALS },
  activeCell: [10, 3],
};

export function useCommitMatrixState() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => matrixState,
    () => SERVER_STATE
  );
}
