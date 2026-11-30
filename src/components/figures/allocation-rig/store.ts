import { useSyncExternalStore } from 'react';

export interface FocusPreset {
  id: 'balanced' | 'mobile' | 'web' | 'enterprise';
  label: string;
  shortLabel: string;
  split: readonly [number, number, number];
  cadenceIndex: number;
  caption: string;
}

export const FOCUS_PRESETS: readonly FocusPreset[] = [
  {
    id: 'balanced',
    label: 'Full-Stack Balance',
    shortLabel: 'Balanced',
    split: [36, 34, 30],
    cadenceIndex: 88,
    caption:
      'End-to-end delivery combining Next.js web portals, Flutter mobile apps, and PostgreSQL APIs.',
  },
  {
    id: 'mobile',
    label: 'Mobile Apps',
    shortLabel: 'Mobile',
    split: [20, 62, 18],
    cadenceIndex: 94,
    caption:
      'Cross-platform iOS & Android apps built with Flutter (BLoC/Riverpod), React Native, and Kotlin.',
  },
  {
    id: 'web',
    label: 'Web & E-Commerce',
    shortLabel: 'Web',
    split: [64, 18, 18],
    cadenceIndex: 96,
    caption:
      'Fast SEO web platforms and custom storefronts on Next.js, React, Shopify Liquid, and Wix Studio.',
  },
  {
    id: 'enterprise',
    label: 'Business Systems',
    shortLabel: 'Systems',
    split: [22, 20, 58],
    cadenceIndex: 92,
    caption:
      'Multi-store retail POS/ERP, automated mining payroll, HRIS attendance, and database systems.',
  },
] as const;

export interface AllocationState {
  presetIdx: number;
  shares: [number, number, number];
  custom: boolean;
}

let state: AllocationState = {
  presetIdx: 0,
  shares: [...FOCUS_PRESETS[0].split] as [number, number, number],
  custom: false,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

export function getAllocationState(): AllocationState {
  return state;
}

let lastUserActionAt = 0;

export function noteUserAllocationAction() {
  lastUserActionAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
}

export function msSinceUserAllocationAction(): number {
  if (!lastUserActionAt) return Infinity;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return now - lastUserActionAt;
}

export function selectAllocationPreset(idx: number, fromUser = false) {
  if (fromUser) noteUserAllocationAction();
  const clamped = ((idx % FOCUS_PRESETS.length) + FOCUS_PRESETS.length) % FOCUS_PRESETS.length;
  const preset = FOCUS_PRESETS[clamped]!;
  if (
    state.presetIdx === clamped &&
    !state.custom &&
    state.shares[0] === preset.split[0] &&
    state.shares[1] === preset.split[1] &&
    state.shares[2] === preset.split[2]
  ) {
    return;
  }
  state = {
    presetIdx: clamped,
    shares: [preset.split[0], preset.split[1], preset.split[2]],
    custom: false,
  };
  emit();
}

export function setCustomChannelShare(channel: 0 | 1 | 2, rawPct: number) {
  noteUserAllocationAction();
  const clamped = Math.round(Math.min(76, Math.max(12, rawPct)));
  const remaining = 100 - clamped;
  const otherA = ((channel + 1) % 3) as 0 | 1 | 2;
  const otherB = ((channel + 2) % 3) as 0 | 1 | 2;
  const prevSum = Math.max(1, state.shares[otherA] + state.shares[otherB]);
  const shareA = Math.max(10, Math.min(remaining - 10, Math.round((state.shares[otherA] / prevSum) * remaining)));
  const shareB = remaining - shareA;

  const next: [number, number, number] = [0, 0, 0];
  next[channel] = clamped;
  next[otherA] = shareA;
  next[otherB] = shareB;

  if (
    next[0] === state.shares[0] &&
    next[1] === state.shares[1] &&
    next[2] === state.shares[2] &&
    state.custom
  ) {
    return;
  }

  // Detect dominant channel to keep preset pill intuitively aligned
  const dominant = next[0] >= next[1] && next[0] >= next[2] ? 0 : next[1] >= next[2] ? 1 : 2;
  const spread = Math.max(...next) - Math.min(...next);
  const inferredPreset = spread <= 12 ? 0 : dominant === 1 ? 1 : dominant === 0 ? 2 : 3;

  state = {
    presetIdx: inferredPreset,
    shares: next,
    custom: true,
  };
  emit();
}

const SERVER_SNAPSHOT: AllocationState = {
  presetIdx: 0,
  shares: [36, 34, 30],
  custom: false,
};

export function subscribeAllocation(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAllocationState(): AllocationState {
  return useSyncExternalStore(subscribeAllocation, getAllocationState, () => SERVER_SNAPSHOT);
}
