import {
  coil,
  corners,
  cylinder,
  depthOf,
  haloOf,
  insetPlan,
  lineOnTop,
  pathOf,
  planOutline,
  ring,
  roundedPlan,
  sideSeam,
  slabOf,
  type Flat,
  type Plan,
  type Plane,
  type Point3,
  type SolidPaths,
} from '@/components/iso/iso-kit';
import {
  DOCK,
  DOCK_H,
  FOOT_H,
  KB,
  KB_TOP,
  KB_Z,
  MON_FRONT,
  MON_Z0,
  MON_Z1,
  MONITOR,
  NECK_X,
  NECK_Y,
  P,
  PHONE,
  PHONE_FRONT,
  PHONE_GLASS,
  PHONE_Z0,
  PHONE_Z1,
  PLATE,
  PLATE_H,
  SCREEN_BEZEL,
  SCREEN_GLASS,
  SERVER,
  SERVER_PLINTH,
  SERVER_TOP,
  STAND_BASE,
  STAND_H,
  at,
} from './view';

const byDepth = (pts: Plane[]): Plane[] =>
  [...pts].sort((a, b) => depthOf([a[0], a[1], 0], P) - depthOf([b[0], b[1], 0], P));

export function faceFlat(x0: number, z0: number, x1: number, z1: number, r: number, steps = 5) {
  return pathOf(
    roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, steps).map(([u, z]) => [u, -z]),
    true
  );
}

export interface RecessData {
  shape: string;
  y: number;
  backY: number;
  tops: string;
  shades: [string, string, string, string];
}

export function buildRecess(
  box: { x0: number; x1: number; z0: number; z1: number; r: number; depth: number },
  y: number
): RecessData {
  const { x0, x1, z0, z1, r, depth } = box;
  const pts = roundedPlan({ x: x0, y: z0, w: x1 - x0, d: z1 - z0, r }, 6);
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const sinA = Math.sin((54 * Math.PI) / 180);
  const tops: string[] = [];
  const shades: [string[], string[], string[], string[]] = [[], [], [], []];

  pts.forEach(([ax, az], idx) => {
    const [bx, bz] = pts[(idx + 1) % pts.length]!;
    const len = Math.hypot(bx - ax, bz - az) || 1;
    let nx = (bz - az) / len;
    let nz = -(bx - ax) / len;
    if (nx * (cx - (ax + bx) / 2) + nz * (cz - (az + bz) / 2) < 0) {
      nx = -nx;
      nz = -nz;
    }
    if (nx <= 0 && nz <= 0) return;
    const quad = pathOf(
      [at([ax, y, az]), at([bx, y, bz]), at([bx, y - depth, bz]), at([ax, y - depth, az])],
      true
    );
    if (nz >= nx) {
      tops.push(quad);
    } else {
      const bucket = Math.min(3, Math.max(0, Math.floor(((nx * -sinA + 1) / 2) * 4)));
      shades[bucket]!.push(quad);
    }
  });

  return {
    shape: faceFlat(x0, z0, x1, z1, r),
    y,
    backY: y - depth,
    tops: tops.join(''),
    shades: [shades[0].join(''), shades[1].join(''), shades[2].join(''), shades[3].join('')],
  };
}

function sideSlotRight(xFace: number, yCenter: number, z0: number, z1: number, half = 0.85) {
  return pathOf(
    roundedPlan({ x: yCenter - half, y: z0, w: half * 2, d: z1 - z0, r: half }, 4).map(([u, z]) =>
      at([xFace, u, z])
    ),
    true
  );
}

// 1. BENCH PLATE
const PLATE_FEET = byDepth(corners(PLATE, 20));
const PLATE_SCREWS = corners(PLATE, 9.5);
const LABEL_PLATE: Plan = { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 20, w: 50, d: 10, r: 1.5 };

export const BENCH_ART = {
  halo: haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P),
  feet: PLATE_FEET.map(([x, y]) => ({
    flange: cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.5, P, 28),
    pad: cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.5, FOOT_H - 1.5, P, 28),
  })),
  slab: slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.5),
  groove: planOutline(insetPlan(PLATE, 4.8), 0, P, 8),
  screwRings: PLATE_SCREWS.map(([x, y]) => ring(x, y, 2.2, 0, P, 16)).join(''),
  screws: PLATE_SCREWS.map(([x, y]) => at([x, y, 0])),
  labelSlab: slabOf(LABEL_PLATE, 0, 0.8, P, 3),
  labelInset: planOutline(insetPlan(LABEL_PLATE, 1.5), 0.8, P, 3),
  labelRules: [34, 24]
    .map((w, i) =>
      lineOnTop([LABEL_PLATE.x + 6, LABEL_PLATE.y + 3.4 + i * 3.1], [LABEL_PLATE.x + 6 + w, LABEL_PLATE.y + 3.4 + i * 3.1], 0.8, P)
    )
    .join(''),
  labelScrews: [
    at([LABEL_PLATE.x + 3.2, LABEL_PLATE.y + LABEL_PLATE.d / 2, 0.8]),
    at([LABEL_PLATE.x + LABEL_PLATE.w - 3.2, LABEL_PLATE.y + LABEL_PLATE.d / 2, 0.8]),
  ],
};

