import { describe, it, expect } from 'vitest';
import { getLegalMoves } from '../moveValidator';
import { createChessWorld } from '../../world/worldBuilder';
import { Piece, AttackBoardStates } from '../../../store/gameStore';

describe('Vertical Shadow Blocking with Attack Board Pieces', () => {
  // Test setup: piece on attack board above a main board square
  // All pieces (except knight) should be blocked from moving to the main board square
  
  const attackBoardStates: AttackBoardStates = {
    WQL: { activeInstanceId: 'QL1:0' },
    WKL: { activeInstanceId: 'KL1:0' },
    BQL: { activeInstanceId: 'QL6:0' },
    BKL: { activeInstanceId: 'KL6:0' },
  };

  describe('Pawn', () => {
    it('should block pawn forward move when piece exists on attack board above destination', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wp1',
          type: 'pawn',
          color: 'white',
          file: 1, // a-file
          rank: 7,
          level: 'B',
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 1, // a-file  
          rank: 8,
          level: 'BQL', // On attack board at rank 8
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // Should NOT be able to move to a8B because there's a piece at a8 on BQL (which resolves to QL6:0)
      expect(validMoves.includes('a8B')).toBe(false);
    });

    it('should allow pawn to move if no vertical shadow exists', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wp1',
          type: 'pawn',
          color: 'white',
          file: 1,
          rank: 7,
          level: 'B',
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // Should be able to move forward when no piece above
      expect(validMoves.includes('a8B')).toBe(true);
    });
  });

  describe('Rook', () => {
    it('should block rook horizontal move when piece exists on attack board above destination', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wr1',
          type: 'rook',
          color: 'white',
          file: 2, // b-file
          rank: 8,
          level: 'W',
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 1, // a-file (QL attack board coverage)
          rank: 8,
          level: 'BQL', // On attack board
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // Should NOT be able to move to a8W because there's a piece at a8 on BQL
      expect(validMoves.includes('a8W')).toBe(false);
    });

    it('should allow rook to move and capture normally when no vertical shadow at destination', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wr1',
          type: 'rook',
          color: 'white',
          file: 1, // a-file (QL attack board coverage)
          rank: 1,
          level: 'W',
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 1, // a-file - capturable at a4W
          rank: 4,
          level: 'W', // On SAME level (capturable)
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // Rook should be able to capture the pawn at a4W
      expect(validMoves.includes('a4W')).toBe(true);
      // And move to other empty squares
      expect(validMoves.includes('a2W')).toBe(true);
    });
  });

  describe('Bishop', () => {
    it('should block bishop diagonal move when piece exists on attack board above destination', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wb1',
          type: 'bishop',
          color: 'white',
          file: 2, // b-file
          rank: 6,
          level: 'B',
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 1, // a-file (QL attack board coverage)
          rank: 7,
          level: 'BQL', // On attack board
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // Should NOT be able to move to a7B because there's a piece at a7 on BQL
      expect(validMoves.includes('a7B')).toBe(false);
    });

    it('should allow bishop to move and capture normally when no vertical shadow at destination', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wb1',
          type: 'bishop',
          color: 'white',
          file: 2, // b-file
          rank: 6,
          level: 'B',
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 1, // a-file (QL attack board coverage)
          rank: 7,
          level: 'B', // On SAME level (capturable)
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // Should be able to capture the pawn at a7B
      expect(validMoves.includes('a7B')).toBe(true);
    });
  });

  describe('Queen', () => {
    it('should block queen move when piece exists on attack board above destination', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wq1',
          type: 'queen',
          color: 'white',
          file: 1,
          rank: 7,
          level: 'B',
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 1,
          rank: 8,
          level: 'BQL', // On attack board
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // Should NOT be able to move to a8B because there's a piece at a8 on BQL
      expect(validMoves.includes('a8B')).toBe(false);
    });
  });

  describe('King', () => {
    it('should block king from moving to square with vertical shadow (per Meder rules Article 3.1(c))', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 2, // b-file
          rank: 2,
          level: 'W',
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 2, // b-file
          rank: 3,
          level: 'N', // On different level
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should NOT be able to move to b3W because there's a piece at b3N (vertical shadow)
      // Per official Meder rules, only knights are exempt from vertical shadow blocking
      expect(validMoves.includes('b3W')).toBe(false);
    });
  });

  describe('Knight', () => {
    it('should allow knight to jump to square with vertical shadow', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wn1',
          type: 'knight',
          color: 'white',
          file: 1, // a-file
          rank: 6,
          level: 'B',
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 2, // b-file
          rank: 8,
          level: 'BQL', // On attack board at knight's potential destination
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // Knight should be able to jump to b8B even with vertical shadow
      expect(validMoves.includes('b8B')).toBe(true);
    });
  });

  describe('Piece on main board below attack board piece', () => {
    it('should block piece from moving when attack board piece casts shadow from above', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wr1',
          type: 'rook',
          color: 'white',
          file: 4, // d-file (KL attack board coverage)
          rank: 1,
          level: 'W',
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 4, // d-file
          rank: 5,
          level: 'BKL', // On KL attack board ABOVE the destination
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // Should NOT be able to move to d5W because there's a piece at d5 on BKL (above)
      expect(validMoves.includes('d5W')).toBe(false);
    });
  });

  describe('Multiple levels of shadow', () => {
    it('should block movement when pieces exist on multiple levels at same coordinate', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wr1',
          type: 'rook',
          color: 'white',
          file: 1, // a-file (QL attack board coverage)
          rank: 2,
          level: 'W',
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 1, // a-file
          rank: 4,
          level: 'N', // On neutral board
          hasMoved: false,
        },
        {
          id: 'bp2',
          type: 'pawn',
          color: 'black',
          file: 1, // a-file
          rank: 4,
          level: 'BQL', // On attack board (same coordinate)
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // Should NOT be able to move to a4W because pieces exist at a4 on other levels
      expect(validMoves.includes('a4W')).toBe(false);
    });
  });
});

