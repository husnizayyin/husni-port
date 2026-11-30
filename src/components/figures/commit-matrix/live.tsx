'use client';

import * as React from 'react';
import { IsoFigure } from '@/components/iso/react/draw';
import { asksForStillness, follow, useInView, useReadout } from '@/components/iso/react/live';
import { useAppSound } from '@/context/SoundProvider';
import { pinPathsOf } from './geometry';
import {
  COLS,
  INITIAL_2026_BUCKETS,
  ROWS,
  setActiveCommitCell,
  useCommitMatrixState,
} from './store';
import { EX, EY, HEIGHT, WIDTH, at, cellCenter } from './view';

interface PinDomRefs {
  solid: SVGGElement | null;
  fill: SVGPathElement | null;
  shades: Array<SVGPathElement | null>;
  top: SVGPathElement | null;
  crease: SVGPathElement | null;
  bevel: SVGPathElement | null;
  edge: SVGPathElement | null;
}

interface CommitMatrixLiveProps {
  label: string;
  base: React.ReactNode;
  gantryBack: React.ReactNode;
  pins: React.ReactNode;
  railsFront: React.ReactNode;
  gantrySpan: React.ReactNode;
  probeHead: React.ReactNode;
}

export function CommitMatrixLive({
  label,
  base,
  gantryBack,
  pins,
  railsFront,
  gantrySpan,
  probeHead,
}: CommitMatrixLiveProps) {
  const { playSound } = useAppSound();
  const matrix = useCommitMatrixState();
  const { anchor, say } = useReadout<HTMLDivElement>();
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(stageRef);

  const pinNodesRef = React.useRef<PinDomRefs[]>([]);
  const gantryBackRef = React.useRef<SVGGElement | null>(null);
  const gantrySpanRef = React.useRef<SVGGElement | null>(null);
  const probeRef = React.useRef<SVGGElement | null>(null);

  const currentHeightsRef = React.useRef<number[]>(INITIAL_2026_BUCKETS.map((b) => b.height));
  const targetHeightsRef = React.useRef<number[]>(INITIAL_2026_BUCKETS.map((b) => b.height));
  const gantryPosRef = React.useRef<[number, number]>(cellCenter(10, 3));
  const targetPosRef = React.useRef<[number, number]>(cellCenter(10, 3));
  const activeIdxRef = React.useRef<number>(10 * ROWS + 3);

  const tourRef = React.useRef<{ active: boolean; wait: number; cursor: number }>({
    active: true,
    wait: 1.8,
    cursor: 43,
  });
  const idleTimerRef = React.useRef<number>(0);
  const rafRef = React.useRef<number>(0);
  const lastTimeRef = React.useRef<number>(0);

  const cellScreenCenters = React.useMemo(() => {
    const pts: Array<{ col: number; row: number; sx: number; sy: number }> = [];
    for (let c = 0; c < COLS; c++) {
      for (let r = 0; r < ROWS; r++) {
        const [wx, wy] = cellCenter(c, r);
        const [sx, sy] = at([wx, wy, 12]);
        pts.push({ col: c, row: r, sx, sy });
      }
    }
    return pts;
  }, []);

  const applyGantryTransforms = React.useCallback((wx: number, wy: number) => {
    const gx = (EX[0] * wx).toFixed(2);
    const gy = (EX[1] * wx).toFixed(2);
    const px = (EX[0] * wx + EY[0] * wy).toFixed(2);
    const py = (EX[1] * wx + EY[1] * wy).toFixed(2);

    gantryBackRef.current?.setAttribute('transform', `translate(${gx} ${gy})`);
    gantrySpanRef.current?.setAttribute('transform', `translate(${gx} ${gy})`);
    probeRef.current?.setAttribute('transform', `translate(${px} ${py})`);
  }, []);

  const updateReadoutAndLit = React.useCallback(() => {
    const buckets = matrix.bucketsByYear[matrix.year] ?? INITIAL_2026_BUCKETS;
    const [col, row] = matrix.activeCell;
    const activeIndex = col * ROWS + row;
    activeIdxRef.current = activeIndex;

    pinNodesRef.current.forEach((node, idx) => {
      if (!node.solid) return;
      const b = buckets[idx];
      if (idx === activeIndex) {
        node.solid.setAttribute('data-lit', '');
      } else {
        node.solid.removeAttribute('data-lit');
      }
      if (node.edge && b) {
        const tone = b.commits >= 28 ? 'hi' : b.commits >= 12 ? 'mid' : 'lo';
        node.edge.setAttribute('data-tone', tone);
      }
    });

    const cell = buckets[activeIndex];
    const yrTotal = matrix.totalsByYear[matrix.year] ?? 1200;
    if (cell) {
      say(`${matrix.year} · ${cell.label} · ${cell.commits} COMMITS · ${yrTotal.toLocaleString()} TOTAL`);
    }
  }, [matrix, say]);

  const startLoop = React.useCallback(() => {
    if (rafRef.current) return;
    lastTimeRef.current = 0;

    const tick = (now: number) => {
      const dt = lastTimeRef.current
        ? Math.min((now - lastTimeRef.current) / 1000, 1 / 30)
        : 1 / 60;
      lastTimeRef.current = now;
      const calm = asksForStillness();
      let moving = false;

      // 1. Idle scanner tour across cells
      if (tourRef.current.active && !calm) {
        moving = true;
        tourRef.current.wait -= dt;
        if (tourRef.current.wait <= 0) {
          tourRef.current.cursor = (tourRef.current.cursor + 5) % (COLS * ROWS);
          const nextCol = Math.floor(tourRef.current.cursor / ROWS);
          const nextRow = tourRef.current.cursor % ROWS;
          setActiveCommitCell(nextCol, nextRow);
          tourRef.current.wait = 1.65;
        }
      }

      // 2. Smoothly ease gantry & probe carriage
      const [cx, cy] = gantryPosRef.current;
      const [tx, ty] = targetPosRef.current;
      const nx = follow(cx, tx, dt, 0.085, calm);
      const ny = follow(cy, ty, dt, 0.085, calm);
      if (nx !== cx || ny !== cy) {
        gantryPosRef.current = [nx, ny];
        applyGantryTransforms(nx, ny);
        if (nx !== tx || ny !== ty) moving = true;
      }

      // 3. Smoothly morph 48 3D column heights on year switches
      const curH = currentHeightsRef.current;
      const tgtH = targetHeightsRef.current;
      for (let i = 0; i < curH.length; i++) {
        const ch = curH[i]!;
        const th = tgtH[i]!;
        if (ch === th) continue;
        const nh = follow(ch, th, dt, 0.11, calm);
        curH[i] = nh;
        if (nh !== th) moving = true;

        const refs = pinNodesRef.current[i];
        if (!refs) continue;
        const col = Math.floor(i / ROWS);
        const row = i % ROWS;
        const nextPaths = pinPathsOf(col, row, nh);
        refs.fill?.setAttribute('d', nextPaths.fill);
        nextPaths.shades.forEach((d, sIdx) => refs.shades[sIdx]?.setAttribute('d', d));
        refs.top?.setAttribute('d', nextPaths.top);
        refs.crease?.setAttribute('d', nextPaths.crease);
        refs.bevel?.setAttribute('d', nextPaths.bevel ?? '');
        refs.edge?.setAttribute('d', nextPaths.outline);
      }

      if (moving && inView) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyGantryTransforms, inView]);

  const holdManualFocus = React.useCallback(() => {
    tourRef.current.active = false;
    window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      if (!asksForStillness()) {
        tourRef.current.active = true;
        tourRef.current.wait = 2.4;
        startLoop();
      }
    }, 5500);
  }, [startLoop]);

  // Mount DOM references once
  React.useEffect(() => {
    const root = stageRef.current;
    if (!root) return;

    const groups = Array.from(root.querySelectorAll<SVGGElement>('[data-pin]'));
    pinNodesRef.current = groups.map((g) => ({
      solid: g.querySelector<SVGGElement>('.iso-solid'),
      fill: g.querySelector<SVGPathElement>('.iso-fill'),
      shades: [
        g.querySelector<SVGPathElement>('.iso-shade[data-shade="0"]'),
        g.querySelector<SVGPathElement>('.iso-shade[data-shade="1"]'),
        g.querySelector<SVGPathElement>('.iso-shade[data-shade="2"]'),
        g.querySelector<SVGPathElement>('.iso-shade[data-shade="3"]'),
      ],
      top: g.querySelector<SVGPathElement>('.iso-top'),
      crease: g.querySelector<SVGPathElement>('.iso-crease'),
      bevel: g.querySelector<SVGPathElement>('.iso-bevel'),
      edge: g.querySelector<SVGPathElement>('.iso-edge'),
    }));

    const svgEl = root.querySelector('svg');
    if (svgEl) {
      const topGroups = Array.from(svgEl.children) as SVGGElement[];
      gantryBackRef.current = topGroups[1] ?? null;
      gantrySpanRef.current = topGroups[4] ?? null;
      probeRef.current = topGroups[5] ?? null;
    }

    const [ix, iy] = gantryPosRef.current;
    applyGantryTransforms(ix, iy);
    updateReadoutAndLit();

    return () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      window.clearTimeout(idleTimerRef.current);
    };
  }, [applyGantryTransforms, updateReadoutAndLit]);

  // Sync store changes -> target heights + gantry target
  React.useEffect(() => {
    const buckets = matrix.bucketsByYear[matrix.year] ?? INITIAL_2026_BUCKETS;
    targetHeightsRef.current = buckets.map((b) => b.height);
    const [c, r] = matrix.activeCell;
    targetPosRef.current = cellCenter(c, r);
    updateReadoutAndLit();
    if (inView) startLoop();
  }, [inView, matrix, startLoop, updateReadoutAndLit]);

  React.useEffect(() => {
    if (inView) startLoop();
    else {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, [inView, startLoop]);

  const pickCellFromPointer = (clientX: number, clientY: number, withSound: boolean) => {
    const svg = stageRef.current?.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const vx = ((clientX - rect.left) / rect.width) * WIDTH;
    const vy = ((clientY - rect.top) / rect.height) * HEIGHT;

    let best = cellScreenCenters[0]!;
    let bestDist = Infinity;
    for (const item of cellScreenCenters) {
      const d = (item.sx - vx) ** 2 + (item.sy - vy) ** 2;
      if (d < bestDist) {
        bestDist = d;
        best = item;
      }
    }
    const prev = matrix.activeCell;
    if (best.col !== prev[0] || best.row !== prev[1]) {
      if (withSound) playSound('tick');
      setActiveCommitCell(best.col, best.row);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const [c, r] = matrix.activeCell;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      holdManualFocus();
      playSound('tick');
      setActiveCommitCell((c + 1) % COLS, r);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      holdManualFocus();
      playSound('tick');
      setActiveCommitCell((c + COLS - 1) % COLS, r);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      holdManualFocus();
      playSound('tick');
      setActiveCommitCell(c, (r + 1) % ROWS);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      holdManualFocus();
      playSound('tick');
      setActiveCommitCell(c, (r + ROWS - 1) % ROWS);
    }
  };

  return (
    <div
      ref={(node) => {
        stageRef.current = node;
        (anchor as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      tabIndex={0}
      role="slider"
      aria-label="3D GitHub contribution matrix scanner"
      aria-valuemin={1}
      aria-valuemax={48}
      aria-valuenow={matrix.activeCell[0] * ROWS + matrix.activeCell[1] + 1}
      onPointerMove={(e) => {
        holdManualFocus();
        pickCellFromPointer(e.clientX, e.clientY, false);
      }}
      onPointerDown={(e) => {
        holdManualFocus();
        pickCellFromPointer(e.clientX, e.clientY, true);
      }}
      onKeyDown={handleKeyDown}
      className="cursor-crosshair select-none"
    >
      <IsoFigure width={WIDTH} height={HEIGHT} label={label}>
        {base}
        {gantryBack}
        {pins}
        {railsFront}
        {gantrySpan}
        {probeHead}
      </IsoFigure>
    </div>
  );
}
