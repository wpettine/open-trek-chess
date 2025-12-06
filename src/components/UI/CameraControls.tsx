import React from 'react';
import { useCameraStore } from '../../store/cameraStore';
import { LcarsBand, LcarsRail, LcarsPill } from './Lcars';
import './CameraControls.css';

export function CameraControls() {
  const { currentView, setView } = useCameraStore();

  return (
    <div className="camera-controls">
      <LcarsBand
        label="CAMERA VIEW"
        color="var(--lcars-orange)"
        rightCap={false}
      />
      <LcarsRail>
        <LcarsPill
          onClick={() => setView('top')}
          color={currentView === 'top' ? 'var(--lcars-cyan)' : 'var(--lcars-violet)'}
        >
          TOP
        </LcarsPill>
        <LcarsPill
          onClick={() => setView('side')}
          color={currentView === 'side' ? 'var(--lcars-cyan)' : 'var(--lcars-violet)'}
        >
          SIDE
        </LcarsPill>
        <LcarsPill
          onClick={() => setView('front')}
          color={currentView === 'front' ? 'var(--lcars-cyan)' : 'var(--lcars-violet)'}
        >
          FRONT
        </LcarsPill>
      </LcarsRail>
    </div>
  );
}
