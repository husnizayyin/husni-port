import { coil, pathOf } from '@/components/iso/iso-kit';
import { carriageXOf, dominantChannelOf } from './model';
import {
  BED_X0,
  CARRIAGE_W,
  CHANNELS_Y,
  COIL_R,
  COIL_TURNS,
  DIAL,
  DIAL_R,
  DIAL_SPAN,
  DIAL_TOP,
  P,
  ROD_Z,
  at,
  shiftX,
} from './view';

export interface RigFrame {
  carriages: [string, string, string];
  coilsBack: [string, string, string];
  coilsFront: [string, string, string];
  plunger: string;
  needle: string;
  dominant: 0 | 1 | 2;
}

function dialNeedleOf(gaugePct: number): string {
  const angle = ((gaugePct - 40) / DIAL_SPAN) * Math.PI * 1.65;
  const ux = Math.sin(angle);
  const uy = -Math.cos(angle);
  const [cx, cy] = DIAL;
  const pt = (along: number, across: number) =>
    at([cx + ux * along - uy * across, cy + uy * along + ux * across, DIAL_TOP + 0.1]);
  return pathOf([pt(DIAL_R - 4.2, 0), pt(0, 0.8), pt(-3.4, 0.38), pt(-3.4, -0.38), pt(0, -0.8)], true);
}

export function rigFrameOf(shares: readonly [number, number, number], gaugePct: number): RigFrame {
  const xs: [number, number, number] = [
    carriageXOf(shares[0]),
    carriageXOf(shares[1]),
    carriageXOf(shares[2]),
  ];

  const coils = CHANNELS_Y.map((cy, idx) => {
    const startX = BED_X0 + 4.8;
    const endX = Math.max(startX + 6, xs[idx]! - CARRIAGE_W / 2 - 3.6);
    return coil(startX, endX, [cy, ROD_Z], COIL_R, COIL_TURNS, 'x', P, 14);
  });

  const plungerShift = ((gaugePct - 30) / 50) * 3.2;

  return {
    carriages: [shiftX(xs[0]), shiftX(xs[1]), shiftX(xs[2])],
    coilsBack: [coils[0]!.back, coils[1]!.back, coils[2]!.back],
    coilsFront: [coils[0]!.front, coils[1]!.front, coils[2]!.front],
    plunger: shiftX(Math.max(-1.5, Math.min(3.4, plungerShift))),
    needle: dialNeedleOf(gaugePct),
    dominant: dominantChannelOf(shares),
  };
}
