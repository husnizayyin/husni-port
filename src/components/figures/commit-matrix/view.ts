import {
  axisVector,
  boxCorners,
  fitProjection,
  iso,
  type Flat,
  type Plan,
  type Point3,
} from '@/components/iso/iso-kit';
import { COLS, ROWS } from './model';

export const WIDTH = 680;
export const HEIGHT = 310;
export const AZIMUTH = 50;
export const ELEVATION = 31;

export const CELL_PITCH_X = 18;
export const CELL_PITCH_Y = 18;
export const PIN_SIZE = 11.6;

export const GRID_W = (COLS - 1) * CELL_PITCH_X + PIN_SIZE; // 209.6
export const GRID_D = (ROWS - 1) * CELL_PITCH_Y + PIN_SIZE; // 65.6
export const GRID_X0 = -GRID_W / 2; // -104.8
export const GRID_Y0 = -GRID_D / 2; // -32.8

export const BASE: Plan = { x: -142, y: -68, w: 284, d: 142, r: 9 };
export const BASE_H = 9;
export const FOOT_H = 4.5;

export const BED: Plan = { x: GRID_X0 - 8, y: GRID_Y0 - 8, w: GRID_W + 16, d: GRID_D + 16, r: 4 };
export const BED_Z = 0.8;

export const BACK_RAIL_Y = GRID_Y0 - 18; // -50.8
export const FRONT_RAIL_Y = GRID_Y0 + GRID_D + 13; // +45.8
export const RAIL_W = GRID_W + 24;
export const RAIL_X0 = -RAIL_W / 2;
export const RAIL_H = 4.5;

export const BEAM_Z = 40;
export const BEAM_H = 5.5;

export function cellOrigin(col: number, row: number): [number, number] {
  return [GRID_X0 + col * CELL_PITCH_X, GRID_Y0 + row * CELL_PITCH_Y];
}

export function cellCenter(col: number, row: number): [number, number] {
  const [x, y] = cellOrigin(col, row);
  return [x + PIN_SIZE / 2, y + PIN_SIZE / 2];
}

export const P = fitProjection(
  [
    ...boxCorners(BASE, -BASE_H - FOOT_H, 0),
    ...boxCorners(BASE, 0, BEAM_Z + BEAM_H + 8),
  ],
  WIDTH,
  HEIGHT,
  { pad: 22, azimuth: AZIMUTH, elevation: ELEVATION }
);

export const at = (pt: Point3): Flat => iso(pt, P);
export const EX = axisVector(P, [1, 0, 0]);
export const EY = axisVector(P, [0, 1, 0]);
