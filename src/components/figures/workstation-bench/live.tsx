'use client';

import * as React from 'react';
import { IsoFigure } from '@/components/iso/react/draw';
import { asksForStillness, useInView, useReadout } from '@/components/iso/react/live';
import {
  CATEGORY_SPECS,
  useWorkstationState,
  type BenchSpec,
  type BenchTarget,
} from './store';
import { HEIGHT, KEY_DOWN_VEC, WIDTH } from './view';

const MAX_CMD_LEN = 27;

const SHIFT_MAP: Record<string, string> = {
  '!': '1',
  '@': '2',
  '#': '3',
  $: '4',
  '%': '5',
  '^': '6',
  '&': '7',
  '*': '8',
  '(': '9',
  ')': '0',
  _: '-',
  ':': '.',
  '"': '.',
  '|': '\\',
  '?': '/',
};

const TOUR_SPECS: BenchSpec[] = [
  CATEGORY_SPECS.frontend,
  CATEGORY_SPECS.mobile,
  CATEGORY_SPECS.backend,
  CATEGORY_SPECS.platform,
  CATEGORY_SPECS.tools,
];

interface WorkstationLiveProps {
  label: string;
  keyCodes: string[];
  bench: React.ReactNode;
  server: React.ReactNode;
  busServer: React.ReactNode;
  monitor: React.ReactNode;
  busMobile: React.ReactNode;
  cordCoil: React.ReactNode;
  mobile: React.ReactNode;
  keyboard: React.ReactNode;
}

