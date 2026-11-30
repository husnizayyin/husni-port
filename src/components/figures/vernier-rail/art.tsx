import * as React from 'react';
import { Dots, Line, Solid } from '@/components/iso/react/draw';
import { VERNIER_CURSOR, VERNIER_STATIC } from './geometry';
import { VernierRailLive } from './live';

const RAIL_BACK = (
  <g key="vernier-back">
    <path className="iso-halo" d={VERNIER_STATIC.leftHalo} />
    <path className="iso-halo" d={VERNIER_STATIC.beamHalo} />
    <Solid paths={VERNIER_STATIC.leftBlock} tone="mid" crease="faint" />
    <Line d={VERNIER_STATIC.leftRings} tone="lo" />
    <Dots points={VERNIER_STATIC.leftDots} size={0.48} tone="mid" />
    <Solid paths={VERNIER_STATIC.beam} tone="mid" crease="faint" />
    <Solid paths={VERNIER_STATIC.strip} tone="lo" crease="none" />
    <Line d={VERNIER_STATIC.ticksMinor} tone="lo" />
    <Line d={VERNIER_STATIC.ticksMajor} tone="mid" />
    <Line d={VERNIER_STATIC.zeroLine} tone="hi" />
  </g>
);

const CURSOR = (
  <g key="vernier-cursor">
    <path className="iso-halo" d={VERNIER_CURSOR.halo} />
    <Solid paths={VERNIER_CURSOR.saddle} tone="hi" crease="faint" />
    <Line d={VERNIER_CURSOR.saddleInset} tone="faint" />
    <Dots points={VERNIER_CURSOR.saddleDots} size={0.42} tone="mid" />
    <Solid paths={VERNIER_CURSOR.nose} tone="mid" crease="faint" />
    <Line d={VERNIER_CURSOR.indexHairline} tone="lit" />
    <Solid
      paths={VERNIER_CURSOR.turret}
      tone="mid"
      crease="faint"
      inner={<Line d={VERNIER_CURSOR.turretKnurl} tone="lo" />}
    />
    <Solid paths={VERNIER_CURSOR.cap} tone="hi" crease="faint" lit />
  </g>
);

const RAIL_FRONT = (
  <g key="vernier-front">
    <path className="iso-halo" d={VERNIER_STATIC.rightHalo} />
    <Solid paths={VERNIER_STATIC.rightBlock} tone="mid" crease="faint" />
    <Line d={VERNIER_STATIC.rightRings} tone="lo" />
    <Dots points={VERNIER_STATIC.rightDots} size={0.48} tone="mid" />
  </g>
);

export function VernierDivider({
  code,
  sectionLabel,
}: {
  code: string;
  sectionLabel: string;
}) {
  return (
    <VernierRailLive
      code={code}
      sectionLabel={sectionLabel}
      railBack={RAIL_BACK}
      cursor={CURSOR}
      railFront={RAIL_FRONT}
    />
  );
}
