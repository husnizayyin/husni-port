import {
  coil,
  corners,
  cylinder,
  depthOf,
  extrude,
  haloOf,
  insetPlan,
  knurl,
  lineOnTop,
  onTop,
  pathOf,
  planOutline,
  radialTicks,
  ring,
  sideArc,
  sideSeam,
  slabOf,
  type Flat,
  type Plan,
  type Plane,
  type Point3,
  type SolidPaths,
} from '@/components/iso/iso-kit';
import {
  CASE,
  CASE_PLINTH,
  CASE_TOP,
  FOOT_H,
  KNOB_BASE_H,
  KNOB_CENTER,
  KNOB_H,
  KNOB_R,
  KNOB_TOP,
  OLED_PLAN,
  P,
  PLATE,
  PLATE_H,
  at,
} from './view';

const byDepth = (pts: Plane[]): Plane[] =>
  [...pts].sort((a, b) => depthOf([a[0], a[1], 0], P) - depthOf([b[0], b[1], 0], P));

const curve = (pts: Point3[]) => pathOf(pts.map((pt) => at(pt)));

// 1. DESK MAT / BASE PLATE
const FEET = byDepth(corners(PLATE, 19));
const SCREWS = corners(PLATE, 9);
const BADGE: Plan = { x: PLATE.x + 14, y: PLATE.y + PLATE.d - 17, w: 46, d: 9.5, r: 1.4 };

export const PAD_BASE_ART = {
  halo: haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P),
  feet: FEET.map(([x, y]) => ({
    flange: cylinder(x, y, 6.8, -PLATE_H - FOOT_H, 1.5, P, 26),
    pad: cylinder(x, y, 5.2, -PLATE_H - FOOT_H + 1.5, FOOT_H - 1.5, P, 26),
  })),
  slab: slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.4),
  groove: planOutline(insetPlan(PLATE, 4.4), 0, P, 8),
  screwRings: SCREWS.map(([x, y]) => ring(x, y, 2.1, 0, P, 16)).join(''),
  screws: SCREWS.map(([x, y]) => at([x, y, 0])),
  badgeSlab: slabOf(BADGE, 0, 0.8, P, 3),
  badgeInset: planOutline(insetPlan(BADGE, 1.4), 0.8, P, 3),
  badgeRules: [30, 19]
    .map((w, idx) =>
      lineOnTop([BADGE.x + 5.5, BADGE.y + 3.2 + idx * 3], [BADGE.x + 5.5 + w, BADGE.y + 3.2 + idx * 3], 0.8, P)
    )
    .join(''),
  badgeScrews: [
    at([BADGE.x + 3, BADGE.y + BADGE.d / 2, 0.8]),
    at([BADGE.x + BADGE.w - 3, BADGE.y + BADGE.d / 2, 0.8]),
  ],
};

// 2. COILED GX16 AVIATOR USB-C CABLE (Rear Channel)
const GROMMET: Plan = { x: -108, y: -62, w: 12, d: 10, r: 2 };
const AVIATOR_SHELL_L: Plan = { x: -34, y: -60.2, w: 10, d: 6.8, r: 1.6 };
const AVIATOR_NUT: Plan = { x: -24, y: -61, w: 4.5, d: 8.4, r: 1.6 };
const AVIATOR_SHELL_R: Plan = { x: -19.5, y: -60.2, w: 9.5, d: 6.8, r: 1.6 };
const USB_PORT: Plan = { x: 2, y: CASE.y - 4.5, w: 11, d: 4.5, r: 1.2 };

const CORD_COIL = coil(-86, -42, [-56.8, 3.2], 2.8, 13, 'x', P, 16);

