import * as React from 'react';
import { IsoThemeScope } from '@/components/iso/IsoThemeScope';
import { Plate } from '@/components/iso/react/draw';
import { HzChronometerArt } from './art';

export function HzChronometerFigure() {
  return (
    <IsoThemeScope>
      <Plate
        fig="Fig 02"
        title="HZ type-chase & WIB chronometer"
        hint="Click or Space · Toggle 3D HZ relief"
        readout="10:10:36 WIB · UTC+7 · HZ LOCKED"
        keys={[
          { mark: 'lit', label: 'Active escapement / raised 3D HZ relief' },
          { mark: 'raised', label: 'Extruded H & Z movable metal sorts' },
        ]}
      >
        <HzChronometerArt />
      </Plate>
    </IsoThemeScope>
  );
}
