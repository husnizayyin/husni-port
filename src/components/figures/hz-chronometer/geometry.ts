import {
  corners,
  cylinder,
  depthOf,
  extrude,
  insetPlan,
  knurl,
  lineOnTop,
  planOutline,
  pointsAt,
  radialTicks,
  ring,
  sideArc,
  sideRing,
  sideSeam,
  slabOf,
  topMatrix,
  type Flat,
  type Plan,
  type Plane,
} from '@/components/iso/iso-kit';
import {
  BASE,
  BASE_H,
  CHASE_H,
  CHASE_WALL,
  CHASE_X0,
  CHASE_X1,
  CHASE_Y,
  CHRONO,
  CHRONO_H,
  CHRONO_R,
  CHRONO_TOP,
  CHRONO_Z,
  FOOT_H,
  P,
  at,
} from './view';

const join = (parts: string[]) => parts.filter(Boolean).join('');

const sortedFeet = [...corners(BASE, 17)].sort(
  (a, b) => depthOf([a[0], a[1], 0], P) - depthOf([b[0], b[1], 0], P)
);

const baseScrews = corners(BASE, 8);

const LABEL_PLATE: Plan = { x: -106, y: 46, w: 50, d: 10, r: 1.6 };

export const BASE_ART = {
  halo: slabOf(BASE, -BASE_H - FOOT_H, BASE_H, P).fill,
  feet: sortedFeet.map(([x, y]) => [
    cylinder(x, y, 6.6, -BASE_H - FOOT_H, 1.5, P, 28),
    cylinder(x, y, 5.0, -BASE_H - FOOT_H + 1.5, FOOT_H - 1.5, P, 28),
  ]),
  slab: slabOf(BASE, -BASE_H, BASE_H, P, 8, 1.4),
  groove: planOutline(insetPlan(BASE, 4.2), 0, P),
  screwRings: join(baseScrews.map(([x, y]) => ring(x, y, 2.0, 0, P, 16))),
  screws: pointsAt(
    baseScrews.map(([x, y]) => [x, y, 0]),
    P
  ),
  plate: slabOf(LABEL_PLATE, 0, 0.8, P, 4),
  plateInset: planOutline(insetPlan(LABEL_PLATE, 1.4), 0.8, P),
  plateRules: join(
    [0, 1, 2].map((r) =>
      lineOnTop(
        [LABEL_PLATE.x + 7, LABEL_PLATE.y + 3.0 + r * 2.0],
        [LABEL_PLATE.x + (r === 1 ? 31 : 41), LABEL_PLATE.y + 3.0 + r * 2.0],
        0.8,
        P
      )
    )
  ),
  plateScrews: [
    at([LABEL_PLATE.x + 3.2, LABEL_PLATE.y + LABEL_PLATE.d / 2, 0.8]),
    at([LABEL_PLATE.x + LABEL_PLATE.w - 3.2, LABEL_PLATE.y + LABEL_PLATE.d / 2, 0.8]),
  ],
};

const BACK_BAR: Plan = {
  x: CHASE_X0 - CHASE_WALL,
  y: -CHASE_Y - CHASE_WALL,
  w: CHASE_X1 - CHASE_X0 + CHASE_WALL * 2,
  d: CHASE_WALL,
  r: 1.2,
};
const FRONT_BAR: Plan = {
  x: CHASE_X0 - CHASE_WALL,
  y: CHASE_Y,
  w: CHASE_X1 - CHASE_X0 + CHASE_WALL * 2,
  d: CHASE_WALL,
  r: 1.2,
};
const LEFT_BAR: Plan = {
  x: CHASE_X0 - CHASE_WALL,
  y: -CHASE_Y,
  w: CHASE_WALL,
  d: CHASE_Y * 2,
  r: 1.0,
};
const RIGHT_BAR: Plan = {
  x: CHASE_X1,
  y: -CHASE_Y,
  w: CHASE_WALL,
  d: CHASE_Y * 2,
  r: 1.0,
};
const CHASE_FLOOR: Plan = {
  x: CHASE_X0,
  y: -CHASE_Y,
  w: CHASE_X1 - CHASE_X0,
  d: CHASE_Y * 2,
  r: 0,
};