// 2. LINUX & POSTGRESQL SERVER BLADE TOWER
const SRV_FRONT = SERVER.y + SERVER.d; // 2
const SRV_SIDE = SERVER.x + SERVER.w; // -84
const BAYS = [72, 52, 32];

export const SERVER_ART = {
  halo: haloOf(SERVER, 0, 8, P),
  plinth: slabOf(insetPlan(SERVER, 2.5), 0, SERVER_PLINTH, P, 6),
  body: slabOf(SERVER, SERVER_PLINTH, SERVER_TOP - SERVER_PLINTH, P, 6, 1.3),
  bodySeam: sideSeam(SERVER, 22, P, 6),
  topVents: Array.from({ length: 6 }, (_, i) =>
    planOutline({ x: SERVER.x + 10, y: SERVER.y + 12 + i * 7.2, w: SERVER.w - 20, d: 2, r: 1 }, SERVER_TOP, P, 4)
  ).join(''),
  topHandle: planOutline({ x: SERVER.x + 14, y: SERVER.y + 58, w: SERVER.w - 28, d: 9, r: 4 }, SERVER_TOP, P, 6),
  sideVents: Array.from({ length: 8 }, (_, i) =>
    sideSlotRight(SRV_SIDE, SERVER.y + 14 + i * 5.8, 56, 86, 0.9)
  ).join(''),
  frontFrame: faceFlat(SERVER.x + 4, SERVER_PLINTH + 4, SRV_SIDE - 4, SERVER_TOP - 4, 3.5),
  frontY: SRV_FRONT,
  bays: BAYS.map((z0) => buildRecess({ x0: SERVER.x + 9, x1: SRV_SIDE - 9, z0, z1: z0 + 13, r: 1.8, depth: 1.8 }, SRV_FRONT)),
  bayHandles: BAYS.map((z0) => faceFlat(SERVER.x + 13, z0 + 4, SRV_SIDE - 20, z0 + 9, 1, 3)).join(''),
  bayLeds: BAYS.map((z0) => at([SRV_SIDE - 13, SRV_FRONT, z0 + 6.5])),
  powerSwitchMount: slabOf({ x: SRV_SIDE, y: -16, w: 1.2, d: 10, r: 0.8 }, 12, 12, P, 3),
  powerSwitchToggle: slabOf({ x: SRV_SIDE + 1.2, y: -14.2, w: 2, d: 6.4, r: 0.6 }, 14, 7.6, P, 3, 0.3),
  ioPortShell: slabOf({ x: SRV_SIDE, y: -42, w: 4.5, d: 8, r: 1 }, 9, 7, P, 3, 0.4),
  ioPortBoot: slabOf({ x: SRV_SIDE + 4.5, y: -40, w: 4, d: 4, r: 1.2 }, 10.5, 4, P, 3),
  ioPortScrews: [at([SRV_SIDE + 2.2, -40.4, 16]), at([SRV_SIDE + 2.2, -35.6, 16])],
};

// 3. WORKSTATION MONITOR & STAND HUB
const MON_SIDE = MONITOR.x + MONITOR.w; // 70

