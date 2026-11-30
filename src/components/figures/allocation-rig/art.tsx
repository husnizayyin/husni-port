import * as React from 'react';
import { Dots, FaceText, Line, Solid } from '@/components/iso/react/draw';
import {
  BASE_ART,
  CARRIAGES_STATIC,
  CHANNELS_STATIC,
  DIAL_ART,
  FRAME_ART,
} from './geometry';
import { AllocationLive } from './live';

const BASE = (
  <g key="base">
    <path className="iso-halo" d={BASE_ART.halo} />
    {BASE_ART.feet.map((parts, idx) => (
      <g key={idx}>
        <Solid paths={parts[0]!} tone="lo" crease="faint" />
        <Solid paths={parts[1]!} tone="mid" crease="faint" />
      </g>
    ))}
    <Solid paths={BASE_ART.slab} tone="mid" crease="faint" />
    <Line d={BASE_ART.groove} tone="lo" />
    <Line d={BASE_ART.screwRings} tone="lo" />
    <Dots points={BASE_ART.screws} size={0.5} tone="mid" />
    <Solid paths={BASE_ART.plate} tone="lo" crease="none" />
    <Line d={BASE_ART.plateInset} tone="faint" />
    <Line d={BASE_ART.plateRules} tone="lo" free />
    <Dots points={BASE_ART.plateScrews} size={0.45} tone="mid" />
  </g>
);

const FRAME_BACK = (
  <g key="frame-back">
    <Solid paths={FRAME_ART.backTie} tone="mid" crease="faint" />
    <Dots points={FRAME_ART.backScrews} size={0.48} tone="mid" />
    <Solid paths={FRAME_ART.floor} tone="lo" crease="none" flat />
    <Line d={FRAME_ART.grid} tone="faint" />
    <Solid paths={FRAME_ART.leftWall} tone="mid" crease="faint" />
    <Dots points={FRAME_ART.leftScrews} size={0.48} tone="mid" />
    <Line d={FRAME_ART.leftBores} tone="lo" />
  </g>
);

function buildChannelRodArt(idx: 0 | 1 | 2) {
  const ch = CHANNELS_STATIC[idx]!;
  return (
    <g key={`ch-rod-${idx}`}>
      <Solid paths={ch.strip} tone="lo" crease="none" />
      <Line d={ch.ticksMinor} tone="lo" />
      <Line d={ch.ticksMajor} tone="mid" />
      <Line d={ch.zeroTick} tone="hi" />
      <Dots points={ch.stripScrews} size={0.42} tone="mid" />
      <Solid paths={ch.rod} tone="mid" crease="none" />
      <Solid paths={ch.stops[0]} tone="mid" crease="faint" />
      <Solid paths={ch.stops[1]} tone="mid" crease="faint" />
      <Dots points={ch.stopScrews} size={0.44} tone="mid" />
    </g>
  );
}

function buildCarriageArt(idx: 0 | 1 | 2) {
  const c = CARRIAGES_STATIC[idx]!;
  const initialDom = idx === 0;
  return (
    <g key={`ch-car-${idx}`}>
      <path className="iso-halo" d={c.halo} />
      <Solid paths={c.bushLeft} tone="mid" crease="faint" />
      <Solid paths={c.bushRight} tone="mid" crease="faint" />
      <Dots points={c.bushScrews} size={0.42} tone="mid" />
      <Solid paths={c.body} tone="hi" crease="faint" />
      <Line d={c.bodyInset} tone="faint" />
      <Dots points={c.bodyScrews} size={0.42} tone="mid" />
      <Solid paths={c.tongue} tone="mid" crease="faint" />
      <Line d={c.indexLine} tone={initialDom ? 'lit' : 'hi'} className="alloc-index" />
      <Solid
        paths={c.turret}
        tone="mid"
        crease="faint"
        inner={<Line d={c.turretKnurl} tone="lo" />}
      />
      <Solid
        paths={c.beacon}
        tone="hi"
        crease="faint"
        lit={initialDom}
        className="alloc-beacon"
      />
    </g>
  );
}

