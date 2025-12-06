import React, { useState } from 'react';
import { useGameStore, type Move } from '../../store/gameStore';
import { LcarsBand, LcarsPanel, LcarsPill, LcarsRail, LcarsReadout } from './Lcars';
import SaveLoadManager from './SaveLoadManager';
import './MoveHistory.css';

export function MoveHistory() {
  const [isCollapsed, setIsCollapsed] = useState(true);
  const [managerOpen, setManagerOpen] = useState(false);
  const [managerMode, setManagerMode] = useState<'save' | 'load'>('save');
  const moveHistory = useGameStore(state => state.moveHistory);
  const resetGame = useGameStore(state => state.resetGame);





  const handleNewGame = () => {
    if (moveHistory.length > 0) {
      const confirmed = confirm('Start a new game? Current game will be lost.');
      if (!confirmed) return;
    }
    
    resetGame();
  };

  return (
    <LcarsPanel className="move-history-panel" data-mh-len={moveHistory.length}>
      <LcarsRail className="game-controls">
        <LcarsPill onClick={handleNewGame} color="var(--lcars-violet)">
          NEW GAME
        </LcarsPill>
        <LcarsPill onClick={() => { setManagerMode('save'); setManagerOpen(true); }} color="var(--lcars-cyan)">
          SAVE
        </LcarsPill>
        <LcarsPill onClick={() => { setManagerMode('load'); setManagerOpen(true); }} color="var(--lcars-blue)">
          LOAD
        </LcarsPill>
      </LcarsRail>

      <LcarsBand
        label={`MOVE HISTORY ${isCollapsed ? '▼' : '▲'}`}
        onClick={() => setIsCollapsed(!isCollapsed)}
        color="var(--lcars-peach)"
        style={{ cursor: 'pointer' }}
      />

      {!isCollapsed && (
        <div className="move-history-list lcars-scrollbar">
          {moveHistory.length === 0 ? (
            <p className="no-moves">No moves yet</p>
          ) : (
            moveHistory.map((move, idx) => (
              <MoveEntry key={idx} move={move} number={idx + 1} />
            ))
          )}
        </div>
      )}

      <SaveLoadManager
        open={managerOpen}
        mode={managerMode}
        onClose={() => setManagerOpen(false)}
      />
    </LcarsPanel>
  );
}

interface MoveEntryProps {
  move: Move;
  number: number;
}

function MoveEntry({ move, number }: MoveEntryProps) {
  const isBoardMove = move.type === 'board-move';

  // Color coding for moves
  const getMoveColor = () => {
    if (isBoardMove) {
      return move.boardId.startsWith('W') ? 'var(--lcars-cyan)' : 'var(--lcars-violet)';
    }
    // For piece moves and castles, use the color property
    const color = move.type === 'piece-move' ? move.piece.color : move.color;
    return color === 'white' ? 'var(--lcars-peach)' : 'var(--lcars-lilac)';
  };

  return (
    <LcarsReadout style={{ borderLeft: `3px solid ${getMoveColor()}` }}>
      <span className="move-number">{number}.</span>
      <span className="move-notation">
        {isBoardMove
          ? `${move.boardId}: ${move.from}-${move.to}${move.rotation === 180 ? '^180' : ''}`
          : `${move.from}-${move.to}`
        }
      </span>
    </LcarsReadout>
  );
}
