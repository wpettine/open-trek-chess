import { describe, it, expect, beforeEach } from 'vitest';
import { useGameStore } from '../gameStore';
import { buildStoreState, buildWorldWithDefaults, createTestPiece } from '../../test/storeFixtures';
import { createSquareId } from '../../engine/world/coordinates';

describe('promotion state cleanup', () => {
  beforeEach(() => {
    useGameStore.getState().resetGame();
  });

  it('clears promotion flags when a pending pawn is captured', () => {
    const world = buildWorldWithDefaults();
    const promotablePawn = createTestPiece('pawn', 'white', 1, 8, 'B');
    const capturingRook = createTestPiece('rook', 'black', 1, 7, 'B');
    const promotionSquareId = createSquareId(promotablePawn.file, promotablePawn.rank, promotablePawn.level);

    useGameStore.setState({
      ...buildStoreState({ world, pieces: [promotablePawn, capturingRook], currentTurn: 'black' }),
      promotionPending: {
        pieceId: promotablePawn.id,
        squareId: promotionSquareId,
        choices: ['queen', 'rook', 'bishop', 'knight'],
        isForced: false,
        triggeredBy: 'move',
      },
      deferredPromotions: [
        { pieceId: promotablePawn.id, squareId: promotionSquareId, overhangBoardId: 'BQL' },
      ],
    });

    useGameStore
      .getState()
      .movePiece(capturingRook, promotablePawn.file, promotablePawn.rank, promotablePawn.level);

    const after = useGameStore.getState();
    expect(after.promotionPending).toBeUndefined();
    expect(after.deferredPromotions.some((d) => d.pieceId === promotablePawn.id)).toBe(false);
  });
});

