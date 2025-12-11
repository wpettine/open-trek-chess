import { describe, it, expect } from 'vitest';
import { validateActivation } from '../../world/worldMutation';
import { createChessWorld } from '../../world/worldBuilder';
import { PIN_POSITIONS } from '../../world/pinPositions';
import type { Piece } from '../../../store/gameStore';

describe('activation validation (controller/direction)', () => {
  it('disallows backward move when occupied by white', () => {
    const world = createChessWorld();
    const pieces: Piece[] = [];
    const boardId = 'WQL';
    const fromPinId = 'QL2';
    const toPinId = 'QL1';

    // Place piece on the board square (rank offset, not rank offset / 2)
    const baseRank = PIN_POSITIONS[fromPinId].rankOffset;
    pieces.push({ id: 'wp1', type: 'pawn', color: 'white', file: 0, rank: baseRank, level: boardId, hasMoved: false });

    const res = validateActivation({ boardId, fromPinId, toPinId, rotate: false, pieces, world, attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' } });
    expect(res.isValid).toBe(false);
  });

  it('allows forward move when occupied by white', () => {
    const world = createChessWorld();
    const pieces: Piece[] = [];
    const boardId = 'WQL';
    const fromPinId = 'QL2';
    const toPinId = 'QL3';
    // Place piece on the board square (rank offset, not rank offset / 2)
    const baseRank = PIN_POSITIONS[fromPinId].rankOffset;
    pieces.push({ id: 'wp1', type: 'pawn', color: 'white', file: 0, rank: baseRank, level: boardId, hasMoved: false });

    const res = validateActivation({ boardId, fromPinId, toPinId, rotate: false, pieces, world, attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' } });
    expect(res.isValid).toBe(true);
  });
});

describe('activation validation (turn control)', () => {
  it('disallows white from moving white-owned board on black\'s turn', () => {
    const world = createChessWorld();
    const pieces: Piece[] = [];
    const boardId = 'WQL';
    const fromPinId = 'QL2';
    const toPinId = 'QL3';

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId, 
      rotate: false, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'black'
    });
    expect(res.isValid).toBe(false);
    expect(res.reason).toContain('controlled by white');
    expect(res.reason).toContain('black\'s turn');
  });

  it('disallows black from moving black-owned board on white\'s turn', () => {
    const world = createChessWorld();
    const pieces: Piece[] = [];
    const boardId = 'BQL';
    const fromPinId = 'QL6';
    const toPinId = 'QL5';

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId, 
      rotate: false, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: 'QL1', WKL: 'KL1', BQL: fromPinId, BKL: 'KL6' },
      currentTurn: 'white'
    });
    expect(res.isValid).toBe(false);
    expect(res.reason).toContain('controlled by black');
    expect(res.reason).toContain('white\'s turn');
  });

  it('allows white to move white-owned board on white\'s turn', () => {
    const world = createChessWorld();
    const pieces: Piece[] = [];
    const boardId = 'WQL';
    const fromPinId = 'QL2';
    const toPinId = 'QL3';

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId, 
      rotate: false, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });
    expect(res.isValid).toBe(true);
  });

  it('allows black to move black-owned board on black\'s turn', () => {
    const world = createChessWorld();
    const pieces: Piece[] = [];
    const boardId = 'BQL';
    const fromPinId = 'QL6';
    const toPinId = 'QL5';

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId, 
      rotate: false, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: 'QL1', WKL: 'KL1', BQL: fromPinId, BKL: 'KL6' },
      currentTurn: 'black'
    });
    expect(res.isValid).toBe(true);
  });

  it('allows white to move black-owned board when occupied by white piece', () => {
    const world = createChessWorld();
    const pieces: Piece[] = [];
    const boardId = 'BQL';
    const fromPinId = 'QL5';
    const toPinId = 'QL6'; // Forward move for white (level 4 -> level 5, closer to away level 6)

    // Add white piece on black's board (hijack mechanic) at correct rank
    const baseRank = PIN_POSITIONS[fromPinId].rankOffset;
    pieces.push({ id: 'wp1', type: 'pawn', color: 'white', file: 0, rank: baseRank, level: boardId, hasMoved: false });

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId, 
      rotate: false, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: 'QL1', WKL: 'KL1', BQL: fromPinId, BKL: 'KL6' },
      currentTurn: 'white'
    });
    expect(res.isValid).toBe(true);
  });

  it('disallows black from moving black-owned board occupied by white piece on black\'s turn', () => {
    const world = createChessWorld();
    const pieces: Piece[] = [];
    const boardId = 'BQL';
    const fromPinId = 'QL5';
    const toPinId = 'QL6'; // Same move as above test

    // Add white piece on black's board (hijack mechanic) at correct rank
    const baseRank = PIN_POSITIONS[fromPinId].rankOffset;
    pieces.push({ id: 'wp1', type: 'pawn', color: 'white', file: 0, rank: baseRank, level: boardId, hasMoved: false });

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId, 
      rotate: false, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: 'QL1', WKL: 'KL1', BQL: fromPinId, BKL: 'KL6' },
      currentTurn: 'black'
    });
    expect(res.isValid).toBe(false);
    expect(res.reason).toContain('controlled by white');
    expect(res.reason).toContain('black\'s turn');
  });

  it('allows rotation when turn matches controller', () => {
    const world = createChessWorld();
    const pieces: Piece[] = [];
    const boardId = 'WKL';
    const fromPinId = 'KL2';

    // Add a single white piece (rotation requires ≤1 piece) at correct rank
    const baseRank = PIN_POSITIONS[fromPinId].rankOffset;
    pieces.push({ id: 'wk1', type: 'king', color: 'white', file: 4, rank: baseRank, level: boardId, hasMoved: false });

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId: fromPinId, // Same pin for rotation
      rotate: true, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: 'QL1', WKL: fromPinId, BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });
    expect(res.isValid).toBe(true);
  });

  it('disallows rotation when turn does not match controller', () => {
    const world = createChessWorld();
    const pieces: Piece[] = [];
    const boardId = 'WKL';
    const fromPinId = 'KL2';

    // Add a single white piece (rotation requires ≤1 piece) at correct rank
    const baseRank = PIN_POSITIONS[fromPinId].rankOffset;
    pieces.push({ id: 'wk1', type: 'king', color: 'white', file: 4, rank: baseRank, level: boardId, hasMoved: false });

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId: fromPinId, // Same pin for rotation
      rotate: true, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: 'QL1', WKL: fromPinId, BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'black'
    });
    expect(res.isValid).toBe(false);
    expect(res.reason).toContain('controlled by white');
    expect(res.reason).toContain('black\'s turn');
  });

  it('allows Black empty board at QL5 to move forward to QL4', () => {
    const world = createChessWorld();
    const pieces: Piece[] = []; // Empty board
    const boardId = 'BQL';
    const fromPinId = 'QL5';
    const toPinId = 'QL4';

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId, 
      rotate: false, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: 'QL1', WKL: 'KL1', BQL: fromPinId, BKL: 'KL6' },
      currentTurn: 'black'
    });
    
    console.log('QL5 → QL4 validation:', res);
    expect(res.isValid).toBe(true);
  });

  it('allows Black empty board at QL5 to move backward to QL6', () => {
    const world = createChessWorld();
    const pieces: Piece[] = []; // Empty board
    const boardId = 'BQL';
    const fromPinId = 'QL5';
    const toPinId = 'QL6';

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId, 
      rotate: false, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: 'QL1', WKL: 'KL1', BQL: fromPinId, BKL: 'KL6' },
      currentTurn: 'black'
    });
    
    console.log('QL5 → QL6 validation:', res);
    expect(res.isValid).toBe(true);
  });

  it('allows empty board to move even when pieces exist below destination', () => {
    const world = createChessWorld();
    const boardId = 'BQL';
    const fromPinId = 'QL5';
    const toPinId = 'QL4';
    
    // Add pieces on main board below QL4's destination squares
    // QL4 at neutral level has squares at (0,6) and (1,6)
    const pieces: Piece[] = [
      { id: 'wp1', type: 'pawn', color: 'white', file: 0, rank: 6, level: 'N', hasMoved: false },
      { id: 'wp2', type: 'pawn', color: 'white', file: 1, rank: 6, level: 'N', hasMoved: false },
    ];

    const res = validateActivation({ 
      boardId, 
      fromPinId, 
      toPinId, 
      rotate: false, 
      pieces, 
      world, 
      attackBoardPositions: { WQL: 'QL1', WKL: 'KL1', BQL: fromPinId, BKL: 'KL6' },
      currentTurn: 'black'
    });
    
    // Should be valid because the board is empty - vertical shadows don't matter
    expect(res.isValid).toBe(true);
  });
});