function chaseGrid() {
  const lines: string[] = [];
  for (let x = CHASE_X0 + 16; x < CHASE_X1; x += 16) {
    lines.push(lineOnTop([x, -CHASE_Y], [x, CHASE_Y + 3], 0.8, P));
  }
  for (let y = -CHASE_Y + 18; y < CHASE_Y; y += 18) {
    lines.push(lineOnTop([CHASE_X0, y], [CHASE_X1 + 3, y], 0.8, P));
  }
  return join(lines);
}

const QUOIN_JAW: Plan = { x: -88, y: -23, w: 4.5, d: 44, r: 0.9 };
const QUOIN_CAM_POS: Flat = [-94, 28];

export const CHASE_ART = {
  backBar: slabOf(BACK_BAR, 0, CHASE_H, P, 4, 0.5),
  backScrews: [-96, -50, -4].map((x) => at([x, BACK_BAR.y + BACK_BAR.d / 2, CHASE_H])),
  floor: slabOf(CHASE_FLOOR, 0, 0.8, P, 2),
  grid: chaseGrid(),
  leftBar: slabOf(LEFT_BAR, 0, CHASE_H, P, 4, 0.5),
  leftScrews: [-22, 0, 22].map((y) => at([LEFT_BAR.x + LEFT_BAR.w / 2, y, CHASE_H])),
  springSeats: join([-12, 10].map((cy) => sideRing([CHASE_X0, cy, 4.4], 2.5, 'x', P, 16))),
  cam: cylinder(QUOIN_CAM_POS[0], QUOIN_CAM_POS[1], 4.2, 0.8, 6.8, P, 24, 0.3),
  camKnurl: knurl(QUOIN_CAM_POS[0], QUOIN_CAM_POS[1], 4.2, 0.8, 7.6, 18, P, 0),
  camSocket: ring(QUOIN_CAM_POS[0], QUOIN_CAM_POS[1], 1.7, 7.6, P, 6),
  jaw: slabOf(QUOIN_JAW, 1.0, 6.8, P, 3, 0.4),
  jawScrews: [-14, 12].map((y) => at([QUOIN_JAW.x + QUOIN_JAW.w / 2, y, 7.8])),
  rightBar: slabOf(RIGHT_BAR, 0, CHASE_H, P, 4, 0.5),
  rightScrews: [-22, 0, 22].map((y) => at([RIGHT_BAR.x + RIGHT_BAR.w / 2, y, CHASE_H])),
  frontBar: slabOf(FRONT_BAR, 0, CHASE_H, P, 4, 0.5),
  frontScrews: [-96, -50, -4].map((x) => at([x, FRONT_BAR.y + FRONT_BAR.d / 2, CHASE_H])),
};

// 3D Movable Metal Type Blocks: 'H' and 'Z'
const H_SHANK: Plan = { x: -82, y: -23, w: 37, d: 44, r: 2.0 };
const Z_SHANK: Plan = { x: -43, y: -23, w: 37, d: 44, r: 2.0 };
const SHANK_Z = 1.0;
const SHANK_H = 8.0;
const FACE_Z = SHANK_Z + SHANK_H; // 9.0
const FACE_H = 6.2;

const Z_DIAG_RING: Plane[] = [
  [-19.8, -9.2],
  [-11.2, -9.2],
  [-29.2, 7.2],
  [-37.8, 7.2],
];

export const TYPE_BLOCKS_ART = {
  hHalo: slabOf(insetPlan(H_SHANK, 1.5), 0.9, 0.2, P).fill,
  hShank: slabOf(H_SHANK, SHANK_Z, SHANK_H, P, 5, 0.7),
  hNick: sideSeam(H_SHANK, SHANK_Z + 3.8, P, 5),
  hShoulder: planOutline(insetPlan(H_SHANK, 2.2), FACE_Z, P, 5),
  hLeftStem: slabOf({ x: -77, y: -17, w: 8.2, d: 32, r: 0.8 }, FACE_Z, FACE_H, P, 3, 0.35),
  hCrossbar: slabOf({ x: -68.8, y: -5.0, w: 10.6, d: 8.0, r: 0.2 }, FACE_Z, FACE_H, P, 2, 0.3),
  hRightStem: slabOf({ x: -58.2, y: -17, w: 8.2, d: 32, r: 0.8 }, FACE_Z, FACE_H, P, 3, 0.35),

  zHalo: slabOf(insetPlan(Z_SHANK, 1.5), 0.9, 0.2, P).fill,
  zShank: slabOf(Z_SHANK, SHANK_Z, SHANK_H, P, 5, 0.7),
  zNick: sideSeam(Z_SHANK, SHANK_Z + 3.8, P, 5),
  zShoulder: planOutline(insetPlan(Z_SHANK, 2.2), FACE_Z, P, 5),
  zTopBar: slabOf({ x: -38, y: -17, w: 27, d: 7.8, r: 0.8 }, FACE_Z, FACE_H, P, 3, 0.35),
  zDiag: extrude(Z_DIAG_RING, FACE_Z, FACE_H, P, { convex: true, bevel: 0.3 }),
  zBotBar: slabOf({ x: -38, y: 7.2, w: 27, d: 7.8, r: 0.8 }, FACE_Z, FACE_H, P, 3, 0.35),
};

