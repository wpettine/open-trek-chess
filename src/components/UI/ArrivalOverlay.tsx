import React from 'react';
import { LcarsBand, LcarsPanel, LcarsPill, LcarsRail } from './Lcars';
import './ArrivalOverlay.css';

export type ArrivalChoice = 'identity' | 'rot180';

export interface ArrivalOption {
  choice: ArrivalChoice;
  file: number;
  rank: number;
}

export function ArrivalOverlay({
  options,
  onConfirm,
  onCancel,
}: {
  options: ArrivalOption[];
  onConfirm: (choice: ArrivalChoice) => void;
  onCancel: () => void;
}) {
  return (
    <div className="arrival-overlay">
      <LcarsPanel className="arrival-panel">
        <div className="arrival-inner">
          <LcarsBand
            label="ARRIVAL ORIENTATION"
            color="var(--lcars-orange)"
            className="arrival-band"
          />
          <LcarsRail className="arrival-options">
            {options.map((opt) => (
              <LcarsPill
                key={opt.choice}
                onClick={() => onConfirm(opt.choice)}
                color="var(--lcars-cyan)"
                aria-label={opt.choice === 'identity' ? 'Identity orientation' : 'Rotate 180 degrees'}
              >
                {opt.choice === 'identity' ? 'IDENTITY' : 'ROTATE 180°'}
              </LcarsPill>
            ))}
            <LcarsPill onClick={onCancel} color="var(--lcars-rose)">
              CANCEL
            </LcarsPill>
          </LcarsRail>
        </div>
      </LcarsPanel>
    </div>
  );
}

export default ArrivalOverlay;
