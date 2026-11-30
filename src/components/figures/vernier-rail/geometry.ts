import {
  axisVector,
  boxCorners,
  corners,
  cylinder,
  fitProjection,
  insetPlan,
  iso,
  knurl,
  lineOnTop,
  pathOf,
  planOutline,
  ring,
  slabOf,
  topTicks,
  type Flat,
  type Plan,
  type Point3,
} from '@/components/iso/iso-kit';

export const V_WIDTH = 920;
export const V_HEIGHT = 128;
export const V_AZIMUTH = 78;
export const V_ELEVATION = 28;
export const V_TRAVEL = 138;

const LEFT_BLOCK: Plan = { x: -196, y: -11, w: 20, d: 24, r: 2.0 };
const RIGHT_BLOCK: Plan = { x: 176, y: -11, w: 20, d: 24, r: 2.0 };
const BEAM: Plan = { x: -176, y: -7, w: 352, d: 12, r: 0.8 };
const STRIP: Plan = { x: -176, y: 5, w: 352, d: 6.6, r: 0.4 };

export const VP = fitProjection(
  [
    ...boxCorners({ x: -198, y: -12, w: 396, d: 26, r: 0 }, -3, 11),
  ],
  V_WIDTH,
  V_HEIGHT,
  { pad: 14, azimuth: V_AZIMUTH, elevation: V_ELEVATION }
);

const vat = (pt: Point3): Flat => iso(pt, VP);
export const V_EX = axisVector(VP, [1, 0, 0]);

const fine = (n: number) => Math.round(n * 100) / 100;
export const shiftVernierX = (dx: number) =>
  `translate(${fine(V_EX[0] * dx)} ${fine(V_EX[1] * dx)})`;

const SCALE_TICKS = topTicks(-160, 160, 8, 5, STRIP.y, 1.2, [2.2, 4.4], VP, 'x');

const leftScrews: [number, number][] = [
  [LEFT_BLOCK.x + 10, -5.5],
  [LEFT_BLOCK.x + 10, 7.5],
];
const rightScrews: [number, number][] = [
  [RIGHT_BLOCK.x + 10, -5.5],
  [RIGHT_BLOCK.x + 10, 7.5],
];

export const VERNIER_STATIC = {
  leftHalo: slabOf(LEFT_BLOCK, -3.5, 2, VP).fill,
  leftBlock: slabOf(LEFT_BLOCK, -3, 9.2, VP, 4, 0.6),
  leftRings: leftScrews.map(([x, y]) => ring(x, y, 2.0, 6.2, VP, 16)).join(''),
  leftDots: leftScrews.map(([x, y]) => vat([x, y, 6.2])),

  beamHalo: slabOf({ x: -176, y: -7, w: 352, d: 18.6, r: 1 }, -3, 1.5, VP).fill,
  beam: slabOf(BEAM, -1.5, 5.6, VP, 3, 0.5),
  strip: slabOf(STRIP, -1.5, 2.7, VP, 2),
  ticksMinor: SCALE_TICKS.minor,
  ticksMajor: SCALE_TICKS.major,
  zeroLine: lineOnTop([0, STRIP.y], [0, STRIP.y + STRIP.d], 1.2, VP),

  rightHalo: slabOf(RIGHT_BLOCK, -3.5, 2, VP).fill,
  rightBlock: slabOf(RIGHT_BLOCK, -3, 9.2, VP, 4, 0.6),
  rightRings: rightScrews.map(([x, y]) => ring(x, y, 2.0, 6.2, VP, 16)).join(''),
  rightDots: rightScrews.map(([x, y]) => vat([x, y, 6.2])),
};

const SADDLE: Plan = { x: -16, y: -8.6, w: 32, d: 15.6, r: 2.0 };
const NOSE: Plan = { x: -5.5, y: 6.4, w: 11, d: 4.8, r: 0.8 };
const NOSE_FRONT = NOSE.y + NOSE.d;

export const VERNIER_CURSOR = {
  halo: slabOf(insetPlan(SADDLE, 1.5), 1.2, 0.2, VP).fill,
  saddle: slabOf(SADDLE, 0.6, 6.2, VP, 5, 0.6),
  saddleInset: planOutline(insetPlan(SADDLE, 2.2), 6.8, VP, 5),
  saddleDots: corners(SADDLE, 3.4).map(([x, y]) => vat([x, y, 6.8])),
  nose: slabOf(NOSE, 1.3, 4.2, VP, 3, 0.3),
  indexHairline: pathOf([
    vat([0, 7.0, 5.5]),
    vat([0, NOSE_FRONT, 5.5]),
    vat([0, NOSE_FRONT, 1.3]),
  ]),
  turret: cylinder(0, -1.0, 4.2, 6.8, 3.2, VP, 24, 0.3),
  turretKnurl: knurl(0, -1.0, 4.2, 6.8, 10.0, 18, VP, 0),
  cap: cylinder(0, -1.0, 2.0, 10.0, 1.1, VP, 18, 0.2),
};
