import * as React from 'react';
import { Dots, Line, Solid, Wire } from '@/components/iso/react/draw';
import {
  BENCH_ART,
  CABLES_ART,
  KEYBOARD_ART,
  KEY_CODES,
  MOBILE_ART,
  MONITOR_ART,
  SERVER_ART,
  faceFlat,
  type RecessData,
} from './geometry';
import { frontPlane } from './view';
import { WorkstationLive } from './live';

function RecessGroup({
  clipId,
  recess,
  backClass,
  backExtra,
  inside,
}: {
  clipId: string;
  recess: RecessData;
  backClass: string;
  backExtra?: React.ReactNode;
  inside?: React.ReactNode;
}) {
  return (
    <>
      <clipPath id={clipId}>
        <path transform={frontPlane(recess.y)} d={recess.shape} />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        {recess.tops ? <path className="iso-top" d={recess.tops} /> : null}
        {recess.shades.map((d, shade) =>
          d ? <path key={shade} className="iso-shade" data-shade={shade} d={d} /> : null
        )}
        <g transform={frontPlane(recess.backY)}>
          <path className={backClass} d={recess.shape} />
          {backExtra}
          <path className="iso-line" data-tone="faint" d={recess.shape} />
        </g>
        {inside}
      </g>
      <g transform={frontPlane(recess.y)}>
        <path className="iso-line" data-tone="lo" d={recess.shape} />
      </g>
    </>
  );
}

const BENCH = (
  <g key="wb-bench">
    <path className="iso-halo" d={BENCH_ART.halo} />
    {BENCH_ART.feet.map((foot, idx) => (
      <g key={idx}>
        <Solid paths={foot.flange} tone="lo" crease="faint" />
        <Solid paths={foot.pad} tone="mid" crease="faint" />
      </g>
    ))}
    <Solid paths={BENCH_ART.slab} tone="mid" crease="faint" />
    <Line d={BENCH_ART.groove} tone="lo" />
    <Line d={BENCH_ART.screwRings} tone="lo" />
    <Dots points={BENCH_ART.screws} size={0.5} tone="mid" />
    <Solid paths={BENCH_ART.labelSlab} tone="lo" crease="none" />
    <Line d={BENCH_ART.labelInset} tone="faint" />
    <Line d={BENCH_ART.labelRules} tone="lo" free />
    <Dots points={BENCH_ART.labelScrews} size={0.44} tone="mid" />
  </g>
);

const SERVER_NODE = (
  <g key="wb-server" data-unit="server">
    <path className="iso-halo" d={SERVER_ART.halo} />
    <Solid paths={SERVER_ART.plinth} tone="lo" crease="faint" />
    <Solid
      paths={SERVER_ART.body}
      tone="mid"
      crease="faint"
      className="wb-server-body"
      inner={<Line d={SERVER_ART.bodySeam} tone="faint" />}
    />
    <Line d={SERVER_ART.topVents} tone="faint" />
    <Line d={SERVER_ART.topHandle} tone="lo" />
    <Line d={SERVER_ART.sideVents} tone="faint" />
    <g transform={frontPlane(SERVER_ART.frontY)}>
      <path className="iso-line" data-tone="faint" d={SERVER_ART.frontFrame} />
    </g>
    {SERVER_ART.bays.map((bay, idx) => (
      <RecessGroup
        key={idx}
        clipId={`wb-bay-${idx}`}
        recess={bay}
        backClass="wb-bezel"
      />
    ))}
    <g transform={frontPlane(SERVER_ART.frontY - 1.8)}>
      <path className="iso-line" data-tone="lo" d={SERVER_ART.bayHandles} />
    </g>
    <Dots points={SERVER_ART.bayLeds} size={0.62} tone="hi" pulse />
    <Solid paths={SERVER_ART.powerSwitchMount} tone="mid" crease="faint" />
    <Solid paths={SERVER_ART.powerSwitchToggle} tone="hi" crease="faint" />
    <Solid paths={SERVER_ART.ioPortShell} tone="mid" crease="faint" />
    <Solid paths={SERVER_ART.ioPortBoot} tone="mid" crease="faint" />
    <Dots points={SERVER_ART.ioPortScrews} size={0.4} tone="mid" />
  </g>
);