export function WorkstationLive({
  label,
  keyCodes,
  bench,
  server,
  busServer,
  monitor,
  busMobile,
  cordCoil,
  mobile,
  keyboard,
}: WorkstationLiveProps) {
  const benchState = useWorkstationState();
  const { anchor, say } = useReadout<HTMLDivElement>();
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const inView = useInView(stageRef);

  const keyElsRef = React.useRef<Array<SVGGElement | null>>([]);
  const keyAnimRef = React.useRef<Array<{ at: number; hold: number }>>([]);
  const activeKeysRef = React.useRef<Set<number>>(new Set());

  const badgeElRef = React.useRef<SVGTextElement | null>(null);
  const cmdElRef = React.useRef<SVGTextElement | null>(null);
  const portElRef = React.useRef<SVGTextElement | null>(null);
  const cursorElRef = React.useRef<SVGRectElement | null>(null);
  const progressElRef = React.useRef<SVGRectElement | null>(null);

  const serverBodyRef = React.useRef<SVGGElement | null>(null);
  const monitorBodyRef = React.useRef<SVGGElement | null>(null);
  const phoneBodyRef = React.useRef<SVGGElement | null>(null);
  const serverWireRef = React.useRef<SVGPathElement | null>(null);
  const mobileWireRef = React.useRef<SVGPathElement | null>(null);

  const typingQueueRef = React.useRef<string>('');
  const typedLineRef = React.useRef<string>(CATEGORY_SPECS.all.command);
  const currentSpecRef = React.useRef<BenchSpec>(CATEGORY_SPECS.all);
  const typeWaitRef = React.useRef<number>(0);
  const tourRef = React.useRef<{ active: boolean; idx: number; wait: number }>({
    active: true,
    idx: 0,
    wait: 2.2,
  });
  const idleTimerRef = React.useRef<number>(0);
  const rafRef = React.useRef<number>(0);
  const lastTimeRef = React.useRef<number>(0);
  const prevSeqRef = React.useRef<number>(0);

  const applyUnitHighlight = React.useCallback((target: BenchTarget) => {
    const setLit = (el: SVGGElement | null, on: boolean) => {
      if (!el) return;
      if (on) el.setAttribute('data-lit', '');
      else el.removeAttribute('data-lit');
    };
    const setFlow = (el: SVGPathElement | null, on: boolean) => {
      if (!el) return;
      if (on) {
        el.setAttribute('data-flow', '');
        el.setAttribute('data-tone', 'hi');
      } else {
        el.removeAttribute('data-flow');
        el.setAttribute('data-tone', 'mid');
      }
    };

    // Keep exactly one lit solid at any instant per anatomy craft rules
    setLit(monitorBodyRef.current, target === 'web' || target === 'all');
    setLit(phoneBodyRef.current, target === 'mobile');
    setLit(serverBodyRef.current, target === 'server');

    setFlow(serverWireRef.current, target === 'server' || target === 'all');
    setFlow(mobileWireRef.current, target === 'mobile' || target === 'all');
  }, []);

  const syncScreenDom = React.useCallback(() => {
    const spec = currentSpecRef.current;
    const line = typedLineRef.current;
    if (badgeElRef.current) badgeElRef.current.textContent = spec.badge;
    if (cmdElRef.current) cmdElRef.current.textContent = `$ ${line}`;
    if (portElRef.current) portElRef.current.textContent = `status: ${spec.portLabel}`;
    if (cursorElRef.current && cmdElRef.current) {
      const len =
        typeof cmdElRef.current.getComputedTextLength === 'function'
          ? cmdElRef.current.getComputedTextLength()
          : (line.length + 2) * 3.05;
      cursorElRef.current.setAttribute('x', String(Math.min(54, -41 + len + 0.8)));
    }
    if (progressElRef.current) {
      const ratio = spec.command.length > 0 ? Math.min(1, line.length / spec.command.length) : 1;
      progressElRef.current.setAttribute('width', String(Math.max(8, Math.round(94 * ratio))));
    }
    say(`${spec.target.toUpperCase()} · $ ${line || '_'}`);
  }, [say]);

  const pressKeyByCode = React.useCallback(
    (code: string, hold = 0.085) => {
      const idx = keyCodes.indexOf(code);
      if (idx < 0) return;
      const item = keyAnimRef.current[idx];
      if (!item) return;
      item.hold = hold;
      activeKeysRef.current.add(idx);
    },
    [keyCodes]
  );

  const pressChar = React.useCallback(
    (ch: string) => {
      const lower = ch.toLowerCase();
      const mapped = SHIFT_MAP[ch] ?? (ch === ' ' ? ' ' : lower);
      if (SHIFT_MAP[ch] || (ch !== lower && lower >= 'a' && lower <= 'z')) {
        pressKeyByCode('Shift', 0.12);
      }
      if (keyCodes.includes(mapped)) {
        pressKeyByCode(mapped, 0.085);
      } else {
        pressKeyByCode('.', 0.075);
      }
    },
    [keyCodes, pressKeyByCode]
  );

  const startLoop = React.useCallback(() => {
    if (rafRef.current) return;
    lastTimeRef.current = 0;

    const step = (now: number) => {
      const dt = lastTimeRef.current
        ? Math.min((now - lastTimeRef.current) / 1000, 1 / 30)
        : 1 / 60;
      lastTimeRef.current = now;
      const calm = asksForStillness();

      let keepGoing = false;

      // 1. Typing queue
      if (typingQueueRef.current.length > 0) {
        keepGoing = true;
        if (calm) {
          typedLineRef.current += typingQueueRef.current;
          typingQueueRef.current = '';
          pressKeyByCode('Enter', 0.06);
          syncScreenDom();
        } else {
          typeWaitRef.current -= dt;
          if (typeWaitRef.current <= 0) {
            const nextCh = typingQueueRef.current[0]!;
            typingQueueRef.current = typingQueueRef.current.slice(1);
            typedLineRef.current = (typedLineRef.current + nextCh).slice(0, MAX_CMD_LEN);
            pressChar(nextCh);
            if (typingQueueRef.current.length === 0) {
              pressKeyByCode('Enter', 0.11);
            }
            syncScreenDom();
            typeWaitRef.current = nextCh === ' ' ? 0.055 : 0.036;
          }
        }
      } else if (tourRef.current.active && !calm) {
        // 2. Gentle idle tour when visible and untouched
        keepGoing = true;
        tourRef.current.wait -= dt;
        if (tourRef.current.wait <= 0) {
          const nextIdx = (tourRef.current.idx + 1) % TOUR_SPECS.length;
          tourRef.current.idx = nextIdx;
          const nextSpec = TOUR_SPECS[nextIdx]!;
          currentSpecRef.current = nextSpec;
          typedLineRef.current = '';
          typingQueueRef.current = nextSpec.command;
          typeWaitRef.current = 0.05;
          tourRef.current.wait = 3.4;
          applyUnitHighlight(nextSpec.target);
          syncScreenDom();
        }
      }

      // 3. Keycap spring/follow travel
      for (const idx of Array.from(activeKeysRef.current)) {
        const kState = keyAnimRef.current[idx];
        const el = keyElsRef.current[idx];
        if (!kState || !el) {
          activeKeysRef.current.delete(idx);
          continue;
        }
        kState.hold = Math.max(0, kState.hold - dt);
        const goal = kState.hold > 0 ? 1 : 0;
        kState.at = calm
          ? goal
          : kState.at + (goal - kState.at) * (1 - Math.exp(-dt / (goal ? 0.022 : 0.055)));
        if (goal === 0 && kState.at < 0.01) {
          kState.at = 0;
          el.removeAttribute('transform');
          activeKeysRef.current.delete(idx);
        } else {
          const dx = (KEY_DOWN_VEC[0] * kState.at).toFixed(2);
          const dy = (KEY_DOWN_VEC[1] * kState.at).toFixed(2);
          el.setAttribute('transform', `translate(${dx} ${dy})`);
          keepGoing = true;
        }
      }

      if (keepGoing && inView) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [applyUnitHighlight, inView, pressChar, pressKeyByCode, syncScreenDom]);

  const pauseTourBriefly = React.useCallback(() => {
    tourRef.current.active = false;
    window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => {
      if (!asksForStillness()) {
        tourRef.current.active = true;
        tourRef.current.wait = 3.2;
        startLoop();
      }
    }, 6500);
  }, [startLoop]);

  const runSpecCommand = React.useCallback(
    (spec: BenchSpec) => {
      pauseTourBriefly();
      currentSpecRef.current = spec;
      applyUnitHighlight(spec.target);
      if (asksForStillness()) {
        typedLineRef.current = spec.command;
        typingQueueRef.current = '';
        syncScreenDom();
      } else {
        typedLineRef.current = '';
        typingQueueRef.current = spec.command;
        typeWaitRef.current = 0.02;
        syncScreenDom();
        startLoop();
      }
    },
    [applyUnitHighlight, pauseTourBriefly, startLoop, syncScreenDom]
  );

  // Bind DOM refs once after mount
  React.useEffect(() => {
    const root = stageRef.current;
    if (!root) return;
    keyElsRef.current = keyCodes.map((_, idx) =>
      root.querySelector<SVGGElement>(`[data-key="${idx}"]`)
    );
    keyAnimRef.current = keyCodes.map(() => ({ at: 0, hold: 0 }));

    badgeElRef.current = root.querySelector<SVGTextElement>('[data-part="badge"]');
    cmdElRef.current = root.querySelector<SVGTextElement>('[data-part="cmdline"]');
    portElRef.current = root.querySelector<SVGTextElement>('[data-part="portline"]');
    cursorElRef.current = root.querySelector<SVGRectElement>('[data-part="cursor"]');
    progressElRef.current = root.querySelector<SVGRectElement>('[data-part="progress"]');

    serverBodyRef.current = root.querySelector<SVGGElement>('.wb-server-body');
    monitorBodyRef.current = root.querySelector<SVGGElement>('.wb-monitor-body');
    phoneBodyRef.current = root.querySelector<SVGGElement>('.wb-phone-body');
    serverWireRef.current = root.querySelector<SVGPathElement>('[data-bus="server"] .iso-line');
    mobileWireRef.current = root.querySelector<SVGPathElement>('[data-bus="mobile"] .iso-line');

    applyUnitHighlight(currentSpecRef.current.target);
    syncScreenDom();

    return () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      window.clearTimeout(idleTimerRef.current);
    };
  }, [applyUnitHighlight, keyCodes, syncScreenDom]);

  // Start or pause RAF when entering/leaving viewport
  React.useEffect(() => {
    if (inView) {
      startLoop();
    } else {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, [inView, startLoop]);

  // React to TechMatrix category / tech card selections
  React.useEffect(() => {
    if (benchState.seq === prevSeqRef.current) return;
    prevSeqRef.current = benchState.seq;
    runSpecCommand(benchState.spec);
  }, [benchState, runSpecCommand]);

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const targetEl = e.target as Element | null;
    if (!targetEl) return;

    const keyGroup = targetEl.closest('[data-key]');
    if (keyGroup) {
      const idx = Number(keyGroup.getAttribute('data-key'));
      const code = keyCodes[idx];
      if (!code) return;
      pauseTourBriefly();
      typingQueueRef.current = '';
      pressKeyByCode(code, 0.11);
      if (code === 'Backspace') {
        typedLineRef.current = typedLineRef.current.slice(0, -1);
      } else if (code === 'Enter') {
        executeTerminalLine();
      } else if (code.length === 1 && typedLineRef.current.length < MAX_CMD_LEN) {
        typedLineRef.current += code;
      }
      syncScreenDom();
      startLoop();
      return;
    }

    const unitGroup = targetEl.closest('[data-unit]');
    if (unitGroup) {
      const unit = unitGroup.getAttribute('data-unit');
      if (unit === 'mobile') runSpecCommand(CATEGORY_SPECS.mobile);
      else if (unit === 'server') runSpecCommand(CATEGORY_SPECS.backend);
      else runSpecCommand(CATEGORY_SPECS.frontend);
    }
  };

  const executeTerminalLine = () => {
    const raw = typedLineRef.current.trim().toLowerCase();
    if (!raw || raw === 'clear') {
      typedLineRef.current = '';
      return;
    }
    if (raw === 'help') {
      currentSpecRef.current = {
        ...currentSpecRef.current,
        portLabel: 'try: web · mobile · backend · cloud',
      };
      typedLineRef.current = '';
      return;
    }
    if (raw.includes('mob') || raw.includes('flut')) {
      runSpecCommand(CATEGORY_SPECS.mobile);
      return;
    }
    if (raw.includes('back') || raw.includes('api') || raw.includes('lara')) {
      runSpecCommand(CATEGORY_SPECS.backend);
      return;
    }
    if (raw.includes('web') || raw.includes('front') || raw.includes('next')) {
      runSpecCommand(CATEGORY_SPECS.frontend);
      return;
    }
    if (raw.includes('cloud') || raw.includes('dock') || raw.includes('dev')) {
      runSpecCommand(CATEGORY_SPECS.tools);
      return;
    }
    currentSpecRef.current = {
      ...currentSpecRef.current,
      portLabel: `ran "${raw.slice(0, 18)}" (ok)`,
    };
    typedLineRef.current = '';
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Tab') return;

    if (e.key === 'Backspace') {
      e.preventDefault();
      pauseTourBriefly();
      typingQueueRef.current = '';
      pressKeyByCode('Backspace', 0.1);
      typedLineRef.current = typedLineRef.current.slice(0, -1);
      syncScreenDom();
      startLoop();
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      pauseTourBriefly();
      typingQueueRef.current = '';
      pressKeyByCode('Enter', 0.12);
      executeTerminalLine();
      syncScreenDom();
      startLoop();
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      pauseTourBriefly();
      typingQueueRef.current = '';
      if (typedLineRef.current.length >= MAX_CMD_LEN) {
        typedLineRef.current = '';
      }
      typedLineRef.current += e.key;
      pressChar(e.key);
      syncScreenDom();
      startLoop();
    }
  };

  return (
    <div
      ref={(node) => {
        stageRef.current = node;
        (anchor as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }}
      tabIndex={0}
      role="application"
      aria-label="Interactive developer workstation: click any device, keycap, or type commands like help, web, mobile, backend"
      onClick={handleStageClick}
      onKeyDown={handleKeyDown}
      className="wb-stage focus:outline-none focus-visible:ring-1 focus-visible:ring-[#FF5C1A]/50"
    >
      <IsoFigure width={WIDTH} height={HEIGHT} label={label}>
        {bench}
        {server}
        {busServer}
        {monitor}
        {busMobile}
        {cordCoil}
        {mobile}
        {keyboard}
      </IsoFigure>
    </div>
  );
}
