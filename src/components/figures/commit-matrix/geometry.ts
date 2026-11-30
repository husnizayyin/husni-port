import {
  corners,
  cylinder,
  depthOf,
  haloOf,
  insetPlan,
  lineOnTop,
  planOutline,
  ring,
  sideArc,
  slabOf,
  topTicks,
  type Plan,
  type Plane,
  type SolidPaths,
} from '@/components/iso/iso-kit';
import { COLS, INITIAL_2026_BUCKETS, ROWS } from './model';
import {
  BACK_RAIL_Y,
  BASE,
  BASE_H,
  BEAM_H,
  BEAM_Z,
  BED,
  BED_Z,
  FOOT_H,
  FRONT_RAIL_Y,
  P,
  PIN_SIZE,
  RAIL_H,
  RAIL_W,
  RAIL_X0,
  at,
  cellOrigin,
} from './view';

const byDepth = (pts: Plane[]): Plane[] =>
  [...pts].sort((a, b) => depthOf([a[0], a[1], 0], P) - depthOf([b[0], b[1], 0], P));

export function pinPathsOf(col: number, row: number, height: number): SolidPaths {
  const [x, y] = cellOrigin(col, row);
  return slabOf({ x, y, w: PIN_SIZE, d: PIN_SIZE, r: 1.5 }, BED_Z, height, P, 3, 0.42);
}

const FEET = byDepth(corners(BASE, 19));
const SCREWS = corners(BASE, 9);
const LABEL: Plan = { x: BASE.x + 16, y: BASE.y + BASE.d - 16, w: 46, d: 9.5, r: 1.4 };

const WELLS: string[] = [];
for (let c = 0; c < COLS; c++) {
  for (let r = 0; r < ROWS; r++) {
    const [x, y] = cellOrigin(c, r);
    WELLS.push(planOutline({ x: x - 1, y: y - 1, w: PIN_SIZE + 2, d: PIN_SIZE + 2, r: 1.8 }, BED_Z, P, 3));
  }
}

export const MATRIX_BASE_ART = {
  halo: haloOf(BASE, -BASE_H - FOOT_H, BASE_H, P),
  feet: FEET.map(([x, y]) => ({
    flange: cylinder(x, y, 6.8, -BASE_H - FOOT_H, 1.5, P, 26),
    pad: cylinder(x, y, 5.2, -BASE_H - FOOT_H + 1.5, FOOT_H - 1.5, P, 26),
  })),
  slab: slabOf(BASE, -BASE_H, BASE_H, P, 8, 1.5),
  groove: planOutline(insetPlan(BASE, 4.5), 0, P, 8),
  screwRings: SCREWS.map(([x, y]) => ring(x, y, 2.1, 0, P, 16)).join(''),
  screws: SCREWS.map(([x, y]) => at([x, y, 0])),
  bed: slabOf(BED, 0, BED_Z, P, 5),
  wells: WELLS.join(''),
  labelSlab: slabOf(LABEL, 0, 0.8, P, 3),
  labelInset: planOutline(insetPlan(LABEL, 1.4), 0.8, P, 3),
  labelRules: [30, 20]
    .map((w, idx) =>
      lineOnTop([LABEL.x + 5.5, LABEL.y + 3.2 + idx * 3], [LABEL.x + 5.5 + w, LABEL.y + 3.2 + idx * 3], 0.8, P)
    )
    .join(''),
  labelScrews: [
    at([LABEL.x + 3, LABEL.y + LABEL.d / 2, 0.8]),
    at([LABEL.x + LABEL.w - 3, LABEL.y + LABEL.d / 2, 0.8]),
  ],
};

// Rear & Front Guide Rails + Ruler Strip
const BACK_RAIL: Plan = { x: RAIL_X0, y: BACK_RAIL_Y - 3, w: RAIL_W, d: 6, r: 1.4 };
const FRONT_RAIL: Plan = { x: RAIL_X0, y: FRONT_RAIL_Y - 3, w: RAIL_W, d: 6, r: 1.4 };
const RULER_STRIP: Plan = { x: RAIL_X0 + 6, y: FRONT_RAIL_Y + 4.5, w: RAIL_W - 12, d: 6.5, r: 1 };
const TICKS = topTicks(
  RULER_STRIP.x + 6,
  RULER_STRIP.x + RULER_STRIP.w - 6,
  4.5,
  4,
  RULER_STRIP.y + 0.5,
  0.6,
  [2.2, 4.2],
  P,
  'x'
);

