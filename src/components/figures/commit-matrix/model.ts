export interface ContributionDayItem {
  date: string;
  count: number;
  level: number;
}

export interface CommitBucket {
  col: number;
  row: number;
  label: string;
  commits: number;
  height: number;
}

export const MONTH_CODES = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
] as const;

export const COLS = 12;
export const ROWS = 4;
export const MIN_COL_H = 2.4;
export const MAX_COL_H = 30;

export function buildDeterministicYearDays(year: number): ContributionDayItem[] {
  const days: ContributionDayItem[] = [];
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

export function aggregateDaysToBuckets(days: ContributionDayItem[]): CommitBucket[] {
  const sums = Array.from({ length: COLS * ROWS }, () => 0);

  for (const item of days) {
    const parts = item.date.split('-');
    const month = Math.min(11, Math.max(0, Number(parts[1] ?? 1) - 1));
    const dayOfMonth = Math.max(1, Number(parts[2] ?? 1));
    const row = Math.min(3, Math.floor((dayOfMonth - 1) / 8));
    sums[month * ROWS + row]! += item.count;
  }

  const maxCommits = Math.max(12, ...sums);

  const buckets: CommitBucket[] = [];
  for (let col = 0; col < COLS; col++) {
    for (let row = 0; row < ROWS; row++) {
      const commits = sums[col * ROWS + row]!;
      const norm = Math.min(1, commits / maxCommits);
      const height = Math.round((MIN_COL_H + norm * (MAX_COL_H - MIN_COL_H)) * 100) / 100;
      buckets.push({
        col,
        row,
        label: `${MONTH_CODES[col]} W${row + 1}`,
        commits,
        height,
      });
    }
  }
  return buckets;
}

export const INITIAL_2026_BUCKETS = aggregateDaysToBuckets(buildDeterministicYearDays(2026));