export const AVIATOR_CORD_ART = {
  leadLeft: curve([
    [-101, -56.8, 2.8],
    [-92, -56.8 + 2.8, 3.2],
    [-86, -56.8 + 2.8, 3.2],
  ]),
  grommet: slabOf(GROMMET, 0, 4.6, P, 4, 0.45),
  grommetScrews: [at([-105, -57, 4.6]), at([-99, -57, 4.6])],
  coilBack: CORD_COIL.back,
  coilFront: CORD_COIL.front,
  leadMid: curve([
    [-42, -56.8 + 2.8, 3.2],
    [-37, -56.8, 3.2],
    [-31, -56.8, 3.2],
  ]),
  aviatorLeft: slabOf(AVIATOR_SHELL_L, 0.4, 5.6, P, 4, 0.45),
  aviatorNut: slabOf(AVIATOR_NUT, 0, 6.4, P, 4, 0.5),
  aviatorRight: slabOf(AVIATOR_SHELL_R, 0.4, 5.6, P, 4, 0.45),
  aviatorScrews: [at([-29, -56.8, 6.0]), at([-14.8, -56.8, 6.0])],
  leadToCase: curve([
    [-12, -56.8, 3.2],
    [4, -54, 3.2],
    [7.5, -45, 3.2],
    [7.5, CASE.y - 2.2, 3.2],
  ]),
  usbHousing: slabOf(USB_PORT, 1, 4.8, P, 3, 0.4),
};

// 3. STEPPED CNC ALUMINUM MACRO-PAD CHASSIS + OLED + ROTARY ENCODER
const CASE_SCREWS: Plane[] = [
  [CASE.x + 6, CASE.y + 6],
  [CASE.x + CASE.w - 6, CASE.y + 6],
  [CASE.x + 6, CASE.y + CASE.d - 6],
  [CASE.x + CASE.w - 6, CASE.y + CASE.d - 6],
];

const KEYWELL: Plan = { x: -64, y: 3, w: 134, d: 50, r: 3 };

const [KX, KY] = KNOB_CENTER;
const DIAL_TICKS = radialTicks(KX, KY, KNOB_R + 4.4, 24, 6, CASE_TOP, [1.5, 2.8], P);

export function encoderPointerOf(angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  const ux = Math.sin(rad);
  const uy = -Math.cos(rad);
  const pt = (along: number, across: number) =>
    at([KX + ux * along - uy * across, KY + uy * along + ux * across, KNOB_TOP + 0.15]);
  return pathOf([pt(KNOB_R - 3.2, 0), pt(1.5, 0.85), pt(-2.2, 0.45), pt(-2.2, -0.45), pt(1.5, -0.85)], true);
}

export const CHASSIS_ART = {
  halo: haloOf(CASE, 0, 8, P),
  plinth: slabOf(insetPlan(CASE, 2.2), 0, CASE_PLINTH, P, 6),
  body: slabOf(CASE, CASE_PLINTH, CASE_TOP - CASE_PLINTH, P, 6, 1.4),
  bodySeam: sideSeam(CASE, 9.2, P, 6),
  deckScrews: CASE_SCREWS.map(([x, y]) => at([x, y, CASE_TOP])),
  deckScrewRings: CASE_SCREWS.map(([x, y]) => ring(x, y, 1.8, CASE_TOP, P, 14)).join(''),

  // OLED top window
  oledBezel: planOutline(OLED_PLAN, CASE_TOP, P, 4),
  oledScreenFill: onTop(
    [
      [OLED_PLAN.x + 1.6, OLED_PLAN.y + 1.6],
      [OLED_PLAN.x + OLED_PLAN.w - 1.6, OLED_PLAN.y + 1.6],
      [OLED_PLAN.x + OLED_PLAN.w - 1.6, OLED_PLAN.y + OLED_PLAN.d - 1.6],
      [OLED_PLAN.x + 1.6, OLED_PLAN.y + OLED_PLAN.d - 1.6],
    ],
    CASE_TOP + 0.05,
    P,
    true
  ),
  oledInnerRim: planOutline(insetPlan(OLED_PLAN, 1.6), CASE_TOP + 0.08, P, 4),

  // Rotary Encoder skirt & knurled knob
  dialOuterRing: ring(KX, KY, KNOB_R + 4.8, CASE_TOP, P, 44),
  dialTicksMinor: DIAL_TICKS.minor,
  dialTicksMajor: DIAL_TICKS.major,
  knobSkirt: cylinder(KX, KY, KNOB_R + 1.2, CASE_TOP, KNOB_BASE_H, P, 40, 0.4),
  knobBody: cylinder(KX, KY, KNOB_R, CASE_TOP + KNOB_BASE_H, KNOB_H, P, 44, 0.7),
  knobKnurl: knurl(KX, KY, KNOB_R, CASE_TOP + KNOB_BASE_H + 2, KNOB_TOP - 0.8, 44, P, 0),
  knobBand: sideArc(KX, KY, KNOB_R, CASE_TOP + KNOB_BASE_H + 2, P, 36),
  knobTopBand: sideArc(KX, KY, KNOB_R, KNOB_TOP - 0.8, P, 36),
  knobTopRing: ring(KX, KY, KNOB_R - 2.2, KNOB_TOP, P, 36),
  knobCenterDot: [at([KX, KY, KNOB_TOP])],

  // Switch plate recess
  keywell: planOutline(KEYWELL, CASE_TOP, P, 4),
};