export const RAILS_BACK_ART = {
  rail: slabOf(BACK_RAIL, 0, RAIL_H, P, 4, 0.45),
  stops: [RAIL_X0 - 2.5, RAIL_X0 + RAIL_W - 1.5].map((x) =>
    slabOf({ x, y: BACK_RAIL_Y - 4, w: 4, d: 8, r: 1 }, 0, RAIL_H + 2.2, P, 3, 0.35)
  ),
  stopScrews: [RAIL_X0 - 0.5, RAIL_X0 + RAIL_W + 0.5].map((x) => at([x, BACK_RAIL_Y, RAIL_H + 2.2])),
};

export const RAILS_FRONT_ART = {
  rail: slabOf(FRONT_RAIL, 0, RAIL_H, P, 4, 0.45),
  stops: [RAIL_X0 - 2.5, RAIL_X0 + RAIL_W - 1.5].map((x) =>
    slabOf({ x, y: FRONT_RAIL_Y - 4, w: 4, d: 8, r: 1 }, 0, RAIL_H + 2.2, P, 3, 0.35)
  ),
  stopScrews: [RAIL_X0 - 0.5, RAIL_X0 + RAIL_W + 0.5].map((x) => at([x, FRONT_RAIL_Y, RAIL_H + 2.2])),
  strip: slabOf(RULER_STRIP, 0, 0.6, P, 3),
  ticksMinor: TICKS.minor,
  ticksMajor: TICKS.major,
};

// Gantry Bridge built around x = 0, translated along EX to active column center
export const GANTRY_BACK_LEG = {
  shoe: slabOf({ x: -6.5, y: BACK_RAIL_Y - 4.2, w: 13, d: 8.4, r: 1.6 }, RAIL_H - 1, 4.2, P, 3, 0.4),
  post: slabOf({ x: -3.6, y: BACK_RAIL_Y - 3, w: 7.2, d: 6, r: 1.2 }, RAIL_H + 3.2, BEAM_Z - (RAIL_H + 3.2), P, 3, 0.35),
};

export const GANTRY_SPAN_ART = {
  beam: slabOf(
    { x: -4.2, y: BACK_RAIL_Y - 3.5, w: 8.4, d: FRONT_RAIL_Y - BACK_RAIL_Y + 7, r: 1.6 },
    BEAM_Z,
    BEAM_H,
    P,
    4,
    0.5
  ),
  beamGroove: planOutline(
    insetPlan({ x: -4.2, y: BACK_RAIL_Y - 3.5, w: 8.4, d: FRONT_RAIL_Y - BACK_RAIL_Y + 7, r: 1.6 }, 1.8),
    BEAM_Z + BEAM_H,
    P,
    3
  ),
  beamScrews: [
    at([0, BACK_RAIL_Y, BEAM_Z + BEAM_H]),
    at([0, FRONT_RAIL_Y, BEAM_Z + BEAM_H]),
  ],
  frontShoe: slabOf({ x: -6.5, y: FRONT_RAIL_Y - 4.2, w: 13, d: 8.4, r: 1.6 }, RAIL_H - 1, 4.2, P, 3, 0.4),
  frontPost: slabOf({ x: -3.6, y: FRONT_RAIL_Y - 3, w: 7.2, d: 6, r: 1.2 }, RAIL_H + 3.2, BEAM_Z - (RAIL_H + 3.2), P, 3, 0.35),
  stepper: cylinder(0, FRONT_RAIL_Y + 5.2, 3.2, RAIL_H + 1, 5.5, P, 20),
  stepperArc: sideArc(0, FRONT_RAIL_Y + 5.2, 3.2, RAIL_H + 4.5, P, 16),
};

// Optical Scanner Head built around (x = 0, y = 0), translated to (colCenterX, rowCenterY)
export const PROBE_HEAD_ART = {
  carriage: slabOf({ x: -6.2, y: -6.2, w: 12.4, d: 12.4, r: 2.2 }, BEAM_Z - 1.4, BEAM_H + 3.4, P, 4, 0.45),
  turret: cylinder(0, 0, 3.4, BEAM_Z + BEAM_H + 2, 3.2, P, 22),
  turretRing: ring(0, 0, 2.0, BEAM_Z + BEAM_H + 5.2, P, 18),
  lensBarrel: cylinder(0, 0, 2.2, BEAM_Z - 5.2, 3.8, P, 18),
  sightDot: [at([0, 0, BEAM_Z + BEAM_H + 5.2])],
};

export const INITIAL_PIN_SOLIDS = INITIAL_2026_BUCKETS.map((b) =>
  pinPathsOf(b.col, b.row, b.height)
);
