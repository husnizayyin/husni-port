import * as React from 'react';
import { IsoThemeScope } from '@/components/iso/IsoThemeScope';
import { Plate } from '@/components/iso/react/draw';
import { HzMacropadArt } from './art';
import './macropad.css';

export function HzMacropadFigure() {
  return (
    <IsoThemeScope>
      <Plate
        fig="Fig 03"
        title="HZ macro-pad & clock"
        hint="Press 3D H·Z / Mail / Top · Turn knob"
        readout="JKT 10:00:00 WIB · READY · JAKARTA BASE"
        keys={[
          { mark: 'lit', label: 'Active 3D monogram relief & timezone needle' },
          { mark: 'raised', label: 'Hot-swap macro keys (Copy Email · Zone · Top ↑)' },
        ]}
      >
        <HzMacropadArt />
      </Plate>
    </IsoThemeScope>
  );
}

export const HzMacroPadFigure = HzMacropadFigure;