const CH_ROD_0 = buildChannelRodArt(0);
const CH_ROD_1 = buildChannelRodArt(1);
const CH_ROD_2 = buildChannelRodArt(2);

const CH_CAR_0 = buildCarriageArt(0);
const CH_CAR_1 = buildCarriageArt(1);
const CH_CAR_2 = buildCarriageArt(2);

const FRAME_FRONT = (
  <g key="frame-front">
    <Solid paths={FRAME_ART.rightWall} tone="mid" crease="faint" />
    <Dots points={FRAME_ART.rightScrews} size={0.48} tone="mid" />
    <Line d={FRAME_ART.rightBores} tone="lo" />
    <Dots points={FRAME_ART.rightNuts} size={0.52} tone="mid" />
    <Solid paths={FRAME_ART.frontTie} tone="mid" crease="faint" />
    <Dots points={FRAME_ART.frontScrews} size={0.48} tone="mid" />
    <Solid paths={DIAL_ART.boss} tone="mid" crease="faint" />
    <Solid paths={DIAL_ART.bossClamp} tone="mid" crease="none" />
    <Line d={DIAL_ART.bossBore} tone="lo" />
    <Solid paths={DIAL_ART.plungerRod} tone="mid" crease="none" />
  </g>
);

const COLLAR = (
  <g key="collar">
    <Solid paths={DIAL_ART.plungerCollar} tone="hi" crease="faint" />
  </g>
);

const DIAL = (
  <g key="dial">
    <Solid paths={DIAL_ART.stand} tone="lo" crease="faint" />
    <Dots points={DIAL_ART.standScrews} size={0.45} tone="mid" />
    <Solid paths={DIAL_ART.lug} tone="mid" crease="faint" />
    <Solid
      paths={DIAL_ART.puck}
      tone="mid"
      crease="faint"
      inner={
        <>
          <Line d={DIAL_ART.puckBand} tone="faint" />
          <Line d={DIAL_ART.puckKnurl} tone="faint" />
        </>
      }
    />
    <Line d={DIAL_ART.bezel} tone="lo" />
    <Line d={DIAL_ART.chapter} tone="faint" />
    <Line d={DIAL_ART.minor} tone="lo" />
    <Line d={DIAL_ART.major} tone="mid" />
    <Dots points={DIAL_ART.limits} size={0.52} tone="hi" />
    <FaceText transform={DIAL_ART.label} size={2.7} tone="lo" anchor="middle">
      %
    </FaceText>
    <Solid paths={DIAL_ART.crown} tone="mid" crease="faint" />
    <Solid paths={DIAL_ART.crownCap} tone="mid" crease="faint" />
  </g>
);

const DIAL_CAP = (
  <g key="dial-cap">
    <Line d={DIAL_ART.pivotRing} tone="mid" />
    <Dots points={DIAL_ART.pivotDot} size={0.5} tone="hi" />
  </g>
);

const LABEL =
  'A three-channel engineering allocation rig on a bolted bedplate. Three spring-loaded carriages slide along parallel calibrated guide rods for Web, Mobile, and Enterprise Systems, coupled through a right-hand manifold stem to a dial indicator reading the dominant channel percentage.';

export function AllocationArt() {
  return (
    <AllocationLive
      label={LABEL}
      base={BASE}
      frameBack={FRAME_BACK}
      rod0={CH_ROD_0}
      rod1={CH_ROD_1}
      rod2={CH_ROD_2}
      car0={CH_CAR_0}
      car1={CH_CAR_1}
      car2={CH_CAR_2}
      frameFront={FRAME_FRONT}
      collar={COLLAR}
      dial={DIAL}
      dialCap={DIAL_CAP}
    />
  );
}
