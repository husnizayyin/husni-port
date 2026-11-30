'use client';

import * as React from 'react';
import { IsoFigure } from '@/components/iso/react/draw';
import {
  asksForStillness,
  spring,
  useInView,
  useReadout,
  type Spring,
} from '@/components/iso/react/live';
import { PROFILE } from '@/data/profile';
import { useAppSound } from '@/context/SoundProvider';
import { encoderPointerOf } from './geometry';
import { HEIGHT, KEY_PRESS_VEC, KNOB_CENTER, KNOB_TOP, WIDTH, at } from './view';

interface ZoneOption {
  code: string;
  tz: string;
  suffix: string;
  header: string;
  status: string;
  angle: number;
}

const ZONES: ZoneOption[] = [
  {
    code: 'JKT',
    tz: 'Asia/Jakarta',
    suffix: 'WIB',
    header: 'JKT · UTC+7 · ONLINE',
    status: 'READY · JAKARTA BASE',
    angle: -45,
  },
  {
    code: 'SGP',
    tz: 'Asia/Singapore',
    suffix: 'SGT',
    header: 'SGP · UTC+8 · SYNCED',
    status: 'ARCHANGEL SG OVERLAP',
    angle: 15,
  },
  {
    code: 'LDN',
    tz: 'Europe/London',
    suffix: 'GMT',
    header: 'LDN · UTC+0 · OVERLAP',
    status: 'APAC ↔ EU WINDOW OK',
    angle: 85,
  },
];

function formatZoneClock(tz: string, suffix: string): string {
  try {
    const t = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
    return `${t} ${suffix}`;
  } catch {
    return `12:00:00 ${suffix}`;
  }
}

interface HzMacropadLiveProps {
  label: string;
  base: React.ReactNode;
  cord: React.ReactNode;
  chassis: React.ReactNode;
  keys: React.ReactNode;
}

