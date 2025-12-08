import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { LcarsBand, LcarsPanel, LcarsPill } from './Lcars';
import './GameStatus.css';

export function GameStatus() {
  const isCheck = useGameStore(state => state.isCheck);
  const isCheckmate = useGameStore(state => state.isCheckmate);
  const isStalemate = useGameStore(state => state.isStalemate);
  const currentTurn = useGameStore(state => state.currentTurn);
  const gameOver = useGameStore(state => state.gameOver);
  const undoMove = useGameStore(state => state.undoMove);
  const canUndo = useGameStore(state => state.moveHistory.length > 0);
  const promotionPending = useGameStore(state => state.promotionPending);
  const deferredPromotions = useGameStore(state => state.deferredPromotions);
  const errorMessage = useGameStore(state => state.errorMessage);
  const clearErrorMessage = useGameStore(state => state.clearErrorMessage);
  const pieces = useGameStore(state => state.pieces);

  const promotionPieceExists = promotionPending
    ? pieces.some(p => p.id === promotionPending.pieceId)
    : false;
  const showPromotionPending = promotionPending && promotionPieceExists;
  const promotionAlert = showPromotionPending ? promotionPending : undefined;

  return (
    <>
      {!gameOver && (
        <div className="game-status turn-indicator">
          <LcarsPill
            onClick={undoMove}
            disabled={!canUndo}
            color="var(--lcars-violet)"
            aria-label="Undo last move"
            title="Undo last move"
          >
            ↶
          </LcarsPill>
          <LcarsBand
            label={`MOVE: ${currentTurn.toUpperCase()}`}
            color="var(--lcars-orange)"
          />
        </div>
      )}

      {errorMessage && (
        <div className="game-status-alert error" onClick={clearErrorMessage}>
          <LcarsPanel>
            <LcarsBand label="ERROR" color="#ff3232" />
            <div className="alert-content">{errorMessage}</div>
          </LcarsPanel>
        </div>
      )}

      {isCheckmate && (
        <div className="game-status-alert checkmate">
          <LcarsPanel>
            <LcarsBand label="CHECKMATE" color="var(--lcars-salmon)" />
            <div className="alert-content">
              {currentTurn === 'white' ? 'Black' : 'White'} wins!
            </div>
          </LcarsPanel>
        </div>
      )}

      {isStalemate && (
        <div className="game-status-alert stalemate">
          <LcarsPanel>
            <LcarsBand label="STALEMATE" color="var(--lcars-violet)" />
            <div className="alert-content">Game is a draw</div>
          </LcarsPanel>
        </div>
      )}

      {isCheck && !isCheckmate && !isStalemate && (
        <div className="game-status-alert check">
          <LcarsPanel>
            <LcarsBand label="CHECK" color="var(--lcars-gold)" />
            <div className="alert-content">
              {currentTurn === 'white' ? 'White' : 'Black'} is in check!
            </div>
          </LcarsPanel>
        </div>
      )}

      {promotionAlert && (
        <div className={`game-status-alert promotion ${promotionAlert.isForced ? 'forced' : ''}`}>
          <LcarsPanel>
            <LcarsBand
              label="PAWN PROMOTION"
              color={promotionAlert.isForced ? 'var(--lcars-gold)' : 'var(--lcars-cyan)'}
            />
            <div className="alert-content">
              {promotionAlert.isForced ? 'Forced promotion required!' : 'Pawn promotion available'}
            </div>
          </LcarsPanel>
        </div>
      )}

      {!promotionPending && deferredPromotions.length > 0 && (
        <div className="game-status-banner promotion-deferred">
          <LcarsPanel className="promotion-banner-panel">
            <LcarsBand label="PROMOTIONS PENDING" color="var(--lcars-blue)" />
            <div className="alert-content">
              {deferredPromotions.length} pawn{deferredPromotions.length > 1 ? 's' : ''} awaiting promotion
            </div>
          </LcarsPanel>
        </div>
      )}
    </>
  );
}
export default GameStatus;