const BUS_SERVER = (
  <g key="wb-bus-server" data-bus="server">
    <Wire
      from={CABLES_ART.serverBusFrom}
      via={CABLES_ART.serverBusVia}
      to={CABLES_ART.serverBusTo}
      tone="mid"
      size={1.1}
    />
  </g>
);

const MONITOR_NODE = (
  <g key="wb-monitor" data-unit="web">
    <path className="iso-halo" d={MONITOR_ART.standHalo} />
    <Line d={CABLES_ART.cordLeadIn} tone="mid" />
    <Solid paths={MONITOR_ART.standBase} tone="lo" crease="faint" />
    <Line d={MONITOR_ART.standGroove} tone="faint" />
    <Dots points={MONITOR_ART.standScrews} size={0.45} tone="mid" />
    <Solid paths={MONITOR_ART.hubLeftPort} tone="mid" crease="faint" />
    <Solid paths={MONITOR_ART.hubRightPort} tone="mid" crease="faint" />
    <Solid paths={MONITOR_ART.hubFrontPort} tone="mid" crease="faint" />
    <Solid paths={MONITOR_ART.neckCollar} tone="lo" crease="faint" />
    <Solid paths={MONITOR_ART.neckPost} tone="mid" crease="none" />
    <Solid paths={MONITOR_ART.neckHead} tone="mid" crease="faint" />
    <path className="iso-halo" d={MONITOR_ART.caseHalo} />
    <Solid
      paths={MONITOR_ART.housing}
      tone="hi"
      crease="faint"
      className="wb-monitor-body"
      lit
      inner={<Line d={MONITOR_ART.housingSeam} tone="faint" />}
    />
    <Line d={MONITOR_ART.topVents} tone="faint" />
    <Line d={MONITOR_ART.sideSlots} tone="faint" />
    <RecessGroup
      clipId="wb-mon-bezel"
      recess={MONITOR_ART.bezel}
      backClass="wb-bezel"
      inside={
        <RecessGroup
          clipId="wb-mon-glass"
          recess={MONITOR_ART.glass}
          backClass="wb-glass"
          backExtra={
            <g data-part="screen-ui">
              <path
                className="wb-glow"
                d={faceFlat(-38, 45, 52, 92, 10, 6)}
              />
              <rect
                className="wb-header-bar"
                x={-46}
                y={-98}
                width={106}
                height={9.5}
              />
              <circle cx={-40.5} cy={-93.2} r={1.2} fill="#ff5c1a" />
              <circle cx={-36.5} cy={-93.2} r={1.2} fill="#52525b" />
              <circle cx={-32.5} cy={-93.2} r={1.2} fill="#52525b" />
              <text
                className="wb-term-badge"
                data-part="badge"
                x={-27}
                y={-91.4}
                fontSize={4.2}
              >
                FULL-STACK · ALL NODES
              </text>
              <text
                className="wb-term-sub"
                data-part="subline"
                x={-41}
                y={-77.5}
                fontSize={4.1}
              >
                husni@sg-prod ~/workspace
              </text>
              <text
                className="wb-term-cmd"
                data-part="cmdline"
                x={-41}
                y={-66}
                fontSize={5.1}
              >
                $ pnpm turbo build --all
              </text>
              <rect
                className="wb-cursor"
                data-part="cursor"
                x={32}
                y={-70.2}
                width={2.8}
                height={5.2}
              />
              <rect
                x={-41}
                y={-54}
                width={94}
                height={1.6}
                rx={0.8}
                fill="#27272a"
              />
              <rect
                data-part="progress"
                x={-41}
                y={-54}
                width={68}
                height={1.6}
                rx={0.8}
                fill="#3fa98a"
              />
              <text
                className="wb-term-sub"
                data-part="portline"
                x={-41}
                y={-44.5}
                fontSize={3.9}
              >
                status: 3 nodes online · 29 tools
              </text>
            </g>
          }
        />
      }
    />
    <Dots points={MONITOR_ART.powerLed} size={0.68} tone="hi" />
    <Dots points={MONITOR_ART.webcamDot} size={0.45} tone="mid" />
  </g>
);

const BUS_MOBILE = (
  <g key="wb-bus-mobile" data-bus="mobile">
    <Wire
      from={CABLES_ART.mobileBusFrom}
      via={CABLES_ART.mobileBusVia}
      to={CABLES_ART.mobileBusTo}
      tone="mid"
      size={1.1}
    />
  </g>
);

