'use client';

import * as React from 'react';
import {
  asksForStillness,
  useInView,
  useLoop,
  useReadout,
  useStillness,
} from '@/components/iso/react/live';
import { useAppSound } from '@/context/SoundProvider';
import {
  ariaTextOf,
  currentSharesOf,
  gaugeValueOf,
  pctFromCarriageX,
  readoutTextOf,
  springsAt,
  stepRig,
} from './model';
import { rigFrameOf, type RigFrame } from './pose';
import {
  FOCUS_PRESETS,
  getAllocationState,
  msSinceUserAllocationAction,
  noteUserAllocationAction,
  selectAllocationPreset,
  setCustomChannelShare,
  useAllocationState,
} from './store';
import { CHANNELS_Y, EX, EY, HEIGHT, WIDTH, at } from './view';

const INITIAL_SHARES: readonly [number, number, number] = [36, 34, 30];
const REST_FRAME = rigFrameOf(INITIAL_SHARES, gaugeValueOf(INITIAL_SHARES));
const REST_ARIA = ariaTextOf(INITIAL_SHARES);

const PLANE_ORIGIN = at([0, 0, 7.6]);
const DET = EX[0] * EY[1] - EX[1] * EY[0] || 1;

function screenToWorld(svg: SVGSVGElement, clientX: number, clientY: number): [number, number] {
  const rect = svg.getBoundingClientRect();
  const sx = ((clientX - rect.left) / Math.max(1, rect.width)) * WIDTH - PLANE_ORIGIN[0];
  const sy = ((clientY - rect.top) / Math.max(1, rect.height)) * HEIGHT - PLANE_ORIGIN[1];
  const wx = (sx * EY[1] - sy * EY[0]) / DET;
  const wy = (EX[0] * sy - EX[1] * sx) / DET;
  return [wx, wy];
}

function nearestChannel(wy: number): 0 | 1 | 2 {
  const d0 = Math.abs(wy - CHANNELS_Y[0]);
  const d1 = Math.abs(wy - CHANNELS_Y[1]);
  const d2 = Math.abs(wy - CHANNELS_Y[2]);
  if (d0 <= d1 && d0 <= d2) return 0;
  if (d1 <= d2) return 1;
  return 2;
}

interface LiveNodes {
  carriages: [SVGGElement | null, SVGGElement | null, SVGGElement | null];
  coilsBack: [SVGPathElement | null, SVGPathElement | null, SVGPathElement | null];
  coilsFront: [SVGPathElement | null, SVGPathElement | null, SVGPathElement | null];
  collar: SVGGElement | null;
  needle: SVGPathElement | null;
}

function applyFrame(nodes: LiveNodes, frame: RigFrame) {
  for (let i = 0; i < 3; i++) {
    const car = nodes.carriages[i];
    if (car) {
      car.setAttribute('transform', frame.carriages[i]!);
      const isDom = frame.dominant === i;
      const beacon = car.querySelector<SVGGElement>('.alloc-beacon');
      if (beacon) {
        if (isDom) beacon.dataset.lit = '';
        else delete beacon.dataset.lit;
      }
      const idxLine = car.querySelector<SVGPathElement>('.alloc-index');
      if (idxLine) {
        idxLine.dataset.tone = isDom ? 'lit' : 'hi';
      }
    }
    nodes.coilsBack[i]?.setAttribute('d', frame.coilsBack[i]!);
    nodes.coilsFront[i]?.setAttribute('d', frame.coilsFront[i]!);
  }
  nodes.collar?.setAttribute('transform', frame.plunger);
  nodes.needle?.setAttribute('d', frame.needle);
}

interface AllocationLiveProps {
  label: string;
  base: React.ReactNode;
  frameBack: React.ReactNode;
  rod0: React.ReactNode;
  rod1: React.ReactNode;
  rod2: React.ReactNode;
  car0: React.ReactNode;
  car1: React.ReactNode;
  car2: React.ReactNode;
  frameFront: React.ReactNode;
  collar: React.ReactNode;
  dial: React.ReactNode;
  dialCap: React.ReactNode;
}

