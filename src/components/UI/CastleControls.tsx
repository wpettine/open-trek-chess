import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { getCastlingOptions, type CastleType } from '../../engine/validation/castleValidator';
import { debugLog } from '../../utils/debugFlags';
import { LcarsBand, LcarsPanel, LcarsReadout } from './Lcars';
import './CastleControls.css';

/**
 * UI component for castling controls
 * Shows available castling options for the current player
 * Only appears when castling is legal
 */
export function CastleControls() {
  const currentTurn = useGameStore(state => state.currentTurn);
  const pieces = useGameStore(state => state.pieces);
  const world = useGameStore(state => state.world);
  const trackStates = useGameStore(state => state.trackStates);
  const attackBoardActivatedThisTurn = useGameStore(state => state.attackBoardActivatedThisTurn);
  const attackBoardStates = useGameStore(state => state.attackBoardStates);
  const executeCastle = useGameStore(state => state.executeCastle);

  const [hoveredCastle, setHoveredCastle] = useState<CastleType | null>(null);

  // Get available castling options
  const options = getCastlingOptions(
    currentTurn,
    pieces,
    world,
    trackStates,
    currentTurn,
    attackBoardActivatedThisTurn,
    attackBoardStates
  );

  // Debug logging
  debugLog('castleControls', '[CastleControls] Options:', options);
  debugLog('castleControls', '[CastleControls] Current turn:', currentTurn);
  debugLog('castleControls', '[CastleControls] Track states:', trackStates);
  debugLog('castleControls', '[CastleControls] Attack board states:', attackBoardStates);
  const kingsAndRooks = pieces.filter(p => p.type === 'king' || p.type === 'rook');
  debugLog('castleControls', '[CastleControls] Kings and Rooks:', kingsAndRooks.map(p => ({
    type: p.type,
    color: p.color,
    level: p.level,
    file: p.file,
    rank: p.rank,
    hasMoved: p.hasMoved
  })));

  // Don't render if no castling options available
  if (options.length === 0) {
    debugLog('castleControls', '[CastleControls] No castling options available, not rendering');
    return null;
  }

  const handleCastle = (castleType: CastleType) => {
    executeCastle(castleType);
    setHoveredCastle(null);
  };

  const getCastleLabel = (castleType: CastleType): string => {
    switch (castleType) {
      case 'kingside-ql':
        return 'Castle Kingside (QL)';
      case 'kingside-kl':
        return 'Castle Kingside (KL)';
      case 'queenside':
        return 'Castle Queenside';
    }
  };

  const getCastleNotation = (castleType: CastleType): string => {
    return castleType === 'queenside' ? 'O-O-O' : 'O-O';
  };

  const getCastleDescription = (castleType: CastleType): string => {
    switch (castleType) {
      case 'kingside-ql':
        return 'King and rook swap positions on Queen\'s Line board';
      case 'kingside-kl':
        return 'King and rook swap positions on King\'s Line board';
      case 'queenside':
        return 'King and rook swap between QL and KL boards';
    }
  };

  return (
    <div className="castle-controls">
      <LcarsPanel className="castle-panel">
        <LcarsBand
          label="CASTLING AVAILABLE"
          color="var(--lcars-peach)"
          className="castle-band"
        />
        <div className="castle-subtitle">
          {currentTurn === 'white' ? 'White' : 'Black'} to move
        </div>

        <div className="castle-options">
          {options.includes('kingside-ql') && (
            <LcarsReadout
              className={hoveredCastle === 'kingside-ql' ? 'castle-option hovered' : 'castle-option'}
              onMouseEnter={() => setHoveredCastle('kingside-ql')}
              onMouseLeave={() => setHoveredCastle(null)}
              onClick={() => handleCastle('kingside-ql')}
              role="button"
              title={getCastleDescription('kingside-ql')}
            >
              <span className="castle-label">{getCastleLabel('kingside-ql')}</span>
              <span className="castle-notation">{getCastleNotation('kingside-ql')}</span>
            </LcarsReadout>
          )}

          {options.includes('kingside-kl') && (
            <LcarsReadout
              className={hoveredCastle === 'kingside-kl' ? 'castle-option hovered' : 'castle-option'}
              onMouseEnter={() => setHoveredCastle('kingside-kl')}
              onMouseLeave={() => setHoveredCastle(null)}
              onClick={() => handleCastle('kingside-kl')}
              role="button"
              title={getCastleDescription('kingside-kl')}
            >
              <span className="castle-label">{getCastleLabel('kingside-kl')}</span>
              <span className="castle-notation">{getCastleNotation('kingside-kl')}</span>
            </LcarsReadout>
          )}

          {options.includes('queenside') && (
            <LcarsReadout
              className={hoveredCastle === 'queenside' ? 'castle-option hovered' : 'castle-option'}
              onMouseEnter={() => setHoveredCastle('queenside')}
              onMouseLeave={() => setHoveredCastle(null)}
              onClick={() => handleCastle('queenside')}
              role="button"
              title={getCastleDescription('queenside')}
            >
              <span className="castle-label">{getCastleLabel('queenside')}</span>
              <span className="castle-notation">{getCastleNotation('queenside')}</span>
            </LcarsReadout>
          )}
        </div>

        <div className="castle-info">
          Hover over a button to see details
        </div>
      </LcarsPanel>
    </div>
  );
}