const CORD_COIL = (
  <g key="wb-cord-coil">
    <Line d={CABLES_ART.coilBack} tone="lo" />
    <Line d={CABLES_ART.coilFront} tone="mid" />
    <Line d={CABLES_ART.cordLeadOut} tone="mid" />
  </g>
);

const MOBILE_NODE = (
  <g key="wb-mobile" data-unit="mobile">
    <path className="iso-halo" d={MOBILE_ART.dockHalo} />
    <Solid paths={MOBILE_ART.dockBase} tone="lo" crease="faint" />
    <Line d={MOBILE_ART.dockInset} tone="faint" />
    <Dots points={MOBILE_ART.dockScrews} size={0.44} tone="mid" />
    <Solid paths={MOBILE_ART.dockUsbPort} tone="mid" crease="faint" />
    <Solid paths={MOBILE_ART.backrest} tone="mid" crease="faint" />
    <Solid
      paths={MOBILE_ART.phoneBody}
      tone="mid"
      crease="faint"
      className="wb-phone-body"
    />
    {MOBILE_ART.phoneBtns.map((btn, idx) => (
      <Solid key={idx} paths={btn} tone="mid" crease="none" />
    ))}
    <RecessGroup
      clipId="wb-phone-glass"
      recess={MOBILE_ART.phoneGlass}
      backClass="wb-glass wb-phone-glass"
      backExtra={
        <g data-part="phone-ui">
          <path className="iso-line" data-tone="lo" d={MOBILE_ART.speakerPill} />
          <rect
            className="wb-phone-ui-accent"
            x={104.5}
            y={-56}
            width={25}
            height={7.5}
            rx={1.5}
          />
          <rect
            className="wb-phone-ui-card"
            x={104.5}
            y={-45.5}
            width={25}
            height={11}
            rx={1.5}
          />
          <rect
            className="wb-phone-ui-card"
            x={104.5}
            y={-32}
            width={11.5}
            height={11}
            rx={1.5}
          />
          <rect
            className="wb-phone-ui-card"
            x={118}
            y={-32}
            width={11.5}
            height={11}
            rx={1.5}
          />
          <rect
            className="wb-header-bar"
            x={108}
            y={-14.5}
            width={18}
            height={1.6}
            rx={0.8}
          />
        </g>
      }
    />
    <Solid paths={MOBILE_ART.cradleFrontLip} tone="mid" crease="faint" />
    <Dots points={MOBILE_ART.dockLed} size={0.55} tone="hi" />
  </g>
);

const KEYBOARD_NODE = (
  <g key="wb-keyboard">
    <path className="iso-halo" d={KEYBOARD_ART.halo} />
    {KEYBOARD_ART.feet.map((foot, idx) => (
      <Solid key={idx} paths={foot} tone="lo" crease="none" />
    ))}
    <Solid paths={KEYBOARD_ART.usbPort} tone="mid" crease="faint" />
    <Solid paths={KEYBOARD_ART.chassis} tone="mid" crease="faint" />
    <Line d={KEYBOARD_ART.well} tone="lo" />
    <Dots points={KEYBOARD_ART.screws} size={0.44} tone="mid" />
    {KEYBOARD_ART.keys.map((key) => (
      <g key={key.index} className="wb-key" data-key={key.index}>
        <Solid paths={key.slab} tone={key.accent ? 'hi' : 'mid'} crease="faint" />
        <Line d={key.dish} tone="faint" />
      </g>
    ))}
  </g>
);

const ARIA_LABEL =
  'An isometric software engineering bench uniting three connected nodes on a bolted studio plate: a Linux and PostgreSQL server tower on the left with three NVMe drive bays, a widescreen developer workstation in the center with a 60% mechanical keyboard on a coiled cord, and a docked smartphone test handset on the right.';

export function WorkstationBenchArt() {
  return (
    <WorkstationLive
      label={ARIA_LABEL}
      keyCodes={KEY_CODES}
      bench={BENCH}
      server={SERVER_NODE}
      busServer={BUS_SERVER}
      monitor={MONITOR_NODE}
      busMobile={BUS_MOBILE}
      cordCoil={CORD_COIL}
      mobile={MOBILE_NODE}
      keyboard={KEYBOARD_NODE}
    />
  );
}