export function AllocationLive(props: AllocationLiveProps) {
  const { playSound } = useAppSound();
  const { shares, presetIdx } = useAllocationState();
  const { anchor, say } = useReadout<HTMLDivElement>();

  const stageRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const inView = useInView(stageRef);
  const stillness = useStillness();

  const springsRef = React.useRef(springsAt(INITIAL_SHARES));
  const dragChannelRef = React.useRef<0 | 1 | 2 | null>(null);
  const hoveredRef = React.useRef(false);
  const lastTickBucketRef = React.useRef<number>(-1);

  const nodesRef = React.useRef<LiveNodes>({
    carriages: [null, null, null],
    coilsBack: [null, null, null],
    coilsFront: [null, null, null],
    collar: null,
    needle: null,
  });

  const setRootRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      (stageRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      (anchor as React.MutableRefObject<HTMLDivElement | null>).current = node;
    },
    [anchor]
  );

  const kick = useLoop((dt, calm) => {
    const target = getAllocationState().shares;
    const moving = stepRig(springsRef.current, target, dt, calm);
    const cur = currentSharesOf(springsRef.current);
    const frame = rigFrameOf(cur, springsRef.current.gauge.at);
    applyFrame(nodesRef.current, frame);
    say(readoutTextOf(cur));
    if (stageRef.current) {
      stageRef.current.setAttribute('aria-valuetext', ariaTextOf(cur));
    }
    return moving;
  }, inView);

  // Kick spring loop whenever target shares change
  React.useEffect(() => {
    if (!inView) return;
    if (stillness || asksForStillness()) {
      springsRef.current = springsAt(shares);
      const frame = rigFrameOf(shares, gaugeValueOf(shares));
      applyFrame(nodesRef.current, frame);
      say(readoutTextOf(shares));
      stageRef.current?.setAttribute('aria-valuetext', ariaTextOf(shares));
      return;
    }
    kick();
  }, [shares, inView, stillness, kick, say]);

  // Calm idle preset tour when untouched and visible
  React.useEffect(() => {
    if (!inView || stillness) return;
    const timer = window.setInterval(() => {
      if (hoveredRef.current || dragChannelRef.current !== null) return;
      if (msSinceUserAllocationAction() < 6500) return;
      const cur = getAllocationState();
      selectAllocationPreset((cur.presetIdx + 1) % FOCUS_PRESETS.length, false);
    }, 4400);
    return () => window.clearInterval(timer);
  }, [inView, stillness]);

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    noteUserAllocationAction();
    const [wx, wy] = screenToWorld(svg, e.clientX, e.clientY);

    // Clicking the right-hand dial steps through presets
    if (wx > 78) {
      playSound('click');
      selectAllocationPreset((presetIdx + 1) % FOCUS_PRESETS.length, true);
      return;
    }

    const ch = nearestChannel(wy);
    dragChannelRef.current = ch;
    const pct = pctFromCarriageX(wx);
    lastTickBucketRef.current = Math.floor(pct / 5);
    playSound('tick');
    setCustomChannelShare(ch, pct);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer capture
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const ch = dragChannelRef.current;
    const svg = svgRef.current;
    if (ch === null || !svg) return;
    const [wx] = screenToWorld(svg, e.clientX, e.clientY);
    const pct = pctFromCarriageX(wx);
    const bucket = Math.floor(pct / 5);
    if (bucket !== lastTickBucketRef.current) {
      lastTickBucketRef.current = bucket;
      playSound('tick');
    }
    setCustomChannelShare(ch, pct);
  };

  const endDrag = () => {
    dragChannelRef.current = null;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      playSound('tick');
      selectAllocationPreset((presetIdx + 1) % FOCUS_PRESETS.length, true);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      playSound('tick');
      selectAllocationPreset((presetIdx - 1 + FOCUS_PRESETS.length) % FOCUS_PRESETS.length, true);
    } else if (e.key >= '1' && e.key <= '4') {
      e.preventDefault();
      playSound('tick');
      selectAllocationPreset(Number(e.key) - 1, true);
    }
  };

  return (
    <div
      ref={setRootRefs}
      className="iso-stage cursor-grab select-none active:cursor-grabbing"
      data-inview={inView ? '' : undefined}
      tabIndex={0}
      role="slider"
      aria-label="Engineering delivery channel allocation rig"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={shares[0]}
      aria-valuetext={REST_ARIA}
      onPointerEnter={() => {
        hoveredRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
      onKeyDown={handleKeyDown}
    >
      <svg
        ref={svgRef}
        className="iso-svg touch-pan-y"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={props.label}
        focusable="false"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {props.base}
        {props.frameBack}

        {/* Channel 0 (Back — Web Platforms) */}
        <path
          ref={(el) => {
            nodesRef.current.coilsBack[0] = el;
          }}
          className="iso-line"
          data-tone="lo"
          d={REST_FRAME.coilsBack[0]}
        />
        {props.rod0}
        <path
          ref={(el) => {
            nodesRef.current.coilsFront[0] = el;
          }}
          className="iso-line"
          data-tone="mid"
          d={REST_FRAME.coilsFront[0]}
        />
        <g
          ref={(el) => {
            nodesRef.current.carriages[0] = el;
          }}
          transform={REST_FRAME.carriages[0]}
        >
          {props.car0}
        </g>

        {/* Channel 1 (Middle — Mobile Apps) */}
        <path
          ref={(el) => {
            nodesRef.current.coilsBack[1] = el;
          }}
          className="iso-line"
          data-tone="lo"
          d={REST_FRAME.coilsBack[1]}
        />
        {props.rod1}
        <path
          ref={(el) => {
            nodesRef.current.coilsFront[1] = el;
          }}
          className="iso-line"
          data-tone="mid"
          d={REST_FRAME.coilsFront[1]}
        />
        <g
          ref={(el) => {
            nodesRef.current.carriages[1] = el;
          }}
          transform={REST_FRAME.carriages[1]}
        >
          {props.car1}
        </g>

        {/* Channel 2 (Front — Enterprise Systems) */}
        <path
          ref={(el) => {
            nodesRef.current.coilsBack[2] = el;
          }}
          className="iso-line"
          data-tone="lo"
          d={REST_FRAME.coilsBack[2]}
        />
        {props.rod2}
        <path
          ref={(el) => {
            nodesRef.current.coilsFront[2] = el;
          }}
          className="iso-line"
          data-tone="mid"
          d={REST_FRAME.coilsFront[2]}
        />
        <g
          ref={(el) => {
            nodesRef.current.carriages[2] = el;
          }}
          transform={REST_FRAME.carriages[2]}
        >
          {props.car2}
        </g>

        {props.frameFront}
        <g
          ref={(el) => {
            nodesRef.current.collar = el;
          }}
          transform={REST_FRAME.plunger}
        >
          {props.collar}
        </g>
        {props.dial}
        <path
          ref={(el) => {
            nodesRef.current.needle = el;
          }}
          className="iso-line"
          data-tone="lit"
          d={REST_FRAME.needle}
        />
        {props.dialCap}
      </svg>
    </div>
  );
}