// Right Assembly: Live WIB (UTC+7) Coaxial Escapement Chronometer
const [CX, CY] = CHRONO;
const TURRET_BASE: Plan = { x: CX - 36, y: CY - 36, w: 72, d: 72, r: 6 };
const SEC_TICKS = radialTicks(CX, CY, CHRONO_R - 4.5, 60, 5, CHRONO_TOP, [1.5, 3.2], P);
const HOUR_DOTS: Flat[] = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx / 12) * Math.PI * 2;
  const r = CHRONO_R - 11.5;
  return at([CX + Math.sin(angle) * r, CY - Math.cos(angle) * r, CHRONO_TOP]);
});

const LINK_BRIDGE: Plan = { x: CHASE_X1 + CHASE_WALL, y: -5, w: CX - 36 - (CHASE_X1 + CHASE_WALL), d: 10, r: 1.0 };

export const CHRONO_ART = {
  bridge: slabOf(LINK_BRIDGE, 0, 3.0, P, 3, 0.4),
  bridgeScrews: [
    at([LINK_BRIDGE.x + 4, 0, 3.0]),
    at([LINK_BRIDGE.x + LINK_BRIDGE.w - 4, 0, 3.0]),
  ],
  stand: slabOf(TURRET_BASE, 0, CHRONO_Z, P, 6, 0.6),
  standScrews: corners(TURRET_BASE, 5).map(([x, y]) => at([x, y, CHRONO_Z])),
  pusherNeck: slabOf({ x: CX - 3, y: CY - CHRONO_R - 3.2, w: 6, d: 3.6, r: 0.9 }, CHRONO_Z + 2, 4.6, P, 3),
  pusherCap: slabOf({ x: CX - 4.2, y: CY - CHRONO_R - 5.4, w: 8.4, d: 2.4, r: 0.9 }, CHRONO_Z + 1.5, 5.6, P, 3, 0.3),
  drum: cylinder(CX, CY, CHRONO_R, CHRONO_Z, CHRONO_H, P, 64, 0.5),
  drumBand: sideArc(CX, CY, CHRONO_R, CHRONO_Z + CHRONO_H - 3.4, P, 48),
  drumKnurl: knurl(CX, CY, CHRONO_R, CHRONO_Z + CHRONO_H - 3.4, CHRONO_TOP, 60, P, 0),
  bezelOuter: ring(CX, CY, CHRONO_R - 2.2, CHRONO_TOP, P, 64),
  chapterOuter: ring(CX, CY, CHRONO_R - 4.5, CHRONO_TOP, P, 64),
  chapterInner: ring(CX, CY, CHRONO_R - 14.5, CHRONO_TOP, P, 48),
  ticksMinor: SEC_TICKS.minor,
  ticksMajor: SEC_TICKS.major,
  hourDots: HOUR_DOTS,
  wibLabel: topMatrix([CX, CY + 8.8], CHRONO_TOP, P, 'x'),
  crownNeck: slabOf({ x: CX + CHRONO_R - 0.6, y: -2.6, w: 4.0, d: 5.2, r: 1.0 }, CHRONO_Z + 2.2, 4.4, P, 3),
  crownHead: slabOf({ x: CX + CHRONO_R + 3.0, y: -3.6, w: 2.8, d: 7.2, r: 1.0 }, CHRONO_Z + 1.4, 6.0, P, 3, 0.3),
  pivotRing: ring(CX, CY, 1.8, CHRONO_TOP + 0.15, P, 24),
  pivotDot: [at([CX, CY, CHRONO_TOP + 0.15])],
};
