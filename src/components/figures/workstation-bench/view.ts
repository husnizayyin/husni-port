import {
  axisVector,
  boxCorners,
  fitProjection,
  iso,
  sideMatrix,
  type Flat,
  type Plan,
  type Point3,
} from '@/components/iso/iso-kit';

export const WIDTH = 680;
export const HEIGHT = 340;
export const AZIMUTH = 54;
export const ELEVATION = 30;

export const PLATE: Plan = { x: -162, y: -92, w: 324, d: 196, r: 10 };
export const PLATE_H = 9;
export const FOOT_H = 4.5;

// 1. Back-left Linux & PostgreSQL Server Blade Tower
export const SERVER: Plan = { x: -146, y: -76, w: 62, d: 78, r: 6 };
export const SERVER_PLINTH = 4;
export const SERVER_TOP = 98;

// 2. Back-center Widescreen Studio Monitor
export const STAND_BASE: Plan = { x: -24, y: -64, w: 62, d: 34, r: 4 };
export const STAND_H = 3.6;
export const NECK_X = 7;
export const NECK_Y = -49;
export const MONITOR: Plan = { x: -56, y: -42, w: 126, d: 15, r: 5 };
export const MON_Z0 = 28;
export const MON_Z1 = 108;
export const MON_FRONT = MONITOR.y + MONITOR.d; // -27

export const SCREEN_BEZEL = { x0: -50, x1: 64, z0: 34, z1: 102, r: 3.5, depth: 1.5 };
export const SCREEN_GLASS = { x0: -46, x1: 60, z0: 39, z1: 98, r: 2.5, depth: 3.2 };

// 3. Front-center CNC 60% Mechanical Keyboard
export const KB: Plan = { x: -58, y: 24, w: 130, d: 54, r: 4 };
export const KB_Z = 1.6;
export const KB_TOP = 7.8;

// 4. Front-right Docked Mobile Test Handset on Angled Cradle
export const DOCK: Plan = { x: 92, y: -14, w: 50, d: 54, r: 5 };
export const DOCK_H = 5.5;
export const PHONE: Plan = { x: 98, y: 2, w: 38, d: 7.5, r: 3.2 };
export const PHONE_Z0 = DOCK_H;
export const PHONE_Z1 = 68;
export const PHONE_FRONT = PHONE.y + PHONE.d; // 9.5
export const PHONE_GLASS = { x0: 101.5, x1: 132.5, z0: 10, z1: 63.5, r: 2, depth: 1.4 };

export const P = fitProjection(
  [
    ...boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    ...boxCorners(SERVER, 0, SERVER_TOP),
    ...boxCorners(MONITOR, MON_Z0, MON_Z1 + 2),
  ],
  WIDTH,
  HEIGHT,
  { pad: 24, azimuth: AZIMUTH, elevation: ELEVATION }
);

export const at = (point: Point3): Flat => iso(point, P);
export const frontPlane = (y: number) => sideMatrix([0, y], 0, P, 'left');
export const KEY_DOWN_VEC = axisVector(P, [0, 0, -1.9]);
