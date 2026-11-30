import * as React from 'react';
import { Dots, Line, Solid } from '@/components/iso/react/draw';
import { INITIAL_2026_BUCKETS } from './model';
import {
  GANTRY_BACK_LEG,
  GANTRY_SPAN_ART,
  INITIAL_PIN_SOLIDS,
  MATRIX_BASE_ART,
  PROBE_HEAD_ART,
  RAILS_BACK_ART,
  RAILS_FRONT_ART,
} from './geometry';
import { CommitMatrixLive } from './live';

const BASE = (
  <g key="cm-base">
    <path className="iso-halo" d={MATRIX_BASE_ART.halo} />
    {MATRIX_BASE_ART.feet.map((f, idx) => (
      <g key={idx}>
        <Solid paths={f.flange} tone="lo" crease="faint" />
        <Solid paths={f.pad} tone="mid" crease="faint" />
      </g>
    ))}
    <Solid paths={MATRIX_BASE_ART.slab} tone="mid" crease="faint" />
    <Line d={MATRIX_BASE_ART.groove} tone="lo" />
    <Line d={MATRIX_BASE_ART.screwRings} tone="lo" />
    <Dots points={MATRIX_BASE_ART.screws} size={0.5} tone="mid" />
    <Solid paths={MATRIX_BASE_ART.bed} tone="lo" crease="none" flat />
    <Line d={MATRIX_BASE_ART.wells} tone="faint" />
    <Solid paths={MATRIX_BASE_ART.labelSlab} tone="lo" crease="none" />
    <Line d={MATRIX_BASE_ART.labelInset} tone="faint" />
    <Line d={MATRIX_BASE_ART.labelRules} tone="lo" free />
    <Dots points={MATRIX_BASE_ART.labelScrews} size={0.44} tone="mid" />
    <Solid paths={RAILS_BACK_ART.rail} tone="mid" crease="faint" />
    {RAILS_BACK_ART.stops.map((s, idx) => (
      <Solid key={idx} paths={s} tone="mid" crease="faint" />
    ))}
    <Dots points={RAILS_BACK_ART.stopScrews} size={0.45} tone="mid" />
  </g>
);

const GANTRY_BACK = (
  <g key="cm-gantry-back">
    <Solid paths={GANTRY_BACK_LEG.shoe} tone="mid" crease="faint" />
    <Solid paths={GANTRY_BACK_LEG.post} tone="mid" crease="faint" />
  </g>
);

const PINS = (
  <g key="cm-pins">
    {INITIAL_PIN_SOLIDS.map((paths, idx) => {
      const bucket = INITIAL_2026_BUCKETS[idx]!;
      const isInitialLit = bucket.col === 10 && bucket.row === 3;
      const tone = bucket.commits >= 28 ? 'hi' : bucket.commits >= 12 ? 'mid' : 'lo';
      return (
        <g key={idx} data-pin={idx}>
          <Solid paths={paths} tone={tone} crease="faint" lit={isInitialLit} />
        </g>
      );
    })}
  </g>
);

const RAILS_FRONT = (
  <g key="cm-rails-front">
    <Solid paths={RAILS_FRONT_ART.rail} tone="mid" crease="faint" />
    {RAILS_FRONT_ART.stops.map((s, idx) => (
      <Solid key={idx} paths={s} tone="mid" crease="faint" />
    ))}
    <Dots points={RAILS_FRONT_ART.stopScrews} size={0.45} tone="mid" />
    <Solid paths={RAILS_FRONT_ART.strip} tone="lo" crease="none" />
    <Line d={RAILS_FRONT_ART.ticksMinor} tone="lo" />
    <Line d={RAILS_FRONT_ART.ticksMajor} tone="mid" />
  </g>
);

const GANTRY_SPAN = (
  <g key="cm-gantry-span">
    <Solid paths={GANTRY_SPAN_ART.beam} tone="mid" crease="faint" />
    <Line d={GANTRY_SPAN_ART.beamGroove} tone="faint" />
    <Dots points={GANTRY_SPAN_ART.beamScrews} size={0.46} tone="mid" />
    <Solid paths={GANTRY_SPAN_ART.frontShoe} tone="mid" crease="faint" />
    <Solid paths={GANTRY_SPAN_ART.frontPost} tone="mid" crease="faint" />
    <Solid
      paths={GANTRY_SPAN_ART.stepper}
      tone="mid"
      crease="faint"
      inner={<Line d={GANTRY_SPAN_ART.stepperArc} tone="faint" />}
    />
  </g>
);

const PROBE_HEAD = (
  <g key="cm-probe-head">
    <Solid paths={PROBE_HEAD_ART.lensBarrel} tone="mid" crease="none" />
    <Solid paths={PROBE_HEAD_ART.carriage} tone="hi" crease="faint" />
    <Solid paths={PROBE_HEAD_ART.turret} tone="mid" crease="faint" />
    <Line d={PROBE_HEAD_ART.turretRing} tone="lo" />
    <Dots points={PROBE_HEAD_ART.sightDot} size={0.58} tone="hi" />
  </g>
);

const ARIA_LABEL =
  'An isometric 48-column GitHub contribution relief matrix on a bolted bedplate with 12 month columns by 4 week rows. Each square plunger rises in height proportional to real commit counts from @husnizayyin, scanned by a sliding overhead gantry bridge and optical carriage.';

export function CommitMatrixArt() {
  return (
    <CommitMatrixLive
      label={ARIA_LABEL}
      base={BASE}
      gantryBack={GANTRY_BACK}
      pins={PINS}
      railsFront={RAILS_FRONT}
      gantrySpan={GANTRY_SPAN}
      probeHead={PROBE_HEAD}
    />
  );
}
