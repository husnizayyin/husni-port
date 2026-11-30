import { coil, pathOf } from '@/components/iso/iso-kit';
import { CHASE_X0, CHRONO, CHRONO_R, CHRONO_TOP, P, at, shiftXZ } from './view';

export interface ChronoFrame {
  quoinShift: string;
  coilsBack: string;
  coilsFront: string;
  typeLift: string;
  hourHand: string;
  minuteHand: string;
  secondHand: string;
  stamped: boolean;
  readout: string;
  aria: string;
}

function handPolygon(angleRad: number, length: number, tail: number, halfWidth: number, z: number): string {
  const ux = Math.sin(angleRad);
  const uy = -Math.cos(angleRad);
  const [cx, cy] = CHRONO;
  const pt = (along: number, across: number) =>
    at([cx + ux * along - uy * across, cy + uy * along + ux * across, z]);
  return pathOf(
    [
      pt(length, 0),
      pt(0, halfWidth),
      pt(-tail, halfWidth * 0.48),
      pt(-tail, -halfWidth * 0.48),
      pt(0, -halfWidth),
    ],
    true
  );
}

export function jakartaPartsOf(nowMs: number): {
  hours: number;
  minutes: number;
  seconds: number;
  millis: number;
  formatted: string;
} {
  // Jakarta WIB is strictly UTC+7 (no DST)
  const wibMs = nowMs + 7 * 3600 * 1000;
  const date = new Date(wibMs);
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const seconds = date.getUTCSeconds();
  const millis = date.getUTCMilliseconds();
  const pad2 = (n: number) => String(n).padStart(2, '0');
  return {
    hours,
    minutes,
    seconds,
    millis,
    formatted: `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)} WIB`,
  };
}

export function chronoFrameOf(nowMs: number, stampLift: number, stamped: boolean): ChronoFrame {
  const { hours, minutes, seconds, millis, formatted } = jakartaPartsOf(nowMs);
  const smoothSec = seconds + millis / 1000;
  const smoothMin = minutes + smoothSec / 60;
  const smoothHr = (hours % 12) + smoothMin / 60;

  const secAngle = (smoothSec / 60) * Math.PI * 2;
  const minAngle = (smoothMin / 60) * Math.PI * 2;
  const hrAngle = (smoothHr / 12) * Math.PI * 2;

  const jawOffset = stamped ? 1.2 : 0;
  const cTop = coil(CHASE_X0, -86.2 + jawOffset, [-12, 4.4], 2.5, 4, 'x', P, 14);
  const cBot = coil(CHASE_X0, -86.2 + jawOffset, [10, 4.4], 2.5, 4, 'x', P, 14);

  return {
    quoinShift: shiftXZ(jawOffset, 0),
    coilsBack: cTop.back + cBot.back,
    coilsFront: cTop.front + cBot.front,
    typeLift: shiftXZ(0, stampLift),
    hourHand: handPolygon(hrAngle, CHRONO_R - 14.5, 3.6, 1.05, CHRONO_TOP + 0.08),
    minuteHand: handPolygon(minAngle, CHRONO_R - 8.2, 4.4, 0.85, CHRONO_TOP + 0.1),
    secondHand: handPolygon(secAngle, CHRONO_R - 5.8, 5.2, 0.6, CHRONO_TOP + 0.12),
    stamped,
    readout: `${formatted} · UTC+7 · ${stamped ? 'HZ RAISED' : 'HZ LOCKED'}`,
    aria: `Jakarta time ${formatted}, UTC plus 7. 3D HZ movable type blocks ${stamped ? 'raised for inspection' : 'locked in chase'}.`,
  };
}
