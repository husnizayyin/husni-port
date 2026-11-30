import {
  axisVector,
  boxCorners,
  fitProjection,
  iso,
  type Flat,
  type Plan,
  type Point3,
} from '@/components/iso/iso-kit';

export const WIDTH = 620;
export const HEIGHT = 330;
export const AZIMUTH = 52;
export const ELEVATION = 31;

export const BASE: Plan = { x: -134, y: -74, w: 286, d: 148, r: 8 };
export const BASE_H = 9;
export const FOOT_H = 5;

export const BED_X0 = -108;
export const BED_X1 = 62;
export const BED_Y = 48;

export const WALL_W = 9;
export const WALL_H = 11;
export const TIE_D = 5;
export const TIE_H = 9;

export const CHANNELS_Y = [-31, 0, 31] as const;
export const ROD_Z = 5.5;
export const ROD_HALF = 1.9;
export const COIL_R = 3.6;
export const COIL_TURNS = 6;

export const CARRIAGE_W = 24;
export const CARRIAGE_D = 13;
export const CARRIAGE_Z = 4.2;
export const CARRIAGE_H = 6.8;
export const CARRIAGE_TOP = CARRIAGE_Z + CARRIAGE_H;

export const PLUNGER_Z = 6.2;
export const DIAL: Flat = [114, 0];
export const DIAL_R = 17;
export const DIAL_Z = 3.5;
export const DIAL_H = 8.5;
export const DIAL_TOP = DIAL_Z + DIAL_H;
export const DIAL_SPAN = 80;

export const P = fitProjection(
  [
    ...boxCorners(BASE, -BASE_H - FOOT_H, 0),
    ...boxCorners({ x: -120, y: -56, w: 262, d: 112, r: 0 }, 0, 18),
  ],
  WIDTH,
  HEIGHT,
  { pad: 24, azimuth: AZIMUTH, elevation: ELEVATION }
);

export const at = (point: Point3): Flat => iso(point, P);
export const EX = axisVector(P, [1, 0, 0]);
export const EY = axisVector(P, [0, 1, 0]);

const fine = (v: number) => Math.round(v * 100) / 100;

export const shiftX = (dx: number) => `translate(${fine(EX[0] * dx)} ${fine(EX[1] * dx)})`;
