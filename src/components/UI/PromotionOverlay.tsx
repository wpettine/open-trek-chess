import React, { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { LcarsBand, LcarsPanel, LcarsPill } from './Lcars';
import './PromotionOverlay.css';

export type PieceType = 'queen' | 'rook' | 'bishop' | 'knight';

export interface PromotionChoice {
  type: PieceType;
  label: string;
  symbol: string;
  key: string;
}

const PROMOTION_CHOICES: PromotionChoice[] = [
  { type: 'queen', label: 'Queen', symbol: '♕', key: 'Q' },
  { type: 'rook', label: 'Rook', symbol: '♖', key: 'R' },
  { type: 'bishop', label: 'Bishop', symbol: '♗', key: 'B' },
  { type: 'knight', label: 'Knight', symbol: '♘', key: 'N' },
];

export function PromotionOverlay() {
  const promotionPending = useGameStore(state => state.promotionPending);
  const executePromotion = useGameStore(state => state.executePromotion);
  const pieces = useGameStore(state => state.pieces);

  useEffect(() => {
    if (!promotionPending) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      const choice = PROMOTION_CHOICES.find(c => c.key === key);
      if (choice) {
        executePromotion(choice.type);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [promotionPending, executePromotion]);

  if (!promotionPending) return null;

  const piece = pieces.find(p => p.id === promotionPending.pieceId);
  if (!piece) return null;
  const pieceColor = piece?.color || 'white';
  const isForced = promotionPending.isForced;

  return (
    <div className="lcars-backdrop promotion-overlay-backdrop">
      <LcarsPanel
        className={`promotion-overlay ${isForced ? 'forced' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <LcarsBand
          label={isForced ? 'FORCED PROMOTION' : 'PAWN PROMOTION'}
          color={isForced ? 'var(--lcars-gold)' : 'var(--lcars-cyan)'}
          className="promotion-band"
        />

        <div className="promotion-copy">
          {isForced
            ? 'Your pawn must promote before continuing.'
            : 'Choose your promotion piece.'}
        </div>

        <div className={`promotion-choices ${pieceColor}`}>
          {PROMOTION_CHOICES.map(choice => (
            <LcarsPill
              key={choice.type}
              onClick={() => executePromotion(choice.type)}
              color={pieceColor === 'white' ? 'var(--lcars-cyan)' : 'var(--lcars-violet)'}
              aria-label={`Promote to ${choice.label}`}
              title={`${choice.label} (${choice.key})`}
              className="promotion-pill"
            >
              <span className="promotion-symbol">{choice.symbol}</span>
              <span className="promotion-label">{choice.label}</span>
              <span className="promotion-key">{choice.key}</span>
            </LcarsPill>
          ))}
        </div>

        <div className="promotion-hint">
          Press Q, R, B, or N on your keyboard
        </div>
      </LcarsPanel>
    </div>
  );
}

export default PromotionOverlay;
