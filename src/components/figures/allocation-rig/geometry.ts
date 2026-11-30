import {
  corners,
  cylinder,
  depthOf,
  insetPlan,
  knurl,
  lineOnTop,
  onTop,
  pathOf,
  planOutline,
  pointsAt,
  radialTicks,
  ring,
  sideArc,
  sideRing,
  slabOf,
  topMatrix,
  topTicks,
  type Flat,
  type Plan,
  type Point3,
  type SolidPaths,
} from '@/components/iso/iso-kit';
import { RAIL_X_MAX, RAIL_X_MIN } from './model';
import {
  BASE,
  BASE_H,
  BED_X0,
  BED_X1,
  BED_Y,
  CARRIAGE_D,
  CARRIAGE_H,
  CARRIAGE_TOP,
  CARRIAGE_W,
  CARRIAGE_Z,
  CHANNELS_Y,
  DIAL,
  DIAL_H,
  DIAL_R,
  DIAL_TOP,
  DIAL_Z,
  FOOT_H,
  P,
  PLUNGER_Z,
  ROD_HALF,
  ROD_Z,
  TIE_D,
  TIE_H,
  WALL_H,
  WALL_W,
  at,
} from './view';

const join = (parts: string[]) => parts.filter(Boolean).join('');

const sortedFeet = [...corners(BASE, 18)].sort(
  (a, b) => depthOf([a[0], a[1], 0], P) - depthOf([b[0], b[1], 0], P)
);

const baseScrewPlanes = corners(BASE, 8.5);

const SPEC_PLATE: Plan = {
  x: BASE.x + 16,
  y: BED_Y + TIE_D + 5,
  w: 54,
  d: 11,
  r: 1.8,
};

export const BASE_ART = {
  halo: slabOf(BASE, -BASE_H - FOOT_H, BASE_H, P).fill,
  feet: sortedFeet.map(([x, y]) => [
    cylinder(x, y, 7, -BASE_H - FOOT_H, 1.6, P, 28),
    cylinder(x, y, 5.4, -BASE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28),
  ]),
  slab: slabOf(BASE, -BASE_H, BASE_H, P, 8, 1.5),
  groove: planOutline(insetPlan(BASE, 4.5), 0, P),
  screwRings: join(baseScrewPlanes.map(([x, y]) => ring(x, y, 2.1, 0, P, 16))),
  screws: pointsAt(
    baseScrewPlanes.map(([x, y]) => [x, y, 0]),
    P
  ),
  plate: slabOf(SPEC_PLATE, 0, 0.8, P, 4),
  plateInset: planOutline(insetPlan(SPEC_PLATE, 1.5), 0.8, P),
  plateRules: join(
    [0, 1, 2].map((row) =>
      lineOnTop(
        [SPEC_PLATE.x + 8, SPEC_PLATE.y + 3.3 + row * 2.1],
        [SPEC_PLATE.x + (row === 1 ? 34 : 44), SPEC_PLATE.y + 3.3 + row * 2.1],
        0.8,
        P
      )
    )
  ),
  plateScrews: [
    at([SPEC_PLATE.x + 3.5, SPEC_PLATE.y + SPEC_PLATE.d / 2, 0.8]),
    at([SPEC_PLATE.x + SPEC_PLATE.w - 3.5, SPEC_PLATE.y + SPEC_PLATE.d / 2, 0.8]),
  ],
};

const LEFT_WALL: Plan = { x: BED_X0 - WALL_W, y: -BED_Y, w: WALL_W, d: BED_Y * 2, r: 1.2 };
const RIGHT_WALL: Plan = { x: BED_X1, y: -BED_Y, w: WALL_W, d: BED_Y * 2, r: 1.2 };
const BACK_TIE: Plan = {
  x: BED_X0 - WALL_W,
  y: -BED_Y - TIE_D,
  w: BED_X1 - BED_X0 + WALL_W * 2,
  d: TIE_D,
  r: 1.2,
};
const FRONT_TIE: Plan = {
  x: BED_X0 - WALL_W,
  y: BED_Y,
  w: BED_X1 - BED_X0 + WALL_W * 2,
  d: TIE_D,
  r: 1.2,
};
const FLOOR: Plan = { x: BED_X0, y: -BED_Y, w: BED_X1 - BED_X0, d: BED_Y * 2, r: 0 };

function buildBedGrid() {
  const lines: string[] = [];
  for (let x = BED_X0 + 16; x < BED_X1; x += 16) {
    lines.push(lineOnTop([x, -BED_Y], [x, BED_Y + 3], 0.8, P));
  }
  for (let y = -BED_Y + 16; y < BED_Y; y += 16) {
    lines.push(lineOnTop([BED_X0, y], [BED_X1 + 3, y], 0.8, P));
  }
  return join(lines);
}

const wallScrews = (plan: Plan, z: number): Flat[] =>
  [-36, -12, 12, 36].map((y) => at([plan.x + plan.w / 2, y, z]));

const tieScrews = (plan: Plan, z: number): Flat[] =>
  [-102, -52, -2, 48].map((x) => at([x, plan.y + plan.d / 2, z]));

