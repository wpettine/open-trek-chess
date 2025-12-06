import React, { useState } from 'react';
import RulesOverlay from './RulesOverlay';
import { LcarsPill } from './Lcars';
import './RulesButton.css';

export function RulesButton() {
  const [overlayOpen, setOverlayOpen] = useState(false);

  return (
    <>
      <div className="rules-button-container">
        <LcarsPill
          color="var(--lcars-orange)"
          onClick={() => setOverlayOpen(true)}
          aria-label="Open game rules"
        >
          RULES
        </LcarsPill>
      </div>

      <RulesOverlay open={overlayOpen} onClose={() => setOverlayOpen(false)} />
    </>
  );
}

