import * as React from 'react';
import { IsoThemeScope } from '@/components/iso/IsoThemeScope';
import { Plate } from '@/components/iso/react/draw';
import { WorkstationBenchArt } from './art';
import './workstation.css';

export function WorkstationBenchFigure() {
  return (
    <IsoThemeScope>
      <Plate
        fig="Fig 01"
        title="Full-stack developer bench"
        hint="Click stack card, device, or type keys"
        readout="ALL · $ pnpm turbo build --all"
        keys={[
          { mark: 'lit', label: 'Active target node (Workstation · Mobile · Linux/DB)' },
          { mark: 'raised', label: '49-key mechanical deck & bus connectors' },
        ]}
      >
        <WorkstationBenchArt />
      </Plate>
    </IsoThemeScope>
  );
}