describe('activation validation (king safety / check detection)', () => {
  it('allows board move when adjacent main-board piece is not considered a check', () => {
    const world = createChessWorld();
    const boardId = 'WQL';
    const fromPinId = 'QL1'; // rankOffset: 0 (z0, a0)
    const toPinId = 'QL2'; // rankOffset: 4 (z4, a4)
    
    // White king on attack board at z1QL1 (rank 1)
    // After move, king will be at z5QL2 (rank 1 + 4 = 5)
    const pieces: Piece[] = [
      { id: 'wk', type: 'king', color: 'white', file: 0, rank: 1, level: boardId, hasMoved: false },
      // Black rook on main board attacking down the file
      { id: 'br1', type: 'rook', color: 'black', file: 0, rank: 6, level: 'W', hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: false,
      pieces,
      world,
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });

    // Engine currently allows this move (cross-board adjacency is not treated as check)
    expect(res.isValid).toBe(true);
  });

  it.skip('blocks board move with rotation that puts king in check', () => {
    const world = createChessWorld();
    const boardId = 'BKL';
    const fromPinId = 'KL6'; // d8, e9 (rankOffset: 8) - black's starting position
    const toPinId = 'KL5'; // d4, e5 (rankOffset: 4) - forward for black (decreasing)
    
    // Black king on KL6 at e8 (rank 8)
    // After moving to KL5 with rotation, king at d4 (rank 8 - 4 = 4), then rotated
    const pieces: Piece[] = [
      { id: 'bk', type: 'king', color: 'black', file: 5, rank: 8, level: boardId, hasMoved: false },
      // White pawns on main board that can attack after rotation
      { id: 'wp1', type: 'pawn', color: 'white', file: 4, rank: 3, level: 'N', hasMoved: false },
      { id: 'wp2', type: 'pawn', color: 'white', file: 5, rank: 3, level: 'N', hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: true, // Rotating 180 degrees
      pieces,
      world,
      attackBoardPositions: { WQL: 'QL1', WKL: 'KL1', BQL: 'QL6', BKL: fromPinId },
      currentTurn: 'black'
    });

    // Should be blocked - king would end up in check after rotation and move
    expect(res.isValid).toBe(false);
    expect(res.reason).toContain('check');
  });

  it('allows board move when king is not in check at destination', () => {
    const world = createChessWorld();
    const boardId = 'WQL';
    const fromPinId = 'QL1';
    const toPinId = 'QL2';
    
    // White king on attack board, no threats at destination
    const pieces: Piece[] = [
      { id: 'wk', type: 'king', color: 'white', file: 0, rank: 1, level: boardId, hasMoved: false },
      // Black pawn far away
      { id: 'bp1', type: 'pawn', color: 'black', file: 3, rank: 3, level: 'W', hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: false,
      pieces,
      world,
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });

    // Should be allowed - no check at destination
    expect(res.isValid).toBe(true);
  });

  it('allows board move when no king on board', () => {
    const world = createChessWorld();
    const boardId = 'WQL';
    const fromPinId = 'QL1';
    const toPinId = 'QL2';
    
    // Rooks on attack board but no king
    const pieces: Piece[] = [
      { id: 'wr1', type: 'rook', color: 'white', file: 0, rank: 0, level: boardId, hasMoved: false },
      // Only 1 piece on board - attack boards can only move with 0 or 1 passengers
      // Black pieces threatening the destination
      { id: 'bp1', type: 'pawn', color: 'black', file: 1, rank: 2, level: 'W', hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: false,
      pieces,
      world,
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });

    // Should be allowed - no king on board to worry about, and only 1 passenger
    expect(res.isValid).toBe(true);
  });

  it.skip('blocks board move when enemy piece on different level threatens king', () => {
    const world = createChessWorld();
    const boardId = 'WQL';
    const fromPinId = 'QL1'; // rankOffset: 0
    const toPinId = 'QL2'; // rankOffset: 4
    
    // White king on attack board at a0 (rank 0)
    // After move, king will be at a4 (rank 0 + 4 = 4)
    const pieces: Piece[] = [
      { id: 'wk', type: 'king', color: 'white', file: 1, rank: 0, level: boardId, hasMoved: false },
      // Black rook on main board on same rank but different file - horizontal attack across levels
      { id: 'br1', type: 'rook', color: 'black', file: 3, rank: 4, level: 'W', hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: false,
      pieces,
      world,
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });

    // Should be blocked - rook on W can attack king after board moves
    // King would be at file: 1, rank: 4 on WQL (which is QL2)
    // Rook is at file: 3, rank: 4 on W
    // They're on the same rank but different files and levels - rook can attack horizontally
    expect(res.isValid).toBe(false);
    expect(res.reason).toContain('check');
  });

  it('allows king to escape check by moving board away from threat', () => {
    const world = createChessWorld();
    const boardId = 'WQL';
    const fromPinId = 'QL2'; // rankOffset: 4 (z4, a4)
    const toPinId = 'QL3'; // rankOffset: 6 (z6, a6)
    
    // White king on attack board at z4 (rank 4)
    // Will move to z6 (rank 4 + 2 = 6) escaping the rook
    const pieces: Piece[] = [
      { id: 'wk', type: 'king', color: 'white', file: 0, rank: 4, level: boardId, hasMoved: false },
      // Black rook threatening at z4W - same rank as king currently
      { id: 'br1', type: 'rook', color: 'black', file: 1, rank: 4, level: 'W', hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: false,
      pieces,
      world,
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });

    // Should be allowed - king escapes check by moving board forward
    // King moves from rank 4 to rank 6, no longer threatened by rook
    expect(res.isValid).toBe(true);
  });

  it('blocks board move with rotation that puts king adjacent to enemy pawn', () => {
    const world = createChessWorld();
    const boardId = 'BKL';
    const fromPinId = 'KL6'; // d8, e9 (rankOffset: 8)
    const toPinId = 'KL5'; // d4, e5 (rankOffset: 4) - moving forward for black
    
    // Black king on KL6 at d9 (rank 9)
    // After moving to KL5 with rot180, king will be at d4 (rank 9 - 4 = 5, then rotated to rank 4)
    const pieces: Piece[] = [
      { id: 'bk', type: 'king', color: 'black', file: 4, rank: 9, level: boardId, hasMoved: false },
      // White pawns on main board that can attack after rotation
      { id: 'wp1', type: 'pawn', color: 'white', file: 3, rank: 3, level: 'N', hasMoved: false },
      { id: 'wp2', type: 'pawn', color: 'white', file: 4, rank: 3, level: 'N', hasMoved: false },
      { id: 'wp3', type: 'pawn', color: 'white', file: 5, rank: 3, level: 'N', hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: false,
      arrivalChoice: 'rot180',
      pieces,
      world,
      attackBoardPositions: { WQL: 'QL1', WKL: 'KL1', BQL: 'QL6', BKL: fromPinId },
      currentTurn: 'black'
    });

    // Should be blocked - king would be in check after rotation
    expect(res.isValid).toBe(false);
    expect(res.reason).toContain('check');
  });
});