const rectPoly = (x: number, y: number, w: number, d: number): Plane[] => [
  [x, y],
  [x + w, y],
  [x + w, y + d],
  [x, y + d],
];

// 4. 6 SCULPTED MECHANICAL KEYCAPS (2x3) WITH TRUE 3D EXTRUDED 'H' AND 'Z' MONOGRAMS
function build3DH(cx: number, cy: number, z0: number, h: number) {
  // Exact vertex-matched 3D H bars in back-to-front painter's order
  const leftRing = rectPoly(cx - 6.8, cy - 5.6, 3.8, 11.2);
  const midRing = rectPoly(cx - 3.0, cy - 1.8, 6.0, 3.6);
  const rightRing = rectPoly(cx + 3.0, cy - 5.6, 3.8, 11.2);

  const topPoly: Plane[] = [
    [cx - 6.8, cy - 5.6],
    [cx - 3.0, cy - 5.6],
    [cx - 3.0, cy - 1.8],
    [cx + 3.0, cy - 1.8],
    [cx + 3.0, cy - 5.6],
    [cx + 6.8, cy - 5.6],
    [cx + 6.8, cy + 5.6],
    [cx + 3.0, cy + 5.6],
    [cx + 3.0, cy + 1.8],
    [cx - 3.0, cy + 1.8],
    [cx - 3.0, cy + 5.6],
    [cx - 6.8, cy + 5.6],
  ];

  return {
    parts: [
      extrude(leftRing, z0, h, P, { convex: true }),
      extrude(midRing, z0, h, P, { convex: true }),
      extrude(rightRing, z0, h, P, { convex: true }),
    ],
    unifiedTop: onTop(topPoly, z0 + h, P, true),
  };
}

function build3DZ(cx: number, cy: number, z0: number, h: number) {
  // Exact vertex-matched 3D Z prisms in back-to-front painter's order
  const backRing = rectPoly(cx - 6.8, cy - 5.6, 13.6, 3.4);
  const diagRing: Plane[] = [
    [cx + 1.6, cy - 2.2],
    [cx + 6.8, cy - 2.2],
    [cx - 1.6, cy + 2.2],
    [cx - 6.8, cy + 2.2],
  ];
  const frontRing = rectPoly(cx - 6.8, cy + 2.2, 13.6, 3.4);

  const topPoly: Plane[] = [
    [cx - 6.8, cy - 5.6],
    [cx + 6.8, cy - 5.6],
    [cx + 6.8, cy - 2.2],
    [cx - 1.6, cy + 2.2],
    [cx + 6.8, cy + 2.2],
    [cx + 6.8, cy + 5.6],
    [cx - 6.8, cy + 5.6],
    [cx - 6.8, cy + 2.2],
    [cx + 1.6, cy - 2.2],
    [cx - 6.8, cy - 2.2],
  ];

  return {
    parts: [
      extrude(backRing, z0, h, P, { convex: true }),
      extrude(diagRing, z0, h, P, { convex: true }),
      extrude(frontRing, z0, h, P, { convex: true }),
    ],
    unifiedTop: onTop(topPoly, z0 + h, P, true),
  };
}

