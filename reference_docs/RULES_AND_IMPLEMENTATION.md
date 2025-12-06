# Meder Tri-Dimensional Chess — Unified Rules & Implementation Guide
**Supersedes:** `REVISED_MEDER_COORDINATE_SYSTEM.md`, `REVISED_MEDER_SYSTEM.md`  
**Aligned With:** `reference_docs/CODE_ARCHITECTURE.md` (visibility-toggle architecture)  
**Audience:** Rules authors, engine developers, UI implementers, and testers  
**Canonical Instance Count:** 24 attack-board instances total (12 per track, 6 pins × 2 rotations). Any prior reference to “48” was a typo.

---

## Table of Contents
1. [Design Goals](#design-goals)
2. [Notation & Legend](#notation--legend)
3. [Board Geometry](#board-geometry)
4. [Initial Piece Placement](#initial-piece-placement)
5. [Pin Adjacency](#pin-adjacency)
6. [Ownership & Control](#ownership--control)
7. [Activation Rules](#activation-rules)
8. [Arrival Mapping](#arrival-mapping)
9. [Castling](#castling)
10. [Pawn Rules (Transport, Promotion, Deferred Cases)](#pawn-rules-transport-promotion-deferred-cases)
11. [Transport Flags & Side Effects](#transport-flags--side-effects)
12. [Implementation Architecture](#implementation-architecture)
13. [Validation Flow](#validation-flow)
14. [Rendering Pipeline](#rendering-pipeline)
15. [State Management](#state-management)
16. [Testing Strategy](#testing-strategy)
17. [Engine Invariants](#engine-invariants)
18. [Reference JSON Blocks](#reference-json-blocks)
19. [Worked Examples](#worked-examples)
20. [Glossary](#glossary)
21. [Data Schemas & Types](#data-schemas--types)
22. [Coordinate Helpers](#coordinate-helpers)
23. [Engine APIs & Key Functions](#engine-apis--key-functions)
24. [UI and UX Flows](#ui-and-ux-flows)
25. [Persistence & Save/Load](#persistence--saveload)
26. [Debugging & Instrumentation](#debugging--instrumentation)
27. [Edge Cases Checklist](#edge-cases-checklist)
28. [Reference Tests (Examples)](#reference-tests-examples)
29. [Migration Notes & Compatibility](#migration-notes--compatibility)
30. [Board Footprints & Pin Diagram](#board-footprints--pin-diagram)
31. [Arrival Quadrant Map](#arrival-quadrant-map)
32. [Sample Move Walkthroughs](#sample-move-walkthroughs)
33. [Implementation Snippets (Expanded)](#implementation-snippets-expanded)

---

## 1. Design Goals
- Bake all geometry/rotation into coordinates; no runtime rotation math.
- Represent mobile attack boards as visibility toggles over pre-created instances.
- Preserve Meder rules: dynamic pin ownership, two-square arrivals, transport flags, attack-board castling, geometry-aware promotion, deferred promotions.
- Provide a single source that explains both the rules and how code enforces them.

---

## 2. Notation & Legend
- **Coordinates:** `<file><rank><level>` (e.g., `b4N`, `z4QL2`, `d0KL1`).
- **Files:** `z,a,b,c,d,e` (mapped to indices 0–5).
- **Ranks:** `0–9`.
- **Levels:** Main boards: `W` (White), `N` (Neutral), `B` (Black). Attack boards: instance IDs `{Track}{Pin}:{Rotation}` (e.g., `QL2:0`).
- **Tracks:** `QL` (Queen’s Line, files z/a), `KL` (King’s Line, files d/e).
- **Pins:** 1–6 per track, fixed rank pairs:  
  - 1 → ranks 0–1  
  - 2 → ranks 4–5  
  - 3 → ranks 2–3  
  - 4 → ranks 6–7  
  - 5 → ranks 4–5 (overlaps 2)  
  - 6 → ranks 8–9
- **Rotation:** 0° or 180° per instance; rotation choice is part of activation.
- **Forward:** White = increasing pin number; Black = decreasing pin number. Sideways = cross-track per adjacency.

---

## 3. Board Geometry

![Board Diagram](piece_coordinates_1.png)

### 3.1 Main Boards (static 4×4)
| Level | Ranks | Files | Corner Squares |
| --- | --- | --- | --- |
| `W` | 1–4 | a–d (subset of z–e) | `a1W`, `a4W`, `d1W`, `d4W` |
| `N` | 3–6 | a–d | `a3N`, `a6N`, `d3N`, `d6N` |
| `B` | 5–8 | a–d | `a5B`, `a8B`, `d5B`, `d8B` |

### 3.2 Attack Boards (2×2 at pins)
| Track | Pin | Files | Ranks | Squares (0° rotation ordering) |
| --- | --- | --- | --- | --- |
| QL | 1 | z,a | 0,1 | `z0QL1, a0QL1, z1QL1, a1QL1` |
| QL | 2 | z,a | 4,5 | `z4QL2, a4QL2, z5QL2, a5QL2` |
| QL | 3 | z,a | 2,3 | `z2QL3, a2QL3, z3QL3, a3QL3` |
| QL | 4 | z,a | 6,7 | `z6QL4, a6QL4, z7QL4, a7QL4` |
| QL | 5 | z,a | 4,5 | `z4QL5, a4QL5, z5QL5, a5QL5` |
| QL | 6 | z,a | 8,9 | `z8QL6, a8QL6, z9QL6, a9QL6` |
| KL | 1 | d,e | 0,1 | `d0KL1, e0KL1, d1KL1, e1KL1` |
| KL | 2 | d,e | 4,5 | `d4KL2, e4KL2, d5KL2, e5KL2` |
| KL | 3 | d,e | 2,3 | `d2KL3, e2KL3, d3KL3, e3KL3` |
| KL | 4 | d,e | 6,7 | `d6KL4, e6KL4, d7KL4, e7KL4` |
| KL | 5 | d,e | 4,5 | `d4KL5, e4KL5, d5KL5, e5KL5` |
| KL | 6 | d,e | 8,9 | `d8KL6, e8KL6, d9KL6, e9KL6` |

---

## 4. Initial Piece Placement (Meder Start)

![Meder Piece Placement Diagram](piece_coordinates_2.png)

### 4.1 White
- **Attack Board QL1 (files z,a; ranks 1,0)**  
  - Rank 1: Pawn `z1QL1`, Pawn `a1QL1`  
  - Rank 0: Rook `z0QL1`, Queen `a0QL1`
- **Attack Board KL1 (files d,e; ranks 1,0)**  
  - Rank 1: Pawn `d1KL1`, Pawn `e1KL1`  
  - Rank 0: King `d0KL1`, Rook `e0KL1`
- **Main Board W (files a–d; ranks 2,1)**  
  - Rank 2: Pawns on `a2W b2W c2W d2W`  
  - Rank 1: Knight `a1W`, Bishop `b1W`, Bishop `c1W`, Knight `d1W`

### 4.2 Black
- **Attack Board QL6 (files z,a; ranks 9,8)**  
  - Rank 9: Rook `z9QL6`, Queen `a9QL6`  
  - Rank 8: Pawn `z8QL6`, Pawn `a8QL6`
- **Attack Board KL6 (files d,e; ranks 9,8)**  
  - Rank 9: King `d9KL6`, Rook `e9KL6`  
  - Rank 8: Pawn `d8KL6`, Pawn `e8KL6`
- **Main Board B (files a–d; ranks 8,7)**  
  - Rank 8: Knight `a8B`, Bishop `b8B`, Bishop `c8B`, Knight `d8B`  
  - Rank 7: Pawns on `a7B b7B c7B d7B`

### JSON Reference
```
[
    { "type": "rook",   "color": "white", "file": "z", "rank": 0, "level": "QL1" },
    { "type": "queen",  "color": "white", "file": "a", "rank": 0, "level": "QL1" },
    { "type": "pawn",   "color": "white", "file": "z", "rank": 1, "level": "QL1" },
    { "type": "pawn",   "color": "white", "file": "a", "rank": 1, "level": "QL1" },
    { "type": "king",   "color": "white", "file": "d", "rank": 0, "level": "KL1" },
    { "type": "rook",   "color": "white", "file": "e", "rank": 0, "level": "KL1" },
    { "type": "pawn",   "color": "white", "file": "d", "rank": 1, "level": "KL1" },
    { "type": "pawn",   "color": "white", "file": "e", "rank": 1, "level": "KL1" },
    { "type": "knight", "color": "white", "file": "a", "rank": 1, "level": "W" },
    { "type": "bishop", "color": "white", "file": "b", "rank": 1, "level": "W" },
    { "type": "bishop", "color": "white", "file": "c", "rank": 1, "level": "W" },
    { "type": "knight", "color": "white", "file": "d", "rank": 1, "level": "W" },
    { "type": "pawn",   "color": "white", "file": "a", "rank": 2, "level": "W" },
    { "type": "pawn",   "color": "white", "file": "b", "rank": 2, "level": "W" },
    { "type": "pawn",   "color": "white", "file": "c", "rank": 2, "level": "W" },
    { "type": "pawn",   "color": "white", "file": "d", "rank": 2, "level": "W" },
    { "type": "rook",   "color": "black", "file": "z", "rank": 9, "level": "QL6" },
    { "type": "queen",  "color": "black", "file": "a", "rank": 9, "level": "QL6" },
    { "type": "pawn",   "color": "black", "file": "z", "rank": 8, "level": "QL6" },
    { "type": "pawn",   "color": "black", "file": "a", "rank": 8, "level": "QL6" },
    { "type": "king",   "color": "black", "file": "d", "rank": 9, "level": "KL6" },
    { "type": "rook",   "color": "black", "file": "e", "rank": 9, "level": "KL6" },
    { "type": "pawn",   "color": "black", "file": "d", "rank": 8, "level": "KL6" },
    { "type": "pawn",   "color": "black", "file": "e", "rank": 8, "level": "KL6" },
    { "type": "knight", "color": "black", "file": "a", "rank": 8, "level": "B" },
    { "type": "bishop", "color": "black", "file": "b", "rank": 8, "level": "B" },
    { "type": "bishop", "color": "black", "file": "c", "rank": 8, "level": "B" },
    { "type": "knight", "color": "black", "file": "d", "rank": 8, "level": "B" },
    { "type": "pawn",   "color": "black", "file": "a", "rank": 7, "level": "B" },
    { "type": "pawn",   "color": "black", "file": "b", "rank": 7, "level": "B" },
    { "type": "pawn",   "color": "black", "file": "c", "rank": 7, "level": "B" },
    { "type": "pawn",   "color": "black", "file": "d", "rank": 7, "level": "B" }
]
```

---

## 5. Pin Adjacency
### 5.1 Neighbor Lists (undirected)
- QL1: QL2, KL1, KL2
- QL2: QL1, QL3, KL2, KL3
- QL3: QL2, QL4, KL2, KL3, KL4
- QL4: QL3, QL5, KL3, KL4, KL5
- QL5: QL4, QL6, KL4, KL5
- QL6: QL5, KL5, KL6
- KL1: KL2, QL1, QL2
- KL2: KL1, KL3, QL2, QL3
- KL3: KL2, KL4, QL2, QL3, QL4
- KL4: KL3, KL5, QL3, QL4, QL5
- KL5: KL4, KL6, QL4, QL5
- KL6: KL5, QL5, QL6

### 5.2 Adjacency JSON (engine-ready)
```json
{
  "version": "tri-d-chess.pins.v2",
  "directionRules": {
    "whiteForward": "increasingPin",
    "blackForward": "decreasingPin"
  },
  "adjacency": {
    "QL": {
      "1": [{"track":"QL","pin":2},{"track":"KL","pin":1},{"track":"KL","pin":2}],
      "2": [{"track":"QL","pin":1},{"track":"QL","pin":3},{"track":"KL","pin":2},{"track":"KL","pin":3}],
      "3": [{"track":"QL","pin":2},{"track":"QL","pin":4},{"track":"KL","pin":2},{"track":"KL","pin":3},{"track":"KL","pin":4}],
      "4": [{"track":"QL","pin":3},{"track":"QL","pin":5},{"track":"KL","pin":3},{"track":"KL","pin":4},{"track":"KL","pin":5}],
      "5": [{"track":"QL","pin":4},{"track":"QL","pin":6},{"track":"KL","pin":4},{"track":"KL","pin":5}],
      "6": [{"track":"QL","pin":5},{"track":"KL","pin":5},{"track":"KL","pin":6}]
    },
    "KL": {
      "1": [{"track":"KL","pin":2},{"track":"QL","pin":1},{"track":"QL","pin":2}],
      "2": [{"track":"KL","pin":1},{"track":"KL","pin":3},{"track":"QL","pin":2},{"track":"QL","pin":3}],
      "3": [{"track":"KL","pin":2},{"track":"KL","pin":4},{"track":"QL","pin":2},{"track":"QL","pin":3},{"track":"QL","pin":4}],
      "4": [{"track":"KL","pin":3},{"track":"KL","pin":5},{"track":"QL","pin":3},{"track":"QL","pin":4},{"track":"QL","pin":5}],
      "5": [{"track":"KL","pin":4},{"track":"KL","pin":6},{"track":"QL","pin":4},{"track":"QL","pin":5}],
      "6": [{"track":"KL","pin":5},{"track":"QL","pin":5},{"track":"QL","pin":6}]
    }
  },
  "sanityChecks": {
    "neighborCounts": {
      "QL": {"1":3,"2":4,"3":5,"4":5,"5":4,"6":3},
      "KL": {"1":3,"2":4,"3":5,"4":5,"5":4,"6":3}
    }
  }
}
```

---

## 6. Ownership & Control
- **Pin ownership:** determined by board presence. If `whiteBoardPin === pin`, owner is White; if `blackBoardPin === pin`, owner is Black; else null.
- **Controller:** if a board is occupied, controller = passenger color; if empty, controller = board’s inherent color.
- **At most one board per pin per track.** Boards cannot leap or stack.
- **Direction:** forward is color-relative (White up-pin, Black down-pin).
- **Sideways:** cross-track adjacency per graph.

---

## 7. Activation Rules
### 7.1 Legality
- Destination pin must be adjacent (graph above) and unoccupied.
- **Direction constraint:**  
  - Empty board: forward/side/back allowed.  
  - Occupied board: forward or sideways only (no backward).
- Only the controller can activate.
- Move cannot expose own king (king safety post-move).
- Rotation can change to 0° or 180° as part of activation.

### 7.2 Execution Steps (engine)
1. Identify track state and from/to pins.
2. Validate adjacency, occupancy, direction, controller, king safety.
3. Choose rotation at destination.
4. If a passenger exists, compute arrival options (identity/rot180); pick one; remap passenger.
5. If passenger is pawn, set `movedByAB=true`; disable double-step/en passant.
6. Update track state (pin + rotation) and visibility (only 4 active instances).
7. Advance turn; record move history.

### 7.3 Direction Helpers (pseudocode)
```ts
function isForward(color: 'white'|'black', fromPin: number, toPin: number) {
  return color === 'white' ? toPin > fromPin : toPin < fromPin;
}
function isSideways(fromTrack: 'QL'|'KL', toTrack: 'QL'|'KL') {
  return fromTrack !== toTrack;
}
```

---

## 8. Arrival Mapping
- **Two options for any transported piece:**
  1. Identity `(x,y) -> (x,y)`
  2. Rotation `(x,y) -> (1-x, 1-y)`
- **Local indexing:** QL uses files `z,a`; KL uses `d,e`; y-axis is rank within the 2×2 (lowerRank/higherRank).
- **Engine JSON:**
```json
{
  "arrivalMapping": {
    "type": "twoOptions",
    "options": [
      {"name": "identity", "map": "local(x,y)->(x,y)"},
      {"name": "rot180",   "map": "local(x,y)->(1-x,1-y)"}
    ],
    "localIndexing": {
      "QL": {"xLabels": ["z","a"], "yLabels": ["lowerRank","higherRank"]},
      "KL": {"xLabels": ["d","e"], "yLabels": ["lowerRank","higherRank"]}
    }
  }
}
```

---

## 9. Castling
### 9.1 Rules Common to All Castles
- King/rook unmoved; both on attack boards.
- King not in check at start; king path and destination not attacked.
- Board(s) involved must be controlled by the player.
- No activation of involved board(s) this turn.
- Squares used must exist and be empty except for king/rook start.

### 9.2 Kingside (Single-Board Swap)
- Happens entirely on one attack board (QL or KL).
- King and rook swap squares within the 2×2.
- Example (White KL1): `K e0KL1`, `R d0KL1` → `K d0KL1`, `R e0KL1`.

### 9.3 Queenside (Bridge Across Boards)
- White: bridge between KL1 and QL1 on rank 0. Black: KL6 and QL6 on rank 9.
- King and rook must start on opposite boards, same back rank.
- After castle: king moves to opposite board’s back square; rook moves to king’s former square (cross-board exchange).
- King path can be modeled atomic or micro-step; all touched squares must be safe.
- Both boards must be controlled; neither may activate this turn.

### 9.4 Castling JSON (engine-ready)
```json
{
  "version": "tri-d-chess.castling.v4",
  "castling": {
    "location": "attackBoardsOnly",
    "modes": {
      "kingside": {
        "scope": "singleBoard",
        "eligibleTracks": ["QL","KL"],
        "conditions": {
          "sameBoard": true,
          "unmovedKing": true,
          "unmovedRook": true,
          "boardControlledByPlayer": true,
          "boardNotActivatingThisTurn": true,
          "kingNotInCheck": true,
          "kingPathSquaresNotAttacked": true,
          "destinationSquareNotAttacked": true,
          "squaresExistAndUnoccupied": true
        },
        "movement": {"type": "swapOnBoard"}
      },
      "queenside": {
        "scope": "bridgeBetweenBoards",
        "bridges": {
          "white": {"fromBoard": "KL1", "toBoard": "QL1", "rank": 0},
          "black": {"fromBoard": "KL6", "toBoard": "QL6", "rank": 9}
        },
        "conditions": {
          "boardsAreBridgePair": true,
          "bothBoardsControlledByPlayer": true,
          "unmovedKing": true,
          "unmovedRook": true,
          "neitherBoardActivatingThisTurn": true,
          "kingNotInCheck": true,
          "kingPathSquaresNotAttacked": true,
          "destinationSquareNotAttacked": true,
          "squaresExistAndUnoccupied": true
        },
        "movement": {"type": "crossBoardExchange"}
      }
    },
    "effects": {
      "setHasMovedFlags": ["king","rook"],
      "revokeCastlingRights": true
    }
  }
}
```

---

## 10. Pawn Rules (Transport, Promotion, Deferred Cases)
### 10.1 Transport Flag
- On activation carriage: `pawn.movedByAB = true`; pawn cannot double-step; cannot be en-passant captor or target.

### 10.2 Promotion — Furthest Rank by File
| File(s) | White Promotion Rank | Black Promotion Rank | Notes |
| --- | --- | --- | --- |
| b, c | 1 | 8 | Fixed |
| z, e | 0 | 9 | Requires promotion plane existence |
| a, d | 0 if corner overhang; else 1 | 9 if corner overhang; else 8 | Overhang = attack board at corner |

### 10.3 Deferred Promotion (Overhang)
- If a corner promotion square is blocked by an overhanging attack board: promotion may be deferred.
- When the overhang leaves, promotion is forced before any other move.
- If leaving the overhang would expose own king while promotion is pending, that board move is illegal until promotion resolves.

### 10.4 Promotion Rules JSON
```json
{
  "version": "tri-d-chess.pawn-promotion.v1",
  "promotion": {
    "trigger": "pawnReachesFurthestRank",
    "eligiblePieces": ["Q","R","B","N"],
    "replacementIsImmediate": true,
    "dynamicFurthestRank": {
      "rules": [
        {"files":["b","c"], "white":1, "black":8},
        {"files":["z","e"], "white":0, "black":9},
        {
          "files":["a","d"],
          "conditional": {
            "ifAttackBoardOverhangsCorner": {"white":0, "black":9},
            "else": {"white":1, "black":8}
          }
        }
      ]
    },
    "deferredPromotion": {
      "enabled": true,
      "triggerSquares": {
        "white": ["a8B","d8B"],
        "black": ["a1W","d1W"]
      },
      "resolution": {
        "event": "attackBoardLeavesOverhang",
        "action": "autoPromoteBeforeNextMove",
        "blockingRule": "ifLeavingBoardWouldExposeKingToCheck, delayMoveUntilPromotion"
      }
    },
    "forbiddenDuringActivation": true,
    "stateFlags": {
      "pawn.movedByAB": "true disables double-step and en passant"
    }
  }
}
```

---

## 11. Transport Flags & Side Effects
- `movedByAB`: set on any piece transported via activation (currently only pawn-specific effects).
- For pawns: disables double-step and en passant (as captor or target).
- For all pieces: `hasMoved` toggled when they move (including via transport).

---

## 12. Implementation Architecture
### 12.1 World Grid (precomputed)
- 3 main boards + 24 attack-board instances (12 per track: 6 pins × 2 rotations).
- Instances named `{Track}{Pin}:{Rotation}` (e.g., `QL5:180`).
- Squares store absolute world coordinates; no runtime coordinate math.

### 12.2 Visibility Toggle
- Only 4 attack instances visible at once (White/Black × QL/KL).
- Moving a board = hide old instance, show new instance; no spatial transforms.

### 12.3 Track State Interfaces (TS)
```ts
interface TrackState {
  track: 'QL' | 'KL';
  whiteBoardPin: number;   // 1-6
  blackBoardPin: number;   // 1-6
  whiteRotation: 0 | 180;
  blackRotation: 0 | 180;
  whitePassenger: Piece | null;
  blackPassenger: Piece | null;
}
interface GameState {
  world: ChessWorld;
  trackStates: { QL: TrackState; KL: TrackState };
  pieces: Piece[];
  currentTurn: 'white' | 'black';
  moveHistory: MoveRecord[];
  promotionPending?: PromotionState | null;
  deferredPromotions?: DeferredPromotion[];
}
```

### 12.4 World Builder Key Steps
1. Create 3 main boards (`W`, `N`, `B`) with squares.
2. Create 24 attack instances (2 tracks × 6 pins × 2 rotations).
3. Store in `ChessWorld.boards` and `ChessWorld.squares`.
4. Store pin positions and adjacency graph.

### 12.5 Board ID Resolution
- Pieces store `level` (`W/N/B` or instance ID).
- `resolveBoardId()` maps logical attack IDs to active instance for rendering/validation; main boards pass through unchanged.

### 12.6 Visibility Helpers
- `updateInstanceVisibility(world, trackStates)` sets visible instances from state.
- `setVisibleInstances(world, instanceIds)` hides all attack instances, then shows the chosen four.

---

## 13. Validation Flow
### 13.1 Activation Validation
1. Check adjacency (graph).
2. Check destination occupancy.
3. Direction: backward disallowed if occupied.
4. Controller: only controller may activate.
5. King safety post-move.
6. Rotation allowed only with ≤1 passenger (implicit via passenger cap).

### 13.2 Activation Execution
- Remap passenger via chosen arrival option; set `movedByAB` for pawns.
- Update track pin/rotation; update visibility; flip turn; record history.

### 13.3 Piece Move Validation
- Uses precomputed world; enforces vertical shadow (no pure vertical).
- For castling: uses castle validators (kingside/queenside rules above).
- For promotion: checks furthest rank + overhang; handles deferred/forced.
- All moves passed through king-safety simulation.

### 13.4 Pseudocode Snippet
```ts
function validateActivation(req, gameState) {
  if (!isAdjacent(req)) return E_ADJ;
  if (destOccupied(req)) return E_OCC;
  if (isOccupied(req) && isBackward(req)) return E_BACK;
  if (!isController(req)) return E_CTRL;
  if (exposesKing(req)) return E_KING;
  return OK;
}
```

---

## 14. Rendering Pipeline
- **Boards:** `BoardRenderer` iterates all boards; renders mains always; attack boards only if `isVisible`.
- **Pieces:** `Pieces3D` resolves board ID, builds square ID, looks up precomputed square, and renders at stored world coordinates plus z-offset.
- **No runtime transforms:** Positions and rotations are baked into instances.
- **UI overlays:** arrival options, pin markers, castle destinations, promotion overlay.

---

## 15. State Management
- **Store contents:** world, pieces, trackStates, attackBoardStates (derived), currentTurn, move history, selection, arrival options, castle destinations, promotion pending/deferred, check/mate status, undo snapshots.
- **Key actions:** `selectBoard`, `setArrivalSelection`, `moveAttackBoard` (validate+execute), `selectSquare`, `movePiece`, `executeCastle`, `initiatePromotion`, `executePromotion`, `checkForcedPromotions`, `undoMove`, `resetGame`.
- **Persistence:** save/load/export/import via persistence layer; schemas validated (Zod).

---

## 16. Testing Strategy
- **World creation:** 27 boards total; 12 instances per track; correct pin rank offsets; attack boards start invisible until visibility set.
- **Visibility:** only four active instances visible after applying trackStates.
- **Adjacency/activation:** adjacency correctness; backward disallow for occupied boards; occupancy; controller; king safety.
- **Arrival mapping:** identity/rotation for all quadrants; correct coordinates.
- **Castling:** kingside swap; queenside bridge; attack-free path/destination; control; no activation same turn.
- **Promotion:** dynamic furthest ranks; deferred and forced resolution; transported-pawn restrictions on double-step/en passant.
- **Check detection:** moves filtered through simulated positions; attack-board states honored.

---

## 17. Engine Invariants
| Category | Rule |
| --- | --- |
| Board occupancy | ≤1 board per pin per track |
| Pin ownership | Derived from track state |
| Controller | Passenger color if occupied; else inherent board color |
| Cross-track adjacency | As JSON; symmetric |
| Rotation math | None at runtime (baked) |
| Arrival options | Identity + 180° rotation |
| Pawn after transport | `movedByAB=true`; no double-step; no en passant |
| Castling scope | Attack boards only; queenside crosses QL/KL bridge |
| Promotion | Geometry-dependent; deferred overhang; forced on clear |
| King safety | Validated after every move/activation/castle |

---

## 18. Reference JSON Blocks
### 18.1 Pin Adjacency — see Section 5.2 (copied in tests/engine)
### 18.2 Arrival Mapping — see Section 8
### 18.3 Castling — see Section 9.4
### 18.4 Promotion — see Section 10.4

---

## 19. Worked Examples
### 19.1 Pawn Transport (QL track)
```json
{
  "track": "QL",
  "boardColor": "white",
  "fromPin": 2,
  "toPin": 5,
  "passenger": { "color": "white", "kind": "P", "square": "z4QL2" },
  "arrivalChoice": "rot180",
  "result": {
    "destinations": ["z4QL5", "a5QL5"],
    "chosen": "a5QL5",
    "ownershipAfter": { "QL5": "white", "QL6": "black" },
    "flags": {
      "movedByAB": true,
      "doubleStepAvailable": false,
      "enPassantEligible": false
    }
  }
}
```

### 19.2 Rook Transport (KL track)
```json
{
  "track": "KL",
  "boardColor": "white",
  "fromPin": 5,
  "toPin": 6,
  "passenger": { "color": "white", "kind": "R", "square": "d5KL5" },
  "arrivalChoice": "identity",
  "result": {
    "destinations": ["d5KL6", "e8KL6"],
    "chosen": "d5KL6",
    "ownershipAfter": { "KL6": "white", "KL1": "black" },
    "flags": { "movedByAB": true }
  }
}
```

### 19.3 Castling Queenside (Bridge, White)
```json
{
  "color": "white",
  "king": "e0KL1",
  "rook": "a0QL1",
  "before": { "KL1": "white", "QL1": "white" },
  "after": {
    "king": "a0QL1",
    "rook": "e0KL1",
    "hasMovedFlags": { "king": true, "rook": true }
  },
  "constraintsMet": {
    "control": true,
    "unmoved": true,
    "pathSafe": true,
    "noActivationThisTurn": true
  }
}
```

### 19.4 Deferred Promotion Resolution
```json
{
  "piece": "a8B (white pawn)",
  "overhang": "QL6 black board present",
  "state": "deferredPromotionPending",
  "event": "black moves QL6 away",
  "action": "autoPromoteBeforeNextMove",
  "legalCheck": "cannot move other pieces until promotion resolves"
}
```

---

## 20. Glossary
- **Attack Board (AB):** 2×2 mobile board on QL/KL pins.
- **Track:** QL or KL line of pins.
- **Pin:** Fixed position (1–6) where an attack board can dock.
- **Instance:** Pre-created board at a pin with a fixed rotation.
- **Controller:** Color that can activate a board (passenger color if occupied).
- **Overhang:** Attack board covering a corner promotion square.
- **Arrival Choice:** Identity or 180° rotation mapping on destination board.
- **Bridge (Castling):** Special queenside castle across QL/KL back-rank pair.
- **Deferred Promotion:** Promotion delayed due to overhang; forced when cleared.

---

## 21. Data Schemas & Types
### 21.1 Core Types (TypeScript-style)
```ts
type Color = 'white' | 'black';
type Track = 'QL' | 'KL';

interface Piece {
  id: string;
  color: Color;
  kind: 'K' | 'Q' | 'R' | 'B' | 'N' | 'P';
  file: number;
  rank: number;
  level: string;     // 'W' | 'N' | 'B' | attack instanceId (e.g., "QL3:180")
  hasMoved: boolean;
  movedByAB?: boolean;
  deferredPromotion?: DeferredPromotion | null;
}

interface BoardInstance {
  instanceId: string; // e.g., "QL2:0"
  track: Track;
  pin: number;        // 1–6
  type: 'main' | 'attack';
  rotation: 0 | 180;
  files: number[];    // file indices
  ranks: number[];    // rank indices
  centerX: number;
  centerY: number;
  centerZ: number;
  size: { width: number; height: number };
  isVisible: boolean;
  isAccessible: boolean;
}

interface WorldSquare {
  id: string;        // e.g., "a2W" or "0-1-QL1:0"
  boardId: string;   // board or instance id
  file: number;
  rank: number;
  worldX: number;
  worldY: number;
  worldZ: number;
  color: 'light' | 'dark';
}

interface TrackState {
  track: Track;
  whiteBoardPin: number;
  blackBoardPin: number;
  whiteRotation: 0 | 180;
  blackRotation: 0 | 180;
  whitePassenger: Piece | null;
  blackPassenger: Piece | null;
}

interface ChessWorld {
  boards: Map<string, BoardInstance>;
  squares: Map<string, WorldSquare>;
  pins: Map<string, PinPosition>;
  adjacencyGraph: PinAdjacencyGraph;
}

interface MoveRecord {
  type: 'move' | 'activation' | 'castle' | 'promotion';
  pieceId?: string;
  track?: Track;
  color?: Color;
  from?: number | string;
  to?: number | string;
  rotation?: 0 | 180;
  arrivalChoice?: 'identity' | 'rotation';
  castleType?: 'kingside' | 'queenside';
  promotionChoice?: 'Q' | 'R' | 'B' | 'N';
}
```

### 21.2 Promotion State
```ts
interface PromotionState {
  pawnId: string;
  targetSquare: string;
  required: boolean;  // forced vs optional (when reached)
}

interface DeferredPromotion {
  pieceId: string;
  square: { file: number; rank: number; level: string };
  blockingTrack: Track;
  blockingPin: number;
}
```

---

## 22. Coordinate Helpers
- `fileToWorldX(file: number): number` → converts file index to world X.
- `rankToWorldY(rank: number): number` → converts rank index to world Y.
- `fileToString(file: number): string` → `0=z, 1=a, 2=b, 3=c, 4=d, 5=e`.
- `stringToFile(str: string): number` → inverse of above.
- `createSquareId(file, rank, boardId): string` → e.g., `a2W` or `0-1-QL1:0`.
- `parseSquareId(id): { file, rank, boardId }` → inverse.
- **Vertical shadow:** diagonal-only vertical movement; no pure vertical slides between levels.

```ts
export function createSquareId(file: number, rank: number, boardId: string) {
  const fileStr = fileToString(file);
  return `${fileStr}${rank}${boardId}`;
}

export function resolveBoardId(level: string, attackBoardStates?: AttackBoardStates) {
  // Mains: passthrough. Attack boards: map logical ID to active instance.
}
```

---

## 23. Engine APIs & Key Functions
- `createChessWorld()` — builds 3 mains + 24 attack instances + pins + adjacency.
- `updateInstanceVisibility(world, trackStates)` — hides all attack instances, shows active four.
- `setVisibleInstances(world, ids)` — low-level visibility helper.
- `makeInstanceId(track, pin, rotation)` / `parseInstanceId(id)` — instance ID helpers.
- `getArrivalOptions(req, passenger, gameState)` — returns identity/rot180 destinations.
- `validateActivation(req, gameState)` — adjacency, occupancy, direction, controller, king safety.
- `executeActivation(req, gameState, arrivalChoice)` — remap passenger, set flags, update track state + visibility + turn.
- `validateCastleKingside(req, gameState)` / `validateCastleQueenside(req, gameState)` — enforce castling rules.
- `checkForcedPromotions(gameState)` — resolves deferred promotions when overhang leaves.
- `getLegalMoves(piece, world, pieces, trackStates)` — piece rules, ignores check.
- `getLegalMovesAvoidingCheck(piece, world, pieces, trackStates)` — filters by king safety.
- `isInCheck(color, world, pieces, trackStates)` — check detection honoring active instances.

```ts
export function validateActivation(request: ActivationRequest, gameState: GameState) {
  // 1) adjacency 2) occupancy 3) direction 4) controller 5) king safety
}

export function executeActivation(request: ActivationRequest, gameState: GameState, arrivalChoice: 'identity'|'rotation') {
  // remap passenger, set movedByAB for pawns, update pins/rotations, set visibility, flip turn
}
```

---

## 24. UI and UX Flows
- **Board activation flow:** select board → eligible pins highlighted (adjacent, unoccupied, direction-legal) → choose pin + rotation → arrival options shown if passenger → confirm.
- **Piece move flow:** select square → legal moves highlighted → castle destinations included if legal → choose destination → resolve promotion if needed → update state/turn.
- **Castling UI:** shows kingside/queenside targets on attack boards; disabled if board activated this turn.
- **Promotion UI:** modal/overlay when pawn reaches furthest rank; forced prompt when deferred promotion becomes available.
- **Deferred promotion indicator:** ring/marker on pawn; blocks other moves until resolved when overhang clears.
- **Undo/redo:** snapshot-based; restores world, pieces, trackStates, visibility, promotion queues.
- **Debug overlays:** pin markers, instance visibility debug, world grid visualizer.

---

## 25. Persistence & Save/Load
- **Schema:** stores pieces (with `level`, `hasMoved`, `movedByAB`), trackStates (pins/rotations/passengers), promotion queues, move history, current turn, attackBoardStates (derived or stored), schema version.
- **Key requirements:** must persist rotation (0/180), pin positions, passengers, `movedByAB`, `hasMoved`, promotion pending/deferred, current turn.
- **Import/export:** JSON validated via Zod schemas; rejects unknown schema versions.
- **Sample save fragment:**
```json
{
  "schemaVersion": "v3",
  "currentTurn": "white",
  "trackStates": {
    "QL": {"whiteBoardPin":1,"blackBoardPin":6,"whiteRotation":0,"blackRotation":0,"whitePassenger":null,"blackPassenger":null},
    "KL": {"whiteBoardPin":1,"blackBoardPin":6,"whiteRotation":0,"blackRotation":0,"whitePassenger":null,"blackPassenger":null}
  },
  "pieces": [
    {"id":"WK","color":"white","kind":"K","file":4,"rank":0,"level":"KL1:0","hasMoved":false},
    {"id":"WPa2","color":"white","kind":"P","file":1,"rank":2,"level":"W","hasMoved":false}
  ],
  "promotionPending": null,
  "deferredPromotions": []
}
```

---

## 26. Debugging & Instrumentation
- **WorldGridVisualizer:** renders wireframes for every square (main + attack); use for geometry validation.
- **Debug flags:** show all instances, highlight active instances, log coordinate maps.
- **Pin markers:** visualize eligible pins during activation.
- **Console logger:** intercepts logs to `console-output.log` for deterministic captures.
- **Troubleshooting tips:**
  - If pieces disappear: verify `resolveBoardId` is mapping logical to active instances.
  - If arrival squares are wrong: check rotation chosen and local `(x,y)` mapping.
  - If promotions don’t trigger: verify furthest-rank computation and overhang state.

---

## 27. Edge Cases Checklist
- Castling forbidden if board activated this turn.
- Queenside castle only across KL1↔QL1 (White) or KL6↔QL6 (Black); king/rook must be on opposite boards, back rank.
- Occupied board cannot move backward; empty boards can.
- Activation cannot capture other boards; pin must be vacant.
- Arrival cannot land on friendly piece; capture allowed on enemy.
- Transported pawn: no double-step, no en passant (either side).
- Promotion plane missing (z/e files) because board moved away → pawn cannot enter rank 0/9; promotion recalculates.
- Deferred promotion must resolve before other moves once overhang leaves.
- King safety must be rechecked after activation and after arrival choice.

---

## 28. Reference Tests (Examples)
```ts
describe('world creation', () => {
  it('creates 27 boards (3 main + 24 attack instances)', () => {
    const world = createChessWorld();
    expect(world.boards.size).toBe(27);
  });
});

describe('activation validation', () => {
  it('rejects backward move when occupied', () => {
    const gs = makeGameWithPassenger({ track: 'QL', color: 'white', pin: 3 });
    const res = validateActivation({ track: 'QL', color: 'white', toPin: 2, rotation: 0 }, gs);
    expect(res.valid).toBe(false);
  });
});

describe('arrival mapping', () => {
  it('rot180 swaps quadrants', () => {
    const from = createMockBoard('QL2:0', 0, 4);
    const to = createMockBoard('QL5:0', 0, 4);
    const res = calculateArrivalCoordinates({ file: 0, rank: 4 }, from, to, 'rotation');
    expect(res).toEqual({ file: 1, rank: 5 });
  });
});

describe('promotion geometry', () => {
  it('a-file uses rank0 when overhang present', () => {
    const gs = gameWithOverhang('QL', 6, 'black');
    expect(getFurthestRank(1, 'white', gs)).toBe(0);
  });
});
```

---

## 29. Migration Notes & Compatibility
- Instance count is 24 total (12 per track). Any prior “48 total” text is incorrect.
- Board IDs are instance-based (`QL{pin}:{rotation}`) instead of moving spatial boards.
- Piece `level` must store instance ID for attack boards; main boards remain `W/N/B`.
- No runtime coordinate mutation; all world positions are precomputed and read-only.
- Vertical shadow replaces any prior pure-vertical allowance (none permitted).
- Cross-track adjacency is symmetric and matches the JSON graph above.

---

## 30. Board Footprints & Pin Diagram
### 30.1 Main Board Footprint (files a–d, ranks vary by level)
```
   files: a b c d
rank ↑
    4 ┌───────────┐
    3 │           │
    2 │           │
    1 └───────────┘
        a b c d → file
```

### 30.2 Attack Board Footprint (2×2)
```
files: z a   or   d e
rank ↑
  y1 ┌───┬───┐   squares: (0,1) (1,1)
  y0 └───┴───┘            (0,0) (1,0)
      x0  x1 → file
```

### 30.3 Pin Rank Layout (relative)
```
Pin 6: ranks 8-9
Pin 5: ranks 4-5
Pin 4: ranks 6-7
Pin 3: ranks 2-3
Pin 2: ranks 4-5
Pin 1: ranks 0-1
```

---

## 31. Arrival Quadrant Map
### 31.1 Local Coordinates (2×2)
- Local `(x,y)` in `{0,1} × {0,1}` with `(0,0)` = lower-left of the 2×2 in 0° rotation.
- Identity keeps `(x,y)`; rotation flips both axes: `(1-x, 1-y)`.

### 31.2 QL Track Examples (files z/a)
| From Square | Local (x,y) | Identity Dest | Rot180 Dest |
| --- | --- | --- | --- |
| `z4QL2` | (0,0) | `z4` on dest | `a5` on dest |
| `a5QL2` | (1,1) | `a5` on dest | `z4` on dest |
| `z5QL2` | (0,1) | `z5` on dest | `a4` on dest |
| `a4QL2` | (1,0) | `a4` on dest | `z5` on dest |

### 31.3 KL Track Examples (files d/e)
| From Square | Local (x,y) | Identity Dest | Rot180 Dest |
| --- | --- | --- | --- |
| `d0KL1` | (0,0) | `d` lower rank | `e` higher rank |
| `e1KL1` | (1,1) | `e` higher rank | `d` lower rank |
| `d1KL1` | (0,1) | `d` higher rank | `e` lower rank |
| `e0KL1` | (1,0) | `e` lower rank | `d` higher rank |

### 31.4 Code Helper (deterministic mapping)
```ts
function calculateArrivalCoordinates(
  piece: { file: number; rank: number },
  fromBoard: BoardInstance,
  toBoard: BoardInstance,
  arrivalChoice: 'identity' | 'rotation'
) {
  const localX = piece.file - fromBoard.files[0];
  const localY = piece.rank - fromBoard.ranks[0];
  const targetLocalX = arrivalChoice === 'identity' ? localX : 1 - localX;
  const targetLocalY = arrivalChoice === 'identity' ? localY : 1 - localY;
  return {
    file: toBoard.files[0] + targetLocalX,
    rank: toBoard.ranks[0] + targetLocalY
  };
}
```

---

## 32. Sample Move Walkthroughs
### 32.1 Activation with Arrival Choice
1. White selects QL board (pin 2, rotation 0) carrying a pawn on `z4QL2`.
2. UI highlights eligible pins: QL1, QL3, KL2, KL3 (adjacent and unoccupied).
3. Player chooses QL5 (forward jump allowed via adjacency; pin is vacant).
4. Chooses rotation 0 at destination.
5. Arrival options shown: identity `z4QL5`, rot180 `a5QL5`; player picks rot180.
6. Pawn lands on `a5QL5`, sets `movedByAB=true`; board now at pin 5; visibility updates to `QL5:0`.
7. Turn flips; move history records activation + arrival choice.

### 32.2 Queenside Castling (White)
1. Preconditions: King on `e0KL1`, rook on `a0QL1`; both unmoved; both boards controlled by White; no activation this turn.
2. Validator checks king not in check; path/destination squares not attacked (atomic or micro-step).
3. Execute: king → `a0QL1`; rook → `e0KL1`; both set `hasMoved=true`; castling rights revoked.
4. Visibility unchanged (boards do not move); turn flips.

### 32.3 Deferred Promotion Clearing
1. White pawn sits at `a8B` with Black QL6 overhanging (promotion deferred).
2. Black activates QL6 away from pin 6.
3. `checkForcedPromotions` detects pending deferred promotion now unblocked.
4. Before any other move, promotion UI forces White to choose `Q/R/B/N`.
5. Pawn is replaced on `a8B`; game continues with promotion resolved.

### 32.4 Check Detection with Attack Boards
1. Attack board movement changes adjacency of threats (e.g., rook transported to attack board edge).
2. `isInCheck` resolves each piece’s active instance via `resolveBoardId`.
3. Legal moves filtered by `getLegalMovesAvoidingCheck`; any move/activation leaving king in check is removed.

---

## 33. Implementation Snippets (Expanded)
### 33.1 World Creation Skeleton
```ts
export function createChessWorld(): ChessWorld {
  const boards = new Map<string, BoardInstance>();
  const squares = new Map<string, WorldSquare>();
  const pins = new Map(Object.entries(PIN_POSITIONS));
  const adjacencyGraph = PIN_ADJACENCY;

  // Main boards
  const mains = [
    createMainBoard('W', [1,2,3,4], [1,2,3,4], Z_WHITE_MAIN),
    createMainBoard('N', [1,2,3,4], [3,4,5,6], Z_NEUTRAL_MAIN),
    createMainBoard('B', [1,2,3,4], [5,6,7,8], Z_BLACK_MAIN),
  ];
  mains.forEach(({ board, squares: sq }) => {
    boards.set(board.instanceId, board);
    sq.forEach(s => squares.set(s.id, s));
  });

  // Attack instances
  for (const track of ['QL','KL'] as const) {
    for (let pin = 1; pin <= 6; pin++) {
      for (const rotation of [0,180] as const) {
        const inst = createAttackBoardInstance(track, pin, rotation);
        boards.set(inst.board.instanceId, inst.board);
        inst.squares.forEach(s => squares.set(s.id, s));
      }
    }
  }

  return { boards, squares, pins, adjacencyGraph };
}
```

### 33.2 Visibility Update
```ts
function updateInstanceVisibility(world: ChessWorld, trackStates: TrackStates) {
  // Hide all attack boards
  world.boards.forEach(board => {
    if (board.type === 'attack') {
      board.isVisible = false;
      board.isAccessible = false;
    }
  });
  // Show four active instances (white/black × QL/KL)
  (['QL','KL'] as Track[]).forEach(track => {
    const state = trackStates[track];
    const wId = `${track}${state.whiteBoardPin}:${state.whiteRotation}`;
    const bId = `${track}${state.blackBoardPin}:${state.blackRotation}`;
    [wId, bId].forEach(id => {
      const board = world.boards.get(id);
      if (board) {
        board.isVisible = true;
        board.isAccessible = true;
      }
    });
  });
}
```

### 33.3 Promotion Check Helper
```ts
function getFurthestRank(file: number, color: Color, gameState: GameState): number {
  const fileChar = fileToString(file);
  if (fileChar === 'b' || fileChar === 'c') return color === 'white' ? 1 : 8;
  if (fileChar === 'z' || fileChar === 'e') {
    const target = color === 'white' ? 0 : 9;
    const track = fileChar === 'z' ? 'QL' : 'KL';
    const pin = color === 'white' ? 1 : 6;
    const ts = gameState.trackStates[track];
    const boardPresent = color === 'white' ? ts.whiteBoardPin === pin : ts.blackBoardPin === pin;
    return boardPresent ? target : (color === 'white' ? 1 : 8);
  }
  if (fileChar === 'a' || fileChar === 'd') {
    const track = fileChar === 'a' ? 'QL' : 'KL';
    const cornerPin = color === 'white' ? 6 : 1;
    const ts = gameState.trackStates[track];
    const overhang = color === 'white' ? ts.blackBoardPin === cornerPin : ts.whiteBoardPin === cornerPin;
    return overhang ? (color === 'white' ? 0 : 9) : (color === 'white' ? 1 : 8);
  }
  throw new Error('Invalid file');
}
```

### 33.4 Check Detection Hook (simplified)
```ts
function isSquareAttacked(target, byColor, world, pieces, trackStates) {
  // Resolve attacker positions to active instances
  for (const p of pieces) {
    if (p.color !== byColor) continue;
    const legal = getLegalMoves(p, world, pieces, trackStates); // ignores check on attacker color
    if (legal.includes(target)) return true;
  }
  return false;
}
```