export function HzMacropadLive({
  label,
  base,
  cord,
  chassis,
  keys,
}: HzMacropadLiveProps) {
  const { playSound } = useAppSound();
  const { anchor, say } = useReadout<HTMLDivElement>();
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(stageRef);

  const keyElsRef = React.useRef<Array<SVGGElement | null>>([]);
  const keySpringsRef = React.useRef<Spring[]>(
    Array.from({ length: 6 }, () => ({ at: 0, rate: 0 }))
  );
  const keyHoldRef = React.useRef<number[]>([0, 0, 0, 0, 0, 0]);

  const knobSpringRef = React.useRef<Spring>({ at: ZONES[0]!.angle, rate: 0 });
  const targetAngleRef = React.useRef<number>(ZONES[0]!.angle);
  const pointerElRef = React.useRef<SVGPathElement | null>(null);

  const oledZoneRef = React.useRef<SVGTextElement | null>(null);
  const oledClockRef = React.useRef<SVGTextElement | null>(null);
  const oledStatusRef = React.useRef<SVGTextElement | null>(null);

  const zoneIdxRef = React.useRef<number>(0);
  const statusOverrideRef = React.useRef<{ text: string; until: number } | null>(null);
  const litKeyIdRef = React.useRef<'h' | 'z'>('h');
  const draggingKnobRef = React.useRef<boolean>(false);

  const rafRef = React.useRef<number>(0);
  const lastRef = React.useRef<number>(0);

  const knobScreenCenter = React.useMemo(() => at([KNOB_CENTER[0], KNOB_CENTER[1], KNOB_TOP]), []);

  const updateLitMonogram = React.useCallback((which: 'h' | 'z') => {
    litKeyIdRef.current = which;
    const root = stageRef.current;
    if (!root) return;
    (['h', 'z'] as const).forEach((id) => {
      const group = root.querySelector<SVGGElement>(`[data-relief="${id}"]`);
      if (!group) return;
      const on = id === which;
      if (on) group.setAttribute('data-lit', '');
      else group.removeAttribute('data-lit');
      group.querySelectorAll('.iso-solid, .mp-relief-top').forEach((el) => {
        if (on) el.setAttribute('data-lit', '');
        else el.removeAttribute('data-lit');
      });
    });
  }, []);

  const syncOledText = React.useCallback(() => {
    const z = ZONES[zoneIdxRef.current]!;
    const clockStr = formatZoneClock(z.tz, z.suffix);
    const now = Date.now();
    const statusStr =
      statusOverrideRef.current && statusOverrideRef.current.until > now
        ? statusOverrideRef.current.text
        : z.status;

    if (oledZoneRef.current) oledZoneRef.current.textContent = z.header;
    if (oledClockRef.current) oledClockRef.current.textContent = clockStr;
    if (oledStatusRef.current) oledStatusRef.current.textContent = statusStr;
    say(`${z.code} ${clockStr} · ${statusStr}`);
  }, [say]);

  const startAnimLoop = React.useCallback(() => {
    if (rafRef.current) return;
    lastRef.current = 0;

    const step = (now: number) => {
      const dt = lastRef.current ? Math.min((now - lastRef.current) / 1000, 1 / 30) : 1 / 60;
      lastRef.current = now;
      const calm = asksForStillness();
      let active = false;

      // 1. Keycap springs
      for (let i = 0; i < 6; i++) {
        keyHoldRef.current[i] = Math.max(0, keyHoldRef.current[i]! - dt);
        const target = keyHoldRef.current[i]! > 0 ? 1 : 0;
        const sp = keySpringsRef.current[i]!;
        const settled = spring(sp, target, dt, 480, 28, calm);
        const el = keyElsRef.current[i];
        if (el) {
          if (settled && target === 0) {
            el.removeAttribute('transform');
          } else {
            const dx = (KEY_PRESS_VEC[0] * sp.at).toFixed(2);
            const dy = (KEY_PRESS_VEC[1] * sp.at).toFixed(2);
            el.setAttribute('transform', `translate(${dx} ${dy})`);
            active = true;
          }
        }
      }

      // 2. Rotary encoder spring
      const knobSettled = spring(
        knobSpringRef.current,
        targetAngleRef.current,
        dt,
        320,
        24,
        calm
      );
      if (pointerElRef.current) {
        pointerElRef.current.setAttribute('d', encoderPointerOf(knobSpringRef.current.at));
      }
      if (!knobSettled) active = true;

      if (active && inView) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [inView]);

  const flashStatus = React.useCallback(
    (text: string, ms = 2600) => {
      statusOverrideRef.current = { text, until: Date.now() + ms };
      syncOledText();
    },
    [syncOledText]
  );

  const selectZone = React.useCallback(
    (idx: number) => {
      const next = ((idx % ZONES.length) + ZONES.length) % ZONES.length;
      zoneIdxRef.current = next;
      targetAngleRef.current = ZONES[next]!.angle;
      syncOledText();
      startAnimLoop();
    },
    [startAnimLoop, syncOledText]
  );

  const triggerMacroKey = React.useCallback(
    (index: number) => {
      if (index < 0 || index >= 6) return;
      keyHoldRef.current[index] = 0.13;
      startAnimLoop();

      if (index === 0) {
        playSound('click');
        updateLitMonogram('h');
        flashStatus('3D H · HUSNI ZAYYIN');
      } else if (index === 1) {
        playSound('click');
        updateLitMonogram('z');
        flashStatus('3D Z · SOFTWARE ENG');
      } else if (index === 2) {
        playSound('tick');
        selectZone(zoneIdxRef.current + 1);
      } else if (index === 3) {
        playSound('click');
        if (typeof navigator !== 'undefined' && navigator.clipboard) {
          navigator.clipboard.writeText(PROFILE.email).catch(() => {});
        }
        flashStatus('EMAIL COPIED ✓', 3200);
      } else if (index === 4) {
        playSound('tick');
        flashStatus('@HUSNIZAYYIN · 27+ REPOS');
      } else if (index === 5) {
        playSound('open');
        flashStatus('SCROLLING TO TOP ↑');
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    },
    [flashStatus, playSound, selectZone, startAnimLoop, updateLitMonogram]
  );

  // Bind DOM elements once
  React.useEffect(() => {
    const root = stageRef.current;
    if (!root) return;
    keyElsRef.current = Array.from({ length: 6 }, (_, idx) =>
      root.querySelector<SVGGElement>(`[data-mindex="${idx}"]`)
    );
    pointerElRef.current = root.querySelector<SVGPathElement>('[data-part="knob-pointer"]');
    oledZoneRef.current = root.querySelector<SVGTextElement>('[data-oled="zone"]');
    oledClockRef.current = root.querySelector<SVGTextElement>('[data-oled="clock"]');
    oledStatusRef.current = root.querySelector<SVGTextElement>('[data-oled="status"]');

    syncOledText();
    const interval = window.setInterval(syncOledText, 1000);

    return () => {
      window.clearInterval(interval);
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
  }, [syncOledText]);

  const updateKnobFromPointer = (clientX: number, clientY: number) => {
    const svg = stageRef.current?.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const vx = ((clientX - rect.left) / rect.width) * WIDTH;
    const vy = ((clientY - rect.top) / rect.height) * HEIGHT;
    const deg = (Math.atan2(vx - knobScreenCenter[0], -(vy - knobScreenCenter[1])) * 180) / Math.PI;
    const clamped = Math.max(-95, Math.min(120, deg));
    targetAngleRef.current = clamped;

    const nearestIdx = clamped < -15 ? 0 : clamped < 50 ? 1 : 2;
    if (nearestIdx !== zoneIdxRef.current) {
      playSound('tick');
      zoneIdxRef.current = nearestIdx;
      syncOledText();
    }
    startAnimLoop();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as Element | null;
    if (!target) return;

    const knobGroup = target.closest('[data-knob]');
    if (knobGroup) {
      draggingKnobRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      updateKnobFromPointer(e.clientX, e.clientY);
      return;
    }

    const keyGroup = target.closest('[data-mindex]');
    if (keyGroup) {
      const idx = Number(keyGroup.getAttribute('data-mindex'));
      triggerMacroKey(idx);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingKnobRef.current) return;
    updateKnobFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!draggingKnobRef.current) return;
    draggingKnobRef.current = false;
    targetAngleRef.current = ZONES[zoneIdxRef.current]!.angle;
    startAnimLoop();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key >= '1' && e.key <= '6') {
      e.preventDefault();
      triggerMacroKey(Number(e.key) - 1);
    } else if (e.key === 'h' || e.key === 'H') {
      e.preventDefault();
      triggerMacroKey(0);
    } else if (e.key === 'z' || e.key === 'Z') {
      e.preventDefault();
      triggerMacroKey(1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      playSound('tick');
      selectZone(zoneIdxRef.current + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      playSound('tick');
      selectZone(zoneIdxRef.current - 1);
    }
  };

  return (
    <div
      ref={(node) => {
        stageRef.current = node;
        (anchor as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      tabIndex={0}
      role="group"
      aria-label="Interactive CNC HZ macro-pad and world-time rotary console"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className="mp-stage"
    >
      <IsoFigure width={WIDTH} height={HEIGHT} label={label}>
        {base}
        {cord}
        {chassis}
        {keys}
      </IsoFigure>
    </div>
  );
}
