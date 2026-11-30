import * as React from 'react';
import { Dots, Line, Solid } from '@/components/iso/react/draw';
import {
  AVIATOR_CORD_ART,
  CHASSIS_ART,
  MACRO_KEYS,
  PAD_BASE_ART,
  encoderPointerOf,
} from './geometry';
import { oledTopTransform } from './view';
import { HzMacropadLive } from './live';

const BASE = (
  <g key="mp-base">
    <path className="iso-halo" d={PAD_BASE_ART.halo} />
    {PAD_BASE_ART.feet.map((f, idx) => (
      <g key={idx}>
        <Solid paths={f.flange} tone="lo" crease="faint" />
        <Solid paths={f.pad} tone="mid" crease="faint" />
      </g>
    ))}
    <Solid paths={PAD_BASE_ART.slab} tone="mid" crease="faint" />
    <Line d={PAD_BASE_ART.groove} tone="lo" />
    <Line d={PAD_BASE_ART.screwRings} tone="lo" />
    <Dots points={PAD_BASE_ART.screws} size={0.5} tone="mid" />
    <Solid paths={PAD_BASE_ART.badgeSlab} tone="lo" crease="none" />
    <Line d={PAD_BASE_ART.badgeInset} tone="faint" />
    <Line d={PAD_BASE_ART.badgeRules} tone="lo" free />
    <Dots points={PAD_BASE_ART.badgeScrews} size={0.44} tone="mid" />
  </g>
);

const AVIATOR_CORD = (
  <g key="mp-cord">
    <Line d={AVIATOR_CORD_ART.leadLeft} tone="mid" />
    <Solid paths={AVIATOR_CORD_ART.grommet} tone="mid" crease="faint" />
    <Dots points={AVIATOR_CORD_ART.grommetScrews} size={0.44} tone="mid" />
    <Line d={AVIATOR_CORD_ART.coilBack} tone="lo" />
    <Line d={AVIATOR_CORD_ART.coilFront} tone="mid" />
    <Line d={AVIATOR_CORD_ART.leadMid} tone="mid" />
    <Solid paths={AVIATOR_CORD_ART.aviatorLeft} tone="mid" crease="faint" />
    <Solid paths={AVIATOR_CORD_ART.aviatorNut} tone="hi" crease="faint" />
    <Line d={AVIATOR_CORD_ART.leadToCase} tone="mid" />
    <Solid paths={AVIATOR_CORD_ART.aviatorRight} tone="mid" crease="faint" />
    <Dots points={AVIATOR_CORD_ART.aviatorScrews} size={0.42} tone="mid" />
    <Solid paths={AVIATOR_CORD_ART.usbHousing} tone="mid" crease="faint" />
  </g>
);

const CHASSIS = (
  <g key="mp-chassis">
    <path className="iso-halo" d={CHASSIS_ART.halo} />
    <Solid paths={CHASSIS_ART.plinth} tone="lo" crease="faint" />
    <Solid
      paths={CHASSIS_ART.body}
      tone="mid"
      crease="faint"
      inner={<Line d={CHASSIS_ART.bodySeam} tone="faint" />}
    />
    <Line d={CHASSIS_ART.deckScrewRings} tone="lo" />
    <Dots points={CHASSIS_ART.deckScrews} size={0.46} tone="mid" />
    <Line d={CHASSIS_ART.keywell} tone="lo" />

    {/* Recessed OLED Telemetry Window */}
    <Line d={CHASSIS_ART.oledBezel} tone="lo" />
    <path className="mp-oled-bg" d={CHASSIS_ART.oledScreenFill} />
    <Line d={CHASSIS_ART.oledInnerRim} tone="faint" />
    <g transform={oledTopTransform}>
      <text className="mp-oled-zone" data-oled="zone" x={0} y={0} fontSize={3.6}>
        JKT · UTC+7 · ONLINE
      </text>
      <text className="mp-oled-clock" data-oled="clock" x={0} y={7.4} fontSize={5.5}>
        10:00:00 WIB
      </text>
      <text className="mp-oled-status" data-oled="status" x={0} y={13.4} fontSize={3.5}>
        READY · CLICK KEYS
      </text>
    </g>

    {/* Rotary Timezone Encoder */}
    <Line d={CHASSIS_ART.dialOuterRing} tone="faint" />
    <Line d={CHASSIS_ART.dialTicksMinor} tone="lo" />
    <Line d={CHASSIS_ART.dialTicksMajor} tone="mid" />
    <Solid paths={CHASSIS_ART.knobSkirt} tone="lo" crease="faint" />
    <g className="mp-knob" data-knob="true">
      <Solid
        paths={CHASSIS_ART.knobBody}
        tone="hi"
        crease="faint"
        inner={
          <>
            <Line d={CHASSIS_ART.knobBand} tone="faint" />
            <Line d={CHASSIS_ART.knobTopBand} tone="faint" />
            <Line d={CHASSIS_ART.knobKnurl} tone="lo" />
          </>
        }
      />
      <Line d={CHASSIS_ART.knobTopRing} tone="lo" />
      <path
        className="iso-line"
        data-tone="lit"
        data-part="knob-pointer"
        d={encoderPointerOf(-45)}
      />
      <Dots points={CHASSIS_ART.knobCenterDot} size={0.52} tone="hi" />
    </g>
  </g>
);

const KEYS = (
  <g key="mp-keys">
    {MACRO_KEYS.map((k, idx) => (
      <g key={k.id}>
        <Solid paths={k.switchStem} tone="lo" crease="none" />
        <g className="mp-key" data-mkey={k.id} data-mindex={idx}>
          <Solid
            paths={k.cap}
            tone={k.relief3d ? 'hi' : 'mid'}
            crease="faint"
            className="mp-key-cap"
          />
          <Line d={k.dish} tone="faint" />
          {k.glyph ? <Line d={k.glyph} tone="hi" /> : null}
          {k.relief3d ? (
            <g data-relief={k.id} data-lit={k.id === 'h' ? '' : undefined}>
              {k.relief3d.parts.map((partPaths, pIdx) => (
                <Solid
                  key={pIdx}
                  paths={partPaths}
                  tone="hi"
                  crease="faint"
                  lit={k.id === 'h'}
                />
              ))}
              <path
                className="mp-relief-top"
                data-lit={k.id === 'h' ? '' : undefined}
                d={k.relief3d.unifiedTop}
              />
            </g>
          ) : null}
        </g>
      </g>
    ))}
  </g>
);

const ARIA_LABEL =
  'An isometric CNC-milled 6-key mechanical macro-pad on a bolted studio plate with a coiled GX16 aviator USB-C cord, a recessed live OLED world-time screen, a 44-rib knurled rotary timezone encoder knob, and sculpted H and Z 3D extruded monogram keycaps alongside timezone, email-copy, GitHub, and scroll-to-top macro keys.';

export function HzMacropadArt() {
  return (
    <HzMacropadLive
      label={ARIA_LABEL}
      base={BASE}
      cord={AVIATOR_CORD}
      chassis={CHASSIS}
      keys={KEYS}
    />
  );
}
