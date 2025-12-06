import { describe, it, expect } from 'vitest';
import { getLegalMoves } from '../moveValidator';
import { createChessWorld } from '../../world/worldBuilder';
import { Piece, AttackBoardStates } from '../../../store/gameStore';

describe('King Movement Between Attack Boards and Main Boards', () => {
  const attackBoardStates: AttackBoardStates = {
    WQL: { activeInstanceId: 'QL1:0' },
    WKL: { activeInstanceId: 'KL1:0' },
    BQL: { activeInstanceId: 'QL6:0' },
    BKL: { activeInstanceId: 'KL6:0' },
  };

  describe('King on Attack Board to Main Board', () => {
    it('should allow king on attack board to capture enemy piece on adjacent main board square', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 1, // a-file
          rank: 1,
          level: 'WQL', // On QL1 attack board
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 1, // a-file
          rank: 2,
          level: 'W', // On white main board
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should be able to capture the pawn on a2W (adjacent square on main board)
      expect(validMoves.includes('a2W')).toBe(true);
    });

    it('should allow king on attack board to move to adjacent empty main board square', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 1, // a-file
          rank: 1,
          level: 'WQL', // On QL1 attack board
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should be able to move to b1W (adjacent square on main board)
      expect(validMoves.includes('b1W')).toBe(true);
      // King should be able to move to a2W (adjacent square on main board)
      expect(validMoves.includes('a2W')).toBe(true);
    });

    it('should allow king to capture multiple adjacent enemy pieces on main board', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 1, // a-file
          rank: 1,
          level: 'WQL', // On QL1 attack board at a1QL1:0
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 1, // a-file
          rank: 2,
          level: 'W', // a2W - adjacent
          hasMoved: false,
        },
        {
          id: 'bp2',
          type: 'pawn',
          color: 'black',
          file: 2, // b-file
          rank: 2,
          level: 'W', // b2W - adjacent
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should be able to capture both pawns
      expect(validMoves.includes('a2W')).toBe(true);
      expect(validMoves.includes('b2W')).toBe(true);
    });
  });

  describe('King on Main Board to Attack Board', () => {
    it('should allow king on main board to move to adjacent attack board square', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 1, // a-file
          rank: 1,
          level: 'W', // On white main board
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should be able to move to a0QL1:0 (adjacent square on attack board)
      expect(validMoves.includes('a0QL1:0')).toBe(true);
    });

    it('should allow king on main board to capture enemy piece on adjacent attack board square', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 1, // a-file
          rank: 1,
          level: 'W', // On white main board
          hasMoved: false,
        },
        {
          id: 'bp1',
          type: 'pawn',
          color: 'black',
          file: 1, // a-file
          rank: 0,
          level: 'WQL', // On QL1 attack board (adjacent)
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should be able to capture the pawn on a0QL1:0
      expect(validMoves.includes('a0QL1:0')).toBe(true);
    });
  });

  describe('King Between Attack Board Squares', () => {
    it('should allow king to move within same attack board', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 1, // a-file
          rank: 1,
          level: 'WQL', // On QL1 attack board
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should be able to move to z1QL1:0 (adjacent square on same attack board)
      expect(validMoves.includes('z1QL1:0')).toBe(true);
      // King should be able to move to a0QL1:0 (adjacent square on same attack board)
      expect(validMoves.includes('a0QL1:0')).toBe(true);
    });

    it('should block king from moving between different tracks (QL to KL)', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 1, // a-file
          rank: 1,
          level: 'WQL', // On QL1 attack board
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should NOT be able to move to d1KL1:0 (different track)
      expect(validMoves.includes('d1KL1:0')).toBe(false);
      expect(validMoves.includes('e1KL1:0')).toBe(false);
    });

    it('should block king from moving between different pins on z-file (no main board connectivity)', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 0, // z-file (only exists on attack boards)
          rank: 1,
          level: 'WQL', // On QL1 attack board
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should NOT be able to jump to z1QL2:0 or other pins
      // (z-file has no main board connectivity between pins)
      expect(validMoves.some(move => move.startsWith('z') && move.includes('QL2'))).toBe(false);
      expect(validMoves.some(move => move.startsWith('z') && move.includes('QL3'))).toBe(false);
    });
  });

  describe('Edge Cases', () => {
    it('should allow king to escape check by moving from attack board to main board', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 0, // z-file
          rank: 1,
          level: 'WQL', // On QL1 attack board at z1QL1:0
          hasMoved: false,
        },
        {
          id: 'br1',
          type: 'rook',
          color: 'black',
          file: 0, // z-file
          rank: 0,
          level: 'WQL', // Attacking along z-file
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should be able to move to a1W to escape check
      expect(validMoves.includes('a1W')).toBe(true);
    });

    it('should allow king to return to attack board after moving to main board', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 0, // z-file
          rank: 1,
          level: 'WQL', // On QL1 attack board
          hasMoved: true, // Has moved before
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should be able to move to a1QL1:0 (adjacent square on same attack board)
      expect(validMoves.includes('a1QL1:0')).toBe(true);
      // And also to main board
      expect(validMoves.includes('a1W')).toBe(true);
    });
  });

  describe('King Distance Restrictions', () => {
    it('should still enforce one-square movement limit', () => {
      const world = createChessWorld();
      const pieces: Piece[] = [
        {
          id: 'wk1',
          type: 'king',
          color: 'white',
          file: 1, // a-file
          rank: 1,
          level: 'WQL', // On QL1 attack board
          hasMoved: false,
        },
      ];

      const validMoves = getLegalMoves(pieces[0], world, pieces, attackBoardStates);

      // King should NOT be able to move two squares away
      expect(validMoves.includes('a3W')).toBe(false);
      expect(validMoves.includes('c1W')).toBe(false);
      expect(validMoves.includes('c2W')).toBe(false);
    });
  });
});

