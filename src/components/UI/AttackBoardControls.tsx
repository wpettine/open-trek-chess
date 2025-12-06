import React, { useMemo, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { LcarsBand, LcarsPill, LcarsRail } from './Lcars';
import './AttackBoardControls.css';

const BOARDS = ['WQL', 'WKL', 'BQL', 'BKL'] as const;
const PINS = ['QL1','QL2','QL3','QL4','QL5','QL6','KL1','KL2','KL3','KL4','KL5','KL6'] as const;

export function AttackBoardControls() {
  const selectedBoardId = useGameStore(s => s.selectedBoardId);
  const selectBoard = useGameStore(s => s.selectBoard);
  const canMoveBoard = useGameStore(s => s.canMoveBoard);
  const moveAttackBoard = useGameStore(s => s.moveAttackBoard);
  const canRotate = useGameStore(s => s.canRotate);
  const rotateAttackBoard = useGameStore(s => s.rotateAttackBoard);
  const positions = useGameStore(s => s.attackBoardPositions);

  const [hoverRotate, setHoverRotate] = useState<0|180|null>(null);

  const eligiblePins = useMemo(() => {
    if (!selectedBoardId) return new Set<string>();
    const set = new Set<string>();
    for (const pin of PINS) {
      const res = canMoveBoard(selectedBoardId, pin);
      if (res.allowed) set.add(pin);
    }
    return set;
  }, [selectedBoardId, canMoveBoard, positions]);

  const disabledRotateReason = useMemo(() => {
    if (!selectedBoardId) return undefined;
    const res = canRotate(selectedBoardId, 180);
    return res.allowed ? undefined : res.reason || 'Rotation not allowed';
  }, [selectedBoardId, canRotate, positions]);

  return (
    <div className="attack-board-controls">
      <LcarsRail className="board-selector">
        {BOARDS.map(id => (
          <LcarsPill
            key={id}
            aria-pressed={selectedBoardId === id}
            onClick={() => selectBoard(id)}
            color={selectedBoardId === id ? 'var(--lcars-cyan)' : 'var(--lcars-violet)'}
            style={selectedBoardId === id ? { boxShadow: '0 0 12px var(--lcars-cyan)' } : {}}
          >
            {id}
          </LcarsPill>
        ))}
        <LcarsPill onClick={() => selectBoard(null)} color="var(--lcars-rose)">
          CLEAR
        </LcarsPill>
      </LcarsRail>

      {selectedBoardId && (
        <>
          <LcarsRail className="pin-selector">
            {PINS.map(pin => {
              const eligible = eligiblePins.has(pin);
              const result = canMoveBoard(selectedBoardId, pin);
              const onClick = eligible ? () => moveAttackBoard(selectedBoardId, pin) : undefined;
              return (
                <LcarsPill
                  key={pin}
                  onClick={onClick}
                  disabled={!eligible}
                  color={eligible ? 'var(--lcars-cyan)' : 'var(--lcars-violet)'}
                  style={eligible ? { boxShadow: '0 0 8px var(--lcars-cyan)' } : {}}
                  title={!eligible ? result.reason || 'Illegal destination' : undefined}
                  className="pin-button"
                >
                  {pin}
                </LcarsPill>
              );
            })}
          </LcarsRail>

          <div className="rotation-controls">
            <LcarsBand label="ROTATION" color="var(--lcars-orange)" rightCap={false} />
            <LcarsRail>
              <LcarsPill
                onMouseEnter={() => setHoverRotate(0)}
                onMouseLeave={() => setHoverRotate(null)}
                onClick={() => rotateAttackBoard(selectedBoardId, 0)}
                color={hoverRotate === 0 ? 'var(--lcars-cyan)' : 'var(--lcars-violet)'}
                aria-label="Rotate 0 degrees"
              >
                0°
              </LcarsPill>
              <LcarsPill
                onMouseEnter={() => setHoverRotate(180)}
                onMouseLeave={() => setHoverRotate(null)}
                onClick={() => !disabledRotateReason && rotateAttackBoard(selectedBoardId, 180)}
                disabled={!!disabledRotateReason}
                color={hoverRotate === 180 ? 'var(--lcars-cyan)' : 'var(--lcars-violet)'}
                title={disabledRotateReason}
                aria-label="Rotate 180 degrees"
              >
                180°
              </LcarsPill>
            </LcarsRail>
          </div>
        </>
      )}
    </div>
  );
}