export const MONITOR_ART = {
  standHalo: haloOf(STAND_BASE, 0, STAND_H, P),
  standBase: slabOf(STAND_BASE, 0, STAND_H, P, 6, 0.6),
  standGroove: planOutline(insetPlan(STAND_BASE, 3), STAND_H, P, 5),
  standScrews: [
    at([STAND_BASE.x + 5, STAND_BASE.y + 5, STAND_H]),
    at([STAND_BASE.x + STAND_BASE.w - 5, STAND_BASE.y + 5, STAND_H]),
  ],
  hubLeftPort: slabOf({ x: STAND_BASE.x - 3.6, y: -50, w: 3.6, d: 7, r: 1 }, 0.6, 3.6, P, 3),
  hubRightPort: slabOf({ x: STAND_BASE.x + STAND_BASE.w, y: -50, w: 3.6, d: 7, r: 1 }, 0.6, 3.6, P, 3),
  hubFrontPort: slabOf({ x: 22, y: STAND_BASE.y + STAND_BASE.d, w: 7, d: 3.6, r: 1 }, 0.6, 3.6, P, 3),
  neckCollar: cylinder(NECK_X, NECK_Y, 7.2, STAND_H, 2.4, P, 28),
  neckPost: cylinder(NECK_X, NECK_Y, 5.2, STAND_H + 2.4, 30, P, 28),
  neckHead: slabOf({ x: NECK_X - 9, y: NECK_Y - 4, w: 18, d: 12, r: 2 }, 28, 12, P, 4, 0.5),
  caseHalo: haloOf(MONITOR, 0, 4, P),
  housing: slabOf(MONITOR, MON_Z0, MON_Z1 - MON_Z0, P, 6, 1.2),
  housingSeam: sideSeam(MONITOR, MON_Z0 + 6, P, 6),
  topVents: Array.from({ length: 8 }, (_, i) =>
    planOutline({ x: MONITOR.x + 16 + i * 12, y: MONITOR.y + 4.5, w: 8, d: 2, r: 0.9 }, MON_Z1, P, 3)
  ).join(''),
  sideSlots: Array.from({ length: 5 }, (_, i) =>
    sideSlotRight(MON_SIDE, MONITOR.y + 7.5, 48 + i * 9, 53 + i * 9, 0.8)
  ).join(''),
  bezel: buildRecess(SCREEN_BEZEL, MON_FRONT),
  glass: buildRecess(SCREEN_GLASS, MON_FRONT - SCREEN_BEZEL.depth),
  glassX: SCREEN_GLASS.x0,
  glassW: SCREEN_GLASS.x1 - SCREEN_GLASS.x0,
  glassZ0: SCREEN_GLASS.z0,
  glassZ1: SCREEN_GLASS.z1,
  glassY: MON_FRONT - SCREEN_BEZEL.depth - SCREEN_GLASS.depth,
  powerLed: [at([MON_SIDE - 10, MON_FRONT, MON_Z0 + 3])],
  webcamDot: [at([(MONITOR.x + MON_SIDE) / 2, MON_FRONT, MON_Z1 - 3])],
};

// 4. DOCKED MOBILE TEST HANDSET
const DOCK_SIDE_L = DOCK.x; // 92
const PHONE_SIDE_R = PHONE.x + PHONE.w; // 136

export const MOBILE_ART = {
  dockHalo: haloOf(DOCK, 0, DOCK_H, P),
  dockBase: slabOf(DOCK, 0, DOCK_H, P, 6, 0.8),
  dockInset: planOutline(insetPlan(DOCK, 3.5), DOCK_H, P, 5),
  dockScrews: [
    at([DOCK.x + 5, DOCK.y + DOCK.d - 5, DOCK_H]),
    at([DOCK.x + DOCK.w - 5, DOCK.y + DOCK.d - 5, DOCK_H]),
  ],
  dockUsbPort: slabOf({ x: DOCK_SIDE_L - 3.8, y: -4, w: 3.8, d: 7, r: 1 }, 1, 3.8, P, 3),
  backrest: slabOf({ x: PHONE.x + 4, y: -7, w: PHONE.w - 8, d: 9, r: 2.2 }, DOCK_H, 30, P, 4, 0.6),
  phoneBody: slabOf(PHONE, PHONE_Z0, PHONE_Z1 - PHONE_Z0, P, 5, 0.7),
  phoneBtns: [
    slabOf({ x: PHONE_SIDE_R, y: PHONE.y + 2.2, w: 1, d: 3, r: 0.4 }, 46, 6, P, 2),
    slabOf({ x: PHONE_SIDE_R, y: PHONE.y + 2.2, w: 1, d: 3, r: 0.4 }, 37, 6, P, 2),
  ],
  phoneGlass: buildRecess(PHONE_GLASS, PHONE_FRONT),
  phoneGlassY: PHONE_FRONT - PHONE_GLASS.depth,
  speakerPill: faceFlat(112, 60.2, 122, 61.6, 0.7, 3),
  cradleFrontLip: slabOf({ x: PHONE.x + 3, y: PHONE_FRONT, w: PHONE.w - 6, d: 3.2, r: 1.2 }, DOCK_H, 4.2, P, 3, 0.4),
  dockLed: [at([117, PHONE_FRONT + 3.2, DOCK_H + 2.1])],
};

// 5. BUS CABLES & COILED KEYBOARD CORD
const COIL_CFG = { x: 79, z: 3.2, r: 2.8, from: -12, to: 22, turns: 13 };
const CORD_SPRING = coil(COIL_CFG.from, COIL_CFG.to, [COIL_CFG.x, COIL_CFG.z], COIL_CFG.r, COIL_CFG.turns, 'y', P);

const curvePath = (pts: Point3[]) => pathOf(pts.map((pt) => at(pt)));