export const FRAME_ART = {
  backTie: slabOf(BACK_TIE, 0, TIE_H, P, 4, 0.5),
  backScrews: tieScrews(BACK_TIE, TIE_H),
  floor: slabOf(FLOOR, 0, 0.8, P, 2),
  grid: buildBedGrid(),
  leftWall: slabOf(LEFT_WALL, 0, WALL_H, P, 4, 0.7),
  leftScrews: wallScrews(LEFT_WALL, WALL_H),
  leftBores: join(CHANNELS_Y.map((cy) => sideRing([BED_X0, cy, ROD_Z], 2.5, 'x', P, 16))),
  rightWall: slabOf(RIGHT_WALL, 0, WALL_H, P, 4, 0.7),
  rightScrews: wallScrews(RIGHT_WALL, WALL_H),
  rightBores: join(
    CHANNELS_Y.map((cy) => sideRing([BED_X1 + WALL_W, cy, ROD_Z], 2.7, 'x', P, 16))
  ),
  rightNuts: CHANNELS_Y.map((cy) => at([BED_X1 + WALL_W, cy, ROD_Z])),
  frontTie: slabOf(FRONT_TIE, 0, TIE_H, P, 4, 0.5),
  frontScrews: tieScrews(FRONT_TIE, TIE_H),
};

export interface ChannelStaticArt {
  strip: SolidPaths;
  ticksMinor: string;
  ticksMajor: string;
  zeroTick: string;
  stripScrews: Flat[];
  rod: SolidPaths;
  stops: [SolidPaths, SolidPaths];
  stopScrews: Flat[];
}

export interface CarriageStaticArt {
  halo: string;
  bushLeft: SolidPaths;
  bushRight: SolidPaths;
  bushScrews: Flat[];
  body: SolidPaths;
  bodyInset: string;
  bodyScrews: Flat[];
  tongue: SolidPaths;
  indexLine: string;
  turret: SolidPaths;
  turretKnurl: string;
  beacon: SolidPaths;
}

function buildChannelStatic(cy: number): ChannelStaticArt {
  const strip: Plan = {
    x: BED_X0 + 4,
    y: cy + 5.6,
    w: BED_X1 - BED_X0 - 8,
    d: 6.4,
    r: 0.8,
  };
  const ticks = topTicks(RAIL_X_MIN, RAIL_X_MAX, 4, 4, strip.y, 1.5, [1.8, 3.5], P, 'x');
  const zeroX = RAIL_X_MIN + 64; // 40% reference mark
  const leftStop: Plan = { x: BED_X0 + 1, y: cy - 3.6, w: 3.4, d: 7.2, r: 0.8 };
  const rightStop: Plan = { x: BED_X1 - 4.4, y: cy - 3.6, w: 3.4, d: 7.2, r: 0.8 };

  return {
    strip: slabOf(strip, 0.8, 0.7, P, 3),
    ticksMinor: ticks.minor,
    ticksMajor: ticks.major,
    zeroTick: lineOnTop([zeroX, strip.y], [zeroX, strip.y + 5.0], 1.5, P),
    stripScrews: [
      at([strip.x + 3, strip.y + strip.d - 1.6, 1.5]),
      at([strip.x + strip.w - 3, strip.y + strip.d - 1.6, 1.5]),
    ],
    rod: slabOf(
      { x: BED_X0, y: cy - ROD_HALF, w: BED_X1 - BED_X0, d: ROD_HALF * 2, r: ROD_HALF - 0.2 },
      ROD_Z - ROD_HALF,
      ROD_HALF * 2,
      P,
      3
    ),
    stops: [slabOf(leftStop, 2.2, 6.2, P, 3, 0.4), slabOf(rightStop, 2.2, 6.2, P, 3, 0.4)],
    stopScrews: [
      at([leftStop.x + leftStop.w / 2, cy, 8.4]),
      at([rightStop.x + rightStop.w / 2, cy, 8.4]),
    ],
  };
}

