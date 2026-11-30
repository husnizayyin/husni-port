import * as React from 'react';
import { Dots, FaceText, Line, Solid } from '@/components/iso/react/draw';
import { BASE_ART, CHASE_ART, CHRONO_ART, TYPE_BLOCKS_ART } from './geometry';
import { HzChronometerLive } from './live';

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
    <Dots points={BASE_ART.screws} size={0.48} tone="mid" />
    <Solid paths={BASE_ART.plate} tone="lo" crease="none" />
    <Line d={BASE_ART.plateInset} tone="faint" />
    <Line d={BASE_ART.plateRules} tone="lo" free />
    <Dots points={BASE_ART.plateScrews} size={0.42} tone="mid" />
  </g>
);

const CHASE_BACK = (
  <g key="chase-back">
    <Solid paths={CHASE_ART.backBar} tone="mid" crease="faint" />
    <Dots points={CHASE_ART.backScrews} size={0.46} tone="mid" />
    <Solid paths={CHASE_ART.floor} tone="lo" crease="none" flat />
    <Line d={CHASE_ART.grid} tone="faint" />
    <Solid paths={CHASE_ART.leftBar} tone="mid" crease="faint" />
    <Dots points={CHASE_ART.leftScrews} size={0.46} tone="mid" />
    <Line d={CHASE_ART.springSeats} tone="lo" />
  </g>
);

const QUOIN_JAW = (
  <g key="quoin-jaw">
    <Solid paths={CHASE_ART.jaw} tone="mid" crease="faint" />
    <Dots points={CHASE_ART.jawScrews} size={0.42} tone="mid" />
  </g>
);

const QUOIN_CAM = (
  <g key="quoin-cam">
    <Solid
      paths={CHASE_ART.cam}
      tone="mid"
      crease="faint"
      inner={<Line d={CHASE_ART.camKnurl} tone="lo" />}
    />
    <Line d={CHASE_ART.camSocket} tone="lo" />
  </g>
);

const TYPE_BLOCKS = (
  <g key="type-blocks">
    {/* 3D Movable Metal Type Sort: 'H' */}
    <path className="iso-halo" d={TYPE_BLOCKS_ART.hHalo} />
    <Solid
      paths={TYPE_BLOCKS_ART.hShank}
      tone="mid"
      crease="faint"
      inner={<Line d={TYPE_BLOCKS_ART.hNick} tone="faint" />}
    />
    <Line d={TYPE_BLOCKS_ART.hShoulder} tone="faint" />
    <Solid paths={TYPE_BLOCKS_ART.hLeftStem} tone="hi" crease="faint" className="hz-glyph" />
    <Solid paths={TYPE_BLOCKS_ART.hCrossbar} tone="hi" crease="faint" className="hz-glyph" />
    <Solid paths={TYPE_BLOCKS_ART.hRightStem} tone="hi" crease="faint" className="hz-glyph" />

    {/* 3D Movable Metal Type Sort: 'Z' */}
    <path className="iso-halo" d={TYPE_BLOCKS_ART.zHalo} />
    <Solid
      paths={TYPE_BLOCKS_ART.zShank}
      tone="mid"
      crease="faint"
      inner={<Line d={TYPE_BLOCKS_ART.zNick} tone="faint" />}
    />
    <Line d={TYPE_BLOCKS_ART.zShoulder} tone="faint" />
    <Solid paths={TYPE_BLOCKS_ART.zTopBar} tone="hi" crease="faint" className="hz-glyph" />
    <Solid paths={TYPE_BLOCKS_ART.zDiag} tone="hi" crease="faint" className="hz-glyph" />
    <Solid paths={TYPE_BLOCKS_ART.zBotBar} tone="hi" crease="faint" className="hz-glyph" />
  </g>
);

const CHASE_FRONT = (
  <g key="chase-front">
    <Solid paths={CHASE_ART.rightBar} tone="mid" crease="faint" />
    <Dots points={CHASE_ART.rightScrews} size={0.46} tone="mid" />
    <Solid paths={CHASE_ART.frontBar} tone="mid" crease="faint" />
    <Dots points={CHASE_ART.frontScrews} size={0.46} tone="mid" />
  </g>
);

const CHRONO_BODY = (
  <g key="chrono-body">
    <Solid paths={CHRONO_ART.bridge} tone="lo" crease="faint" />
    <Dots points={CHRONO_ART.bridgeScrews} size={0.42} tone="mid" />
    <Solid paths={CHRONO_ART.stand} tone="lo" crease="faint" />
    <Dots points={CHRONO_ART.standScrews} size={0.46} tone="mid" />
    <Solid paths={CHRONO_ART.pusherNeck} tone="mid" crease="faint" />
    <Solid paths={CHRONO_ART.pusherCap} tone="mid" crease="faint" />
    <Solid
      paths={CHRONO_ART.drum}
      tone="mid"
      crease="faint"
      inner={
        <>
          <Line d={CHRONO_ART.drumBand} tone="faint" />
          <Line d={CHRONO_ART.drumKnurl} tone="faint" />
        </>
      }
    />
    <Line d={CHRONO_ART.bezelOuter} tone="lo" />
    <Line d={CHRONO_ART.chapterOuter} tone="faint" />
    <Line d={CHRONO_ART.chapterInner} tone="faint" />
    <Line d={CHRONO_ART.ticksMinor} tone="lo" />
    <Line d={CHRONO_ART.ticksMajor} tone="mid" />
    <Dots points={CHRONO_ART.hourDots} size={0.46} tone="hi" />
    <FaceText transform={CHRONO_ART.wibLabel} size={3.1} tone="lo" anchor="middle">
      WIB
    </FaceText>
    <Solid paths={CHRONO_ART.crownNeck} tone="mid" crease="faint" />
    <Solid paths={CHRONO_ART.crownHead} tone="mid" crease="faint" />
  </g>
);

const CHRONO_CAP = (
  <g key="chrono-cap">
    <Line d={CHRONO_ART.pivotRing} tone="mid" />
    <Dots points={CHRONO_ART.pivotDot} size={0.5} tone="hi" />
  </g>
);

const LABEL =
  'A benchtop letterpress chase and Jakarta WIB chronometer. On the left, deeply extruded 3D metal type sorts H and Z sit in a spring-quoin composing bed and rise on click; on the right, a 60-division escapement turret tracks live Jakarta UTC+7 hours, minutes, and seconds.';

export function HzChronometerArt() {
  return (
    <HzChronometerLive
      label={LABEL}
      base={BASE}
      chaseBack={CHASE_BACK}
      quoinJaw={QUOIN_JAW}
      quoinCam={QUOIN_CAM}
      typeBlocks={TYPE_BLOCKS}
      chaseFront={CHASE_FRONT}
      chronoBody={CHRONO_BODY}
      chronoCap={CHRONO_CAP}
    />
  );
}
