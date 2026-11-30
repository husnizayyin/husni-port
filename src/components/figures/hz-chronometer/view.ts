import {
  axisVector,
  boxCorners,
  fitProjection,
  iso,
  type Flat,
  type Plan,
  type Point3,
} from '@/components/iso/iso-kit';

export const WIDTH = 560;
export const HEIGHT = 296;
export const AZIMUTH = 48;
export const ELEVATION = 32;

export const BASE: Plan = { x: -120, y: -62, w: 244, d: 124, r: 8 };
export const BASE_H = 8.5;
export const FOOT_H = 4.5;

export const CHASE_X0 = -100;
export const CHASE_X1 = 4;
export const CHASE_Y = 36;
export const CHASE_WALL = 6.5;
export const CHASE_H = 8.5;

export const CHRONO: Flat = [66, 0];
export const CHRONO_R = 30;
export const CHRONO_Z = 3.5;
export const CHRONO_H = 9.0;
export const CHRONO_TOP = CHRONO_Z + CHRONO_H;

export const P = fitProjection(
  [
    ...boxCorners(BASE, -BASE_H - FOOT_H, 0),
    ...boxCorners({ x: -108, y: -46, w: 222, d: 92, r: 0 }, 0, 19),
  ],
  WIDTH,
  HEIGHT,
  { pad: 22, azimuth: AZIMUTH, elevation: ELEVATION }
);

export const at = (point: Point3): Flat => iso(point, P);
export const EX = axisVector(P, [1, 0, 0]);
export const EZ = axisVector(P, [0, 0, 1]);

const fine = (v: number) => Math.round(v * 100) / 100;

export const shiftXZ = (dx: number, dz = 0) =>
  `translate(${fine(EX[0] * dx + EZ[0] * dz)} ${fine(EX[1] * dx + EZ[1] * dz)})`;