function buildCarriageStatic(cy: number): CarriageStaticArt {
  const body: Plan = {
    x: -CARRIAGE_W / 2,
    y: cy - CARRIAGE_D / 2,
    w: CARRIAGE_W,
    d: CARRIAGE_D,
    r: 2.0,
  };
  const bushL: Plan = { x: -CARRIAGE_W / 2 - 3.4, y: cy - 4.4, w: 3.8, d: 8.8, r: 1.0 };
  const bushR: Plan = { x: CARRIAGE_W / 2 - 0.4, y: cy - 4.4, w: 3.8, d: 8.8, r: 1.0 };
  const tongue: Plan = { x: -2.2, y: cy + CARRIAGE_D / 2 - 0.6, w: 4.4, d: 4.0, r: 0.7 };
  const tongueFrontY = tongue.y + tongue.d;
  const indexPts: Point3[] = [
    [0, cy + CARRIAGE_D / 2, 8.4],
    [0, tongueFrontY, 8.4],
    [0, tongueFrontY, 2.4],
  ];

  return {
    halo: slabOf(insetPlan(body, 1.5), 1.5, 0.2, P).fill,
    bushLeft: slabOf(bushL, 2.8, 5.8, P, 3, 0.35),
    bushRight: slabOf(bushR, 2.8, 5.8, P, 3, 0.35),
    bushScrews: [at([bushL.x + 1.9, cy, 8.6]), at([bushR.x + 1.9, cy, 8.6])],
    body: slabOf(body, CARRIAGE_Z, CARRIAGE_H, P, 5, 0.7),
    bodyInset: planOutline(insetPlan(body, 2.0), CARRIAGE_TOP, P, 5),
    bodyScrews: corners(body, 3.2).map(([x, y]) => at([x, y, CARRIAGE_TOP])),
    tongue: slabOf(tongue, 2.4, 6.0, P, 3, 0.3),
    indexLine: pathOf(indexPts.map((pt) => at(pt))),
    turret: cylinder(0, cy - 0.6, 3.9, CARRIAGE_TOP, 3.0, P, 24, 0.3),
    turretKnurl: knurl(0, cy - 0.6, 3.9, CARRIAGE_TOP, CARRIAGE_TOP + 3.0, 18, P, 0),
    beacon: cylinder(0, cy - 0.6, 2.1, CARRIAGE_TOP + 3.0, 1.3, P, 20, 0.2),
  };
}

export const CHANNELS_STATIC = CHANNELS_Y.map((cy) => buildChannelStatic(cy));
export const CARRIAGES_STATIC = CHANNELS_Y.map((cy) => buildCarriageStatic(cy));

const [DX, DY] = DIAL;
const STAND: Plan = { x: DX - 17, y: DY - 17, w: 34, d: 34, r: 3.4 };
const BOSS: Plan = { x: BED_X1 + WALL_W, y: -4.5, w: 7.5, d: 9, r: 1.4 };
const DIAL_TICKS = radialTicks(DX, DY, DIAL_R - 3.2, 16, 4, DIAL_TOP, [1.5, 2.8], P);
const LIMIT_ANGLE = (12 / 16) * Math.PI * 2;
const R_LIMIT = DIAL_R - 2.0;

export const DIAL_ART = {
  boss: slabOf(BOSS, 3.0, 6.6, P, 3, 0.4),
  bossClamp: cylinder(BOSS.x + 3.8, 0, 1.8, 9.6, 2.0, P, 16),
  bossBore: sideRing([BOSS.x + BOSS.w, 0, PLUNGER_Z], 2.0, 'x', P, 14),
  plungerRod: slabOf(
    { x: BOSS.x + BOSS.w, y: -1.3, w: DX - DIAL_R - (BOSS.x + BOSS.w) + 1.5, d: 2.6, r: 0.9 },
    PLUNGER_Z - 1.3,
    2.6,
    P,
    3
  ),
  plungerCollar: slabOf(
    { x: BOSS.x + BOSS.w + 6.5, y: -2.4, w: 3.0, d: 4.8, r: 1.0 },
    PLUNGER_Z - 2.4,
    4.8,
    P,
    3,
    0.35
  ),
  stand: slabOf(STAND, 0, DIAL_Z, P, 5, 0.6),
  standScrews: corners(STAND, 3.6).map(([x, y]) => at([x, y, DIAL_Z])),
  lug: slabOf({ x: DX - 3, y: DY - DIAL_R - 3.4, w: 6, d: 4, r: 1.0 }, DIAL_Z + 1.5, 5.0, P, 3),
  puck: cylinder(DX, DY, DIAL_R, DIAL_Z, DIAL_H, P, 56, 0.4),
  puckBand: sideArc(DX, DY, DIAL_R, DIAL_Z + DIAL_H - 3.2, P, 40),
  puckKnurl: knurl(DX, DY, DIAL_R, DIAL_Z + DIAL_H - 3.2, DIAL_TOP, 52, P, 0),
  bezel: ring(DX, DY, DIAL_R - 1.4, DIAL_TOP, P, 56),
  chapter: ring(DX, DY, DIAL_R - 3.2, DIAL_TOP, P, 56),
  minor: DIAL_TICKS.minor,
  major: DIAL_TICKS.major,
  limits: [-1, 1].map((side) =>
    at([DX + Math.sin(side * LIMIT_ANGLE) * R_LIMIT, DY - Math.cos(side * LIMIT_ANGLE) * R_LIMIT, DIAL_TOP])
  ),
  pivotRing: ring(DX, DY, 1.5, DIAL_TOP + 0.1, P, 20),
  pivotDot: [at([DX, DY, DIAL_TOP + 0.1])],
  label: topMatrix([DX, DY + 5.8], DIAL_TOP, P, 'x'),
  crown: slabOf({ x: DX + DIAL_R - 0.6, y: -2.4, w: 4.2, d: 4.8, r: 1.0 }, DIAL_Z + 2.0, 4.0, P, 3),
  crownCap: slabOf({ x: DX + DIAL_R + 3.2, y: -3.2, w: 2.6, d: 6.4, r: 1.0 }, DIAL_Z + 1.2, 5.6, P, 3),
};
