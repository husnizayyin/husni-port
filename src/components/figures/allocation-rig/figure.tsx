import * as React from 'react';
import { IsoThemeScope } from '@/components/iso/IsoThemeScope';
import { Plate } from '@/components/iso/react/draw';
import { AllocationArt } from './art';
import { readoutTextOf } from './model';

export function AllocationFigure() {
  return (
    <IsoThemeScope>
      <Plate
        fig="Fig 01"
        title="Tri-rail delivery rig"
        hint="Drag any rail · Keys 1–4"
        readout={readoutTextOf([36, 34, 30])}
        keys={[
          { mark: 'lit', label: 'Dominant delivery channel' },
          { mark: 'raised', label: 'Spring-coupled ways (Web · Mobile · Systems)' },
          { mark: 'edge', label: '10% calibrated ruler divisions' },
        ]}
      >
        <AllocationArt />
      </Plate>
    </IsoThemeScope>
  );
}
