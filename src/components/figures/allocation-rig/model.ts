import { spring, type Spring } from '@/components/iso/react/live';

export const CHANNEL_NAMES = ['Web', 'Mobile', 'Systems'] as const;

export const SHARE_MAX = 80;
export const RAIL_X_MIN = -88;
export const RAIL_X_MAX = 40;

export interface RigSprings {
  c0: Spring;
  c1: Spring;
  c2: Spring;
  gauge: Spring;
}

export function springsAt(shares: readonly [number, number, number] = [36, 34, 30]): RigSprings {
  return {
    c0: { at: shares[0], rate: 0 },
    c1: { at: shares[1], rate: 0 },
    c2: { at: shares[2], rate: 0 },
    gauge: { at: gaugeValueOf(shares), rate: 0 },
  };
}

export function gaugeValueOf(shares: readonly [number, number, number]): number {
  const peak = Math.max(shares[0], shares[1], shares[2]);
  return peak;
}

export function dominantChannelOf(shares: readonly [number, number, number]): 0 | 1 | 2 {
  if (shares[0] >= shares[1] && shares[0] >= shares[2]) return 0;
  if (shares[1] >= shares[2]) return 1;
  return 2;
}

export function carriageXOf(pct: number): number {
  const clamped = Math.max(0, Math.min(SHARE_MAX, pct));
  return RAIL_X_MIN + (clamped / SHARE_MAX) * (RAIL_X_MAX - RAIL_X_MIN);
}

export function pctFromCarriageX(x: number): number {
  const ratio = (x - RAIL_X_MIN) / (RAIL_X_MAX - RAIL_X_MIN);
  return Math.max(12, Math.min(76, ratio * SHARE_MAX));
}

export function stepRig(
  springs: RigSprings,
  target: readonly [number, number, number],
  dt: number,
  calm: boolean
): boolean {
  const d0 = spring(springs.c0, target[0], dt, 210, 23, calm);
  const d1 = spring(springs.c1, target[1], dt, 210, 23, calm);
  const d2 = spring(springs.c2, target[2], dt, 210, 23, calm);
  const dg = spring(springs.gauge, gaugeValueOf(target), dt, 185, 21, calm);
  return !(d0 && d1 && d2 && dg);
}

export function currentSharesOf(springs: RigSprings): [number, number, number] {
  return [springs.c0.at, springs.c1.at, springs.c2.at];
}

export function readoutTextOf(shares: readonly [number, number, number]): string {
  const w = Math.round(shares[0]);
  const m = Math.round(shares[1]);
  const s = 100 - w - m;
  const dom = dominantChannelOf([w, m, s]);
  return `W ${w}% · M ${m}% · S ${s}% · peak ${CHANNEL_NAMES[dom]}`;
}

export function ariaTextOf(shares: readonly [number, number, number]): string {
  const w = Math.round(shares[0]);
  const m = Math.round(shares[1]);
  const s = 100 - w - m;
  const dom = dominantChannelOf([w, m, s]);
  return `Web ${w} percent, Mobile ${m} percent, Enterprise Systems ${s} percent. Dominant channel: ${CHANNEL_NAMES[dom]}.`;
}
