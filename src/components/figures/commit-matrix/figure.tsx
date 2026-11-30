import * as React from 'react';
import { IsoThemeScope } from '@/components/iso/IsoThemeScope';
import { Plate } from '@/components/iso/react/draw';
import { CommitMatrixArt } from './art';

export function CommitMatrixFigure() {
  return (
    <IsoThemeScope>
      <Plate
        fig="Fig 02"
        title="Commit relief scanner"
        hint="Glide cursor · Switch year"
        readout="2026 · NOV W4 · 28 COMMITS · 1,420 TOTAL"
        keys={[
          { mark: 'lit', label: 'Scanned week cell (@husnizayyin live API)' },
          { mark: 'raised', label: '12 months × 4 weeks extruded commit depth' },
        ]}
      >
        <CommitMatrixArt />
      </Plate>
    </IsoThemeScope>
  );
}
