import {
  axisVector,
  boxCorners,
  fitProjection,
  iso,
  topMatrix,
  type Flat,
  type Plan,
  type Point3,
} from '@/components/iso/iso-kit';

export const WIDTH = 620;
export const HEIGHT = 330;
export const AZIMUTH = 48;
export const ELEVATION = 32;

export const PLATE: Plan = { x: -124, y: -76, w: 248, d: 152, r: 9 };
export const PLATE_H = 8.5;
export const FOOT_H = 4.5;

export const CASE: Plan = { x: -74, y: -34, w: 154, d: 96, r: 6.5 };
export const CASE_PLINTH = 4.2;
export const CASE_TOP = 15.2;

export const OLED_PLAN: Plan = { x: -62, y: -27, w: 80, d: 22, r: 2.5 };

export const KNOB_CENTER: Flat = [48, -13];
export const KNOB_R = 13.5;
export const KNOB_BASE_H = 2.4;
export const KNOB_H = 8.6;
export const KNOB_TOP = CASE_TOP + KNOB_BASE_H + KNOB_H;

export const P = fitProjection(
  [
    ...boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    ...boxCorners(CASE, 0, KNOB_TOP + 6),
  ],
  WIDTH,
  HEIGHT,
  { pad: 22, azimuth: AZIMUTH, elevation: ELEVATION }
);

export const at = (pt: Point3): Flat => iso(pt, P);
export const KEY_PRESS_VEC = axisVector(P, [0, 0, -2.4]);
export const oledTopTransform = topMatrix([OLED_PLAN.x + 6, OLED_PLAN.y + 4.5], CASE_TOP + 0.2, P, 'x');