export const CABLES_ART = {
  // Server blade -> Monitor hub
  serverBusFrom: at([SRV_SIDE + 8.5, -38, 12.5]),
  serverBusVia: [
    at([-66, -42, 8]),
    at([-52, -46, 2.6]),
  ],
  serverBusTo: at([STAND_BASE.x - 3.6, -46.5, 2.4]),

  // Monitor hub -> Mobile dock USB-C
  mobileBusFrom: at([STAND_BASE.x + STAND_BASE.w + 3.6, -46.5, 2.4]),
  mobileBusVia: [
    at([62, -42, 2.2]),
    at([76, -18, 2.2]),
  ],
  mobileBusTo: at([DOCK_SIDE_L - 3.8, -0.5, 2.8]),

  // Monitor hub -> Coiled cord -> Keyboard right port
  cordLeadIn: curvePath([
    [25.5, STAND_BASE.y + STAND_BASE.d + 1.4, 2.4],
    [44, -22, 2.4],
    [68, -16, 2.8],
    [COIL_CFG.x + COIL_CFG.r, COIL_CFG.from, COIL_CFG.z],
  ]),
  coilBack: CORD_SPRING.back,
  coilFront: CORD_SPRING.front,
  cordLeadOut: curvePath([
    [COIL_CFG.x + COIL_CFG.r, COIL_CFG.to, COIL_CFG.z],
    [80, 29, 3.4],
    [KB.x + KB.w + 1.2, 36, 4.1],
  ]),
};

// 6. 60% CNC MECHANICAL KEYBOARD (49 Sculpted Keys)
const KEY_ROWS: Array<Array<[string, number]>> = [
  [
    ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1],
    ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['-', 1], ['Backspace', 2],
  ],
  [
    ['Tab', 1.4], ['q', 1], ['w', 1], ['e', 1], ['r', 1], ['t', 1],
    ['y', 1], ['u', 1], ['i', 1], ['o', 1], ['p', 1], ['\\', 1.6],
  ],
  [
    ['CapsLock', 1.7], ['a', 1], ['s', 1], ['d', 1], ['f', 1], ['g', 1],
    ['h', 1], ['j', 1], ['k', 1], ['l', 1], ['Enter', 2.3],
  ],
  [
    ['Shift', 2.1], ['z', 1], ['x', 1], ['c', 1], ['v', 1], ['b', 1],
    ['n', 1], ['m', 1], ['.', 1], ['/', 1], [' ', 2.9],
  ],
];

const U = 9.2;
const KEYS_X0 = KB.x + 5.2;
const KEYS_Y0 = KB.y + 7.2;
const ROW_HEIGHTS = [5.2, 4.8, 4.4, 4.0];

export interface KeyCapItem {
  index: number;
  code: string;
  slab: SolidPaths;
  dish: string;
  accent: boolean;
}

const builtKeys: KeyCapItem[] = [];
export const KEY_CODES: string[] = [];

KEY_ROWS.forEach((row, rIdx) => {
  let cursorX = KEYS_X0;
  const h = ROW_HEIGHTS[rIdx]!;
  for (const [code, widthUnits] of row) {
    const plan: Plan = {
      x: cursorX + 0.65,
      y: KEYS_Y0 + rIdx * 10.2 + 0.65,
      w: widthUnits * U - 1.3,
      d: 8.9,
      r: 1.3,
    };
    const index = builtKeys.length;
    KEY_CODES.push(code);
    builtKeys.push({
      index,
      code,
      slab: slabOf(plan, KB_TOP, h, P, 3, 0.38),
      dish: planOutline(insetPlan(plan, 1.5), KB_TOP + h, P, 3),
      accent: code === 'Enter',
    });
    cursorX += widthUnits * U;
  }
});

export const KEYBOARD_ART = {
  halo: haloOf(KB, 0, 4, P),
  feet: byDepth(corners(KB, 7)).map(([x, y]) => cylinder(x, y, 2.6, 0, KB_Z, P, 16)),
  chassis: slabOf(KB, KB_Z, KB_TOP - KB_Z, P, 6, 0.9),
  well: planOutline(
    { x: KEYS_X0 - 1.2, y: KEYS_Y0 - 1.2, w: 13 * U + 2.4, d: 4 * 10.2 + 1.4, r: 2 },
    KB_TOP,
    P,
    4
  ),
  screws: [
    at([KB.x + 3.6, KB.y + 3.2, KB_TOP]),
    at([KB.x + KB.w - 3.6, KB.y + 3.2, KB_TOP]),
  ],
  usbPort: slabOf({ x: KB.x + KB.w, y: 33, w: 3.8, d: 6, r: 1.2 }, 2.2, 3.8, P, 3),
  keys: builtKeys,
};
