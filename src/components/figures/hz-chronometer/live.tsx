'use client';

import * as React from 'react';
import {
  spring,
  useInView,
  useLoop,
  useReadout,
  useStillness,
  type Spring,
} from '@/components/iso/react/live';
import { useAppSound } from '@/context/SoundProvider';
import { chronoFrameOf, type ChronoFrame } from './pose';
import { HEIGHT, WIDTH } from './view';

// Deterministic watchmaker rest pose (10:10:36 WIB) for SSR hydration match
const REST_MS = Date.UTC(2026, 0, 1, 3, 10, 36);
const REST_FRAME = chronoFrameOf(REST_MS, 0, false);

interface ChronoNodes {
  coilsBack: SVGPathElement | null;
  coilsFront: SVGPathElement | null;
  jaw: SVGGElement | null;
  typeGroup: SVGGElement | null;
  hourHand: SVGPathElement | null;
  minuteHand: SVGPathElement | null;
  secondHand: SVGPathElement | null;
}

function applyChrono(nodes: ChronoNodes, frame: ChronoFrame) {
  nodes.coilsBack?.setAttribute('d', frame.coilsBack);
  nodes.coilsFront?.setAttribute('d', frame.coilsFront);
  nodes.jaw?.setAttribute('transform', frame.quoinShift);
  if (nodes.typeGroup) {
    nodes.typeGroup.setAttribute('transform', frame.typeLift);
    nodes.typeGroup.querySelectorAll<SVGGElement>('.hz-glyph').forEach((g) => {
      if (frame.stamped) g.dataset.lit = '';
      else delete g.dataset.lit;
    });
  }
  nodes.hourHand?.setAttribute('d', frame.hourHand);
  nodes.minuteHand?.setAttribute('d', frame.minuteHand);
  if (nodes.secondHand) {
    nodes.secondHand.setAttribute('d', frame.secondHand);
    nodes.secondHand.dataset.tone = frame.stamped ? 'hi' : 'lit';
  }
}

interface HzChronometerLiveProps {
  label: string;
  base: React.ReactNode;
  chaseBack: React.ReactNode;
  quoinJaw: React.ReactNode;
  quoinCam: React.ReactNode;
  typeBlocks: React.ReactNode;
  chaseFront: React.ReactNode;
  chronoBody: React.ReactNode;
  chronoCap: React.ReactNode;
}

export function HzChronometerLive(props: HzChronometerLiveProps) {
  const { playSound } = useAppSound();
  const { anchor, say } = useReadout<HTMLDivElement>();
  const stageRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef);
  const stillness = useStillness();

  const [stamped, setStamped] = React.useState(false);
  const stampedRef = React.useRef(false);
  stampedRef.current = stamped;

  const liftSpringRef = React.useRef<Spring>({ at: 0, rate: 0 });
  const nodesRef = React.useRef<ChronoNodes>({
    coilsBack: null,
    coilsFront: null,
    jaw: null,
    typeGroup: null,
    hourHand: null,
    minuteHand: null,
    secondHand: null,
  });

  const setRootRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      (stageRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      (anchor as React.MutableRefObject<HTMLDivElement | null>).current = node;
    },
    [anchor]
  );

  // Live loop while in view (continuous sweep in normal mode; static single update under reduced motion)
  useLoop((dt, calm) => {
    const targetLift = stampedRef.current ? 3.0 : 0;
    const settled = spring(liftSpringRef.current, targetLift, dt, 240, 22, calm);
    const frame = chronoFrameOf(Date.now(), liftSpringRef.current.at, stampedRef.current);
    applyChrono(nodesRef.current, frame);
    say(frame.readout);
    stageRef.current?.setAttribute('aria-valuetext', frame.aria);
    return !calm || !settled;
  }, inView && !stillness);

  // Under prefers-reduced-motion, update once per second without sweeping animation
  React.useEffect(() => {
    if (!inView || !stillness) return;
    const syncOnce = () => {
      const targetLift = stampedRef.current ? 3.0 : 0;
      liftSpringRef.current = { at: targetLift, rate: 0 };
      const frame = chronoFrameOf(Date.now(), targetLift, stampedRef.current);
      applyChrono(nodesRef.current, frame);
      say(frame.readout);
      stageRef.current?.setAttribute('aria-valuetext', frame.aria);
    };
    syncOnce();
    const timer = window.setInterval(syncOnce, 1000);
    return () => window.clearInterval(timer);
  }, [inView, stillness, stamped, say]);

  const toggleStamp = () => {
    playSound('click');
    setStamped((prev) => !prev);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      toggleStamp();
    }
  };

  return (
    <div
      ref={setRootRefs}
      className="iso-stage cursor-pointer select-none"
      data-inview={inView ? '' : undefined}
      tabIndex={0}
      role="button"
      aria-pressed={stamped}
      aria-label="3D HZ movable type chase and live Jakarta WIB chronometer. Activate to raise or lock the 3D HZ type blocks."
      onClick={toggleStamp}
      onKeyDown={handleKeyDown}
    >
      <svg
        className="iso-svg"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-label={props.label}
        focusable="false"
      >
        {props.base}
        {props.chaseBack}

        <path
          ref={(el) => {
            nodesRef.current.coilsBack = el;
          }}
          className="iso-line"
          data-tone="lo"
          d={REST_FRAME.coilsBack}
        />
        <path
          ref={(el) => {
            nodesRef.current.coilsFront = el;
          }}
          className="iso-line"
          data-tone="mid"
          d={REST_FRAME.coilsFront}
        />

        <g
          ref={(el) => {
            nodesRef.current.jaw = el;
          }}
          transform={REST_FRAME.quoinShift}
        >
          {props.quoinJaw}
        </g>

        <g
          ref={(el) => {
            nodesRef.current.typeGroup = el;
          }}
          transform={REST_FRAME.typeLift}
        >
          {props.typeBlocks}
        </g>

        {props.quoinCam}
        {props.chaseFront}

        {props.chronoBody}
        <path
          ref={(el) => {
            nodesRef.current.hourHand = el;
          }}
          className="iso-line"
          data-tone="hi"
          d={REST_FRAME.hourHand}
        />
        <path
          ref={(el) => {
            nodesRef.current.minuteHand = el;
          }}
          className="iso-line"
          data-tone="hi"
          d={REST_FRAME.minuteHand}
        />
        <path
          ref={(el) => {
            nodesRef.current.secondHand = el;
          }}
          className="iso-line"
          data-tone="lit"
          d={REST_FRAME.secondHand}
        />
        {props.chronoCap}
      </svg>
    </div>
  );
}