function keyLegendGlyph(kind: 'zone' | 'mail' | 'git' | 'top', cx: number, cy: number, z: number) {
  if (kind === 'zone') {
    // Closed globe ring + inner meridian diamond
    return (
      ring(cx, cy, 4.2, z, P, 20) +
      onTop(
        [
          [cx, cy - 4.2],
          [cx + 2.2, cy],
          [cx, cy + 4.2],
          [cx - 2.2, cy],
        ],
        z,
        P,
        true
      )
    );
  }
  if (kind === 'mail') {
    // Closed envelope rectangle + closed flap triangle sharing top edge
    return (
      onTop(
        [
          [cx - 5.4, cy - 3.4],
          [cx + 5.4, cy - 3.4],
          [cx + 5.4, cy + 3.4],
          [cx - 5.4, cy + 3.4],
        ],
        z,
        P,
        true
      ) +
      onTop(
        [
          [cx - 5.4, cy - 3.4],
          [cx + 5.4, cy - 3.4],
          [cx, cy + 0.8],
        ],
        z,
        P,
        true
      )
    );
  }
  if (kind === 'git') {
    // Closed diamond node icon
    return (
      onTop(
        [
          [cx, cy - 4.2],
          [cx + 4.6, cy],
          [cx, cy + 4.2],
          [cx - 4.6, cy],
        ],
        z,
        P,
        true
      ) + ring(cx, cy, 1.5, z, P, 12)
    );
  }
  // 'top' -> Closed upward delta triangle
  return onTop(
    [
      [cx, cy - 4.2],
      [cx + 4.8, cy + 3.2],
      [cx - 4.8, cy + 3.2],
    ],
    z,
    P,
    true
  );
}

export interface MacroKeySpec {
  id: 'h' | 'z' | 'zone' | 'mail' | 'git' | 'top';
  switchStem: SolidPaths;
  cap: SolidPaths;
  dish: string;
  relief3d?: { parts: SolidPaths[]; unifiedTop: string };
  glyph?: string;
}

const KEY_DEFS: Array<{ id: MacroKeySpec['id']; col: number; row: number }> = [
  { id: 'h', col: 0, row: 0 },
  { id: 'z', col: 1, row: 0 },
  { id: 'zone', col: 2, row: 0 },
  { id: 'mail', col: 0, row: 1 },
  { id: 'git', col: 1, row: 1 },
  { id: 'top', col: 2, row: 1 },
];

export const MACRO_KEYS: MacroKeySpec[] = KEY_DEFS.map(({ id, col, row }) => {
  const x = -59 + col * 43;
  const y = 7 + row * 23;
  const w = 38;
  const d = 19;
  const capZ = CASE_TOP + 2.2;
  const capH = row === 0 ? 6.0 : 5.4;
  const capTop = capZ + capH;
  const cx = x + w / 2;
  const cy = y + d / 2;

  const capPlan: Plan = { x, y, w, d, r: 2.4 };
  const stemPlan: Plan = { x: x + 6, y: y + 3.5, w: w - 12, d: d - 7, r: 1.4 };

  return {
    id,
    switchStem: slabOf(stemPlan, CASE_TOP, 2.4, P, 3),
    cap: slabOf(capPlan, capZ, capH, P, 4, 0.55),
    dish: planOutline(insetPlan(capPlan, 2.4), capTop, P, 4),
    relief3d:
      id === 'h'
        ? build3DH(cx, cy, capTop, 3.2)
        : id === 'z'
          ? build3DZ(cx, cy, capTop, 3.2)
          : undefined,
    glyph:
      id === 'zone' || id === 'mail' || id === 'git' || id === 'top'
        ? keyLegendGlyph(id, cx, cy, capTop)
        : undefined,
  };
});