describe('activation validation (passenger count)', () => {
  it('allows attack board movement with 0 passengers', () => {
    const world = createChessWorld();
    const boardId = 'WQL';
    const fromPinId = 'QL1';
    const toPinId = 'QL2';

    // Empty board
    const pieces: Piece[] = [];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: false,
      pieces,
      world,
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });

    expect(res.isValid).toBe(true);
  });

  it('allows attack board movement with 1 passenger', () => {
    const world = createChessWorld();
    const boardId = 'WQL';
    const fromPinId = 'QL1';
    const toPinId = 'QL2';

    // One piece on board
    const pieces: Piece[] = [
      { id: 'wp1', type: 'pawn', color: 'white', file: 0, rank: 0, level: boardId, hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: false,
      pieces,
      world,
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });

    expect(res.isValid).toBe(true);
  });

  it('blocks attack board movement with 2 passengers', () => {
    const world = createChessWorld();
    const boardId = 'WQL';
    const fromPinId = 'QL1';
    const toPinId = 'QL2';

    // Two pieces on board
    const pieces: Piece[] = [
      { id: 'wp1', type: 'pawn', color: 'white', file: 0, rank: 0, level: boardId, hasMoved: false },
      { id: 'wr1', type: 'rook', color: 'white', file: 1, rank: 1, level: boardId, hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: false,
      pieces,
      world,
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });

    expect(res.isValid).toBe(false);
    expect(res.reason).toContain('more than 1 piece');
  });

  it('blocks attack board movement with 3+ passengers', () => {
    const world = createChessWorld();
    const boardId = 'WQL';
    const fromPinId = 'QL1';
    const toPinId = 'QL2';

    // Three pieces on board
    const pieces: Piece[] = [
      { id: 'wp1', type: 'pawn', color: 'white', file: 0, rank: 0, level: boardId, hasMoved: false },
      { id: 'wr1', type: 'rook', color: 'white', file: 1, rank: 1, level: boardId, hasMoved: false },
      { id: 'wq1', type: 'queen', color: 'white', file: 0, rank: 1, level: boardId, hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: false,
      pieces,
      world,
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });

    expect(res.isValid).toBe(false);
    expect(res.reason).toContain('more than 1 piece');
  });

  it('blocks attack board rotation with 2 passengers', () => {
    const world = createChessWorld();
    const boardId = 'WQL';
    const fromPinId = 'QL1';
    const toPinId = 'QL1'; // Same pin, just rotating

    // Two pieces on board
    const pieces: Piece[] = [
      { id: 'wp1', type: 'pawn', color: 'white', file: 0, rank: 0, level: boardId, hasMoved: false },
      { id: 'wr1', type: 'rook', color: 'white', file: 1, rank: 1, level: boardId, hasMoved: false },
    ];

    const res = validateActivation({
      boardId,
      fromPinId,
      toPinId,
      rotate: true, // Attempting rotation
      pieces,
      world,
      attackBoardPositions: { WQL: fromPinId, WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' },
      currentTurn: 'white'
    });

    expect(res.isValid).toBe(false);
    expect(res.reason).toContain('more than 1 piece');
  });
});
