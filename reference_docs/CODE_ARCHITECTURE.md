# Code Architecture Reference

**Project:** Open Tri-Dimensional Chess  
**Purpose:** Comprehensive architectural documentation for AI agents and developers  
**Last Updated:** March 2026

## Table of Contents

1. [System Overview](#system-overview)
2. [Core Architecture Principles](#core-architecture-principles)
3. [Directory Structure](#directory-structure)
4. [Data Flow Architecture](#data-flow-architecture)
5. [Core Systems Deep Dive](#core-systems-deep-dive)
6. [File-by-File Reference](#file-by-file-reference)
7. [Key Functions Reference](#key-functions-reference)
8. [State Management](#state-management)
9. [Rendering Pipeline](#rendering-pipeline)
10. [Move Validation System](#move-validation-system)
11. [Attack Board Movement System](#attack-board-movement-system)
12. [Testing Strategy](#testing-strategy)
13. [Common Patterns](#common-patterns)
14. [Troubleshooting Guide](#troubleshooting-guide)

---

## System Overview

### What This Application Does

This is a web-based implementation of **Tri-Dimensional Chess** (Raumschach), a 3D chess variant played on seven boards arranged vertically:
- 3 static main boards (White's Board, Neutral Board, Black's Board)
- 4 movable attack boards (2 per player: Queen's Line and King's Line)

The game implements the revised Meder coordinate system using a **visibility-based architecture** where attack board instances are pre-created at all possible positions and toggled on/off to simulate movement.

### Technology Stack

- **Frontend Framework:** React 19.2.0 + TypeScript 5.9.3
- **3D Rendering:** Three.js 0.169.0 via @react-three/fiber 9.1.0 and @react-three/drei 9.114.3
- **State Management:** Zustand 5.0.0
- **Animation:** GSAP 3.13.0
- **Build Tool:** Vite 7.1.7
- **Testing:** Vitest 2.1.4 + Playwright 1.56.0
- **Validation:** Zod 3.23.8

### Key Design Decisions

1. **Pre-Computed Coordinate System:** All spatial coordinates are calculated once at initialization and stored in a `ChessWorld` object
2. **Visibility-Toggle Attack Boards:** Instead of moving 3D objects, we pre-create 24 attack board instances (6 pins × 2 tracks × 2 rotations) and toggle visibility
3. **Validation-First Approach:** Coordinate system validation is mandatory before game logic implementation
4. **Single Source of Truth:** Components read pre-computed world coordinates; runtime math is limited to UI anchoring, not game logic

---

## Core Architecture Principles

### 1. World Grid System: The Foundation


**The World Grid System is the absolute foundation of this codebase.** Every component, every calculation, every rendering decision stems from this pre-computed coordinate system.

**Core Concept:** At initialization, `createChessWorld()` computes ALL square positions for ALL boards (including 48 attack board instances) and stores them in a `ChessWorld` object. Components NEVER calculate positions at runtime; they ONLY read from this single source of truth.

**Why This Matters:** A previous implementation failed due to "unsolvable coordinate bugs" where different parts of the code calculated positions differently. This architecture ensures coordinates are computed ONCE, in ONE place, and validated BEFORE any game logic runs.

### 2. Visibility-Based Attack Board System

Instead of moving attack boards in 3D space (which causes complex coordinate updates), we use a visibility-toggle system:

**Pre-Creation:**
- 12 Queen's Line instances (QL1:0, QL1:180, ..., QL6:0, QL6:180)
- 12 King's Line instances (KL1:0, KL1:180, ..., KL6:0, KL6:180)
- Total: 24 attack board instances

**Runtime Visibility:**
- Only 4 instances are visible at any time (White QL, White KL, Black QL, Black KL)
- Moving a board = hiding old instance + showing new instance
- No 3D transforms, no coordinate recalculation

**Benefits:**
- Predictable coordinates (all pre-computed)
- Simple state management (just track which instance is active)
- No coordinate bugs from runtime calculations
- Efficient rendering (only 4 visible out of 48)

### 3. Track-Based Organization

The system models the physical reality of attack board tracks:

**Two Tracks:**
- Queen's Line (QL): Left side, files z/a
- King's Line (KL): Right side, files d/e

**Six Pins Per Track:**
- QL1-QL6 (Queen's Line pins 1-6)
- KL1-KL6 (King's Line pins 1-6)

**Two Boards Per Track:**
- Each track has one White board and one Black board
- Boards move between pins on their track
- Cross-track movement is allowed (QL ↔ KL at same pin number)

### 4. Type Safety and Validation

**TypeScript:** Strict type checking throughout
**Zod Schemas:** Runtime validation for persistence
**Test-Driven:** Coordinate validation tests must pass before game logic
**LSP Tools:** Use language server for type exploration

---

## Directory Structure

```
src/
├── engine/                          # Core game logic (no React)
│   ├── world/                       # World Grid System
│   │   ├── types.ts                 # WorldSquare, BoardLayout, ChessWorld, pins/adjacency
│   │   ├── worldBuilder.ts          # createChessWorld() – 3 mains + 24 attack instances
│   │   ├── coordinates.ts           # file/rank → world coords, square ID helpers
│   │   ├── coordinatesTransform.ts  # Arrival options/rotations for passengers
│   │   ├── pinPositions.ts          # Pin definitions (z-heights driven by THEME)
│   │   ├── attackBoardAdjacency.ts  # Neighbor graph, direction classification, instance helpers
│   │   ├── ownership.ts             # Pin ownership/controller helpers
│   │   ├── visibility.ts            # updateInstanceVisibility(), setVisibleInstances()
│   │   ├── worldMutation.ts         # Attack board validation/execution
│   │   └── __tests__/               # World/visibility/activation tests
│   ├── validation/                  # Piece/board move validation
│   │   ├── moveValidator.ts         # getLegalMoves() entry
│   │   ├── pieceMovement.ts         # Per-piece rules with 3D constraints
│   │   ├── pathValidation.ts        # Path blocking, vertical shadows
│   │   ├── checkDetection.ts        # Check/stalemate detection (uses attackBoardStates)
│   │   ├── castleValidator.ts       # Castling legality on attack boards
│   │   ├── promotionRules.ts        # Geometry-dependent promotions
│   │   ├── types.ts                 # Validation interfaces/TrackStates
│   │   └── __tests__/               # Validation suite (promotion, castle, transport, etc.)
│   ├── initialSetup.ts              # createInitialPieces()
│   └── types.ts                     # Shared engine types
│
├── store/                           # State management (Zustand)
│   ├── gameStore.ts                 # Main state/actions, snapshots/undo, arrival/castle/promotion
│   ├── cameraStore.ts               # Camera view presets
│   └── cameraDebugStore.ts          # Live camera inspector
│
├── components/                      # React UI
│   ├── Board3D/                     # Three.js rendering
│   │   ├── Board3D.tsx              # Canvas, lighting, camera controller
│   │   ├── BoardRenderer.tsx        # Renders boards, pins, selectors
│   │   ├── Pieces3D.tsx             # Renders GLTF pieces using resolveBoardId()
│   │   └── __tests__/               # Scenegraph tests
│   ├── UI/                          # LCARS overlays & controls
│   │   ├── CameraControls.tsx, GameStatus.tsx, MoveHistory.tsx
│   │   ├── AttackBoardControls.tsx, ArrivalOverlay.tsx
│   │   ├── PromotionOverlay.tsx, SaveLoadManager.tsx
│   │   ├── RulesButton.tsx, RulesOverlay.tsx, Lcars.tsx, lcars.css
│   │   └── supporting CSS/assets
│   └── Debug/                       # Visual debug tools
│       └── WorldGridVisualizer.tsx
│
├── content/                         # Rich text content
│   └── rulesContent.tsx             # Rules sections consumed by RulesOverlay
│
├── config/                          # Theming & assets
│   ├── theme.ts                     # Visual theme, board spacing, camera presets
│   ├── lcarsTheme.ts                # LCARS palette/spacing/z-index
│   └── assets.ts                    # CDN/local asset resolver
│
├── persistence/                     # Save/load
│   ├── GamePersistence.ts           # Interface
│   ├── localStoragePersistence.ts   # Local implementation + seed saves
│   ├── schema.ts                    # Zod schemas (note: payload evolving)
│   └── utils.ts                     # ID/time helpers
│
├── utils/                           # Utilities
│   ├── resolveBoardId.ts            # Board level → active instance mapper
│   ├── debugFlags.ts                # Runtime debug toggles
│   ├── debugLogger.ts               # World logging helper
│   └── consoleLogger.ts             # Console interception → console-output.log
│
├── test/                            # Test utilities
│   ├── setup.ts                     # Vitest setup
│   ├── threeTestUtils.tsx           # Three.js testing helpers
│   └── storeFixtures.ts             # Fixtures
│
├── App.tsx, main.tsx, index.css, App.css
└── assets/                          # Static assets (e.g., react.svg)

reference_docs/                      # Design + rules references
├── NEW_WORLD_STRUCTURE.md           # Authoritative geometry requirements
├── REVISED_MEDER_COORDINATE_SYSTEM.md
├── ATTACK_BOARD_RULES.md
├── ATTACKING_ATTACK_BOARD_DEBUG_PLAN.md
└── CODE_ARCHITECTURE.md             # This file
```

---

## Data Flow Architecture

Understanding how data flows through the application is critical to working with the codebase effectively.

### Application Initialization

```
main.tsx (initConsoleLogger)
  ↓
App.tsx (Board3D + LCARS overlays)
  ↓
useGameStore bootstrap
  ↓
createChessWorld() ← THE CRITICAL FUNCTION
  ↓
setVisibleInstances() with initial attackBoardStates (4 instances visible)
  ↓
createInitialPieces() - 32 pieces at starting positions
  ↓
Track/pin state derived (trackStates) + undo snapshot buffer seeded
  ↓
Game ready for interaction
```

### Piece Movement Flow

```
User clicks square
  ↓
selectSquare(squareId)
  ↓
Find piece at square → getValidMovesForSquare()
  ↓
getLegalMovesAvoidingCheck(piece, world, pieces, attackBoardStates, trackStates)
  ↓
For each potential move:
  - getLegalMoves() → validates piece-specific rules
  - simulateMove() → check if king safe
  ↓
Highlight valid moves
  ↓
User clicks destination
  ↓
If destination is a castle target → executeCastle()
Else movePiece(piece, toFile, toRank, toLevel)
  ↓
Update pieces array, promotion detection (immediate or deferred)
  ↓
Check/checkmate/stalemate
  ↓
Switch turn, re-render
```

### Attack Board Activation Flow

```
User selects attack board → selectBoard(boardId)
  ↓
User clicks pin location → setArrivalSelection(toPinId)
  ↓
Calculate arrival options:
  getArrivalOptions() → returns 2 choices (identity, rot180)
  ↓
Show ArrivalOverlay
  ↓
User selects choice → moveAttackBoard(boardId, toPinId, arrivalChoice)
  ↓
validateActivation() - turn control, passengers ≤1, adjacency (incl. forward-to-next-level), occupancy, shadows, king safety
  ↓
executeActivation() - remap passengers, update positions, compute activeInstanceId
  ↓
setVisibleInstances() - hide old, show new instance
  ↓
Update attackBoardStates/trackStates, snapshot, turn flip, forced promotions check
  ↓
Re-render scene
```

---

## Core Systems Deep Dive

### World Grid System Details

**File: `src/engine/world/worldBuilder.ts`**

The `createChessWorld()` function is the foundation. It creates 27 board instances:
- 3 main boards (WL, NL, BL)
- 24 attack board instances (QL1:0, QL1:180, ..., KL6:180)

Each board has 4-16 squares, each with pre-computed `worldX`, `worldY`, `worldZ` coordinates.

**Key insight:** This function is called ONCE. Coordinates never change after initialization. Z-heights come from `pinPositions.ts`, which is driven by `THEME.boardSpacing`.

**File: `src/engine/world/coordinates.ts`**

```typescript
export function fileToWorldX(file: number): number {
  return file * BOARD_SPACING; // BOARD_SPACING = 2.1 (SQUARE_SIZE 2.0 + GAP 0.1)
}

export function rankToWorldY(rank: number): number {
  return rank * BOARD_SPACING;
}
```

These functions convert game coordinates (file 0-5, rank 0-9) to Three.js world coordinates. They are ONLY called during world creation (components read stored `worldX/Y/Z`).

**File: `src/engine/world/visibility.ts`**

Two helpers:
- `updateInstanceVisibility(world, trackStates)` – derives the four visible instances from trackStates (used at bootstrap/reset).
- `setVisibleInstances(world, instanceIds)` – hides all attack instances, then enables the provided instance IDs (used during runtime updates driven by `attackBoardStates`).

### State Management Details

**File: `src/store/gameStore.ts`**

The Zustand store manages:
- Geometry/state: `world`, `attackBoardPositions` (board → pin), `attackBoardStates` (board → active instance ID), derived `trackStates`
- Gameplay: `pieces`, `currentTurn`, `attackBoardActivatedThisTurn`, `moveHistory`, undo snapshots
- UI: `selectedSquareId`, `highlightedSquareIds`, `selectedBoardId`, `interactionMode`, `arrivalOptions`, `selectedToPinId`, `castleDestinations`, `errorMessage`
- Promotions: `promotionPending`, `deferredPromotions`

Key actions: `selectSquare`, `movePiece`, `moveAttackBoard` (validate/execute + `setVisibleInstances`), `setArrivalSelection`/`clearArrivalSelection`, `executeCastle`, promotion helpers, `undoMove`, `resetGame`, persistence (`save/load/delete/export/import`).

**Critical function: `resolveBoardId()`** (in `src/utils/resolveBoardId.ts`)
- Maps stored board IDs (`WQL`, `WKL`, `BQL`, `BKL`) to the active instance ID using `attackBoardStates`; main boards return unchanged.

### Move Validation System Details

**File: `src/engine/validation/moveValidator.ts`**

`getLegalMoves(piece, world, pieces, attackBoardStates?, trackStates?)` iterates every square in the world and delegates to `validateMoveForPiece()`. `resolveBoardId()` is used to line up piece-level IDs with active instances, and `trackStates` gate geometry rules (e.g., vertical shadows, promotion planes).

**File: `src/engine/validation/checkDetection.ts`**

`getLegalMovesAvoidingCheck(piece, world, pieces, attackBoardStates?, trackStates?)` filters `getLegalMoves` through simulated moves + `isInCheck`. All check detection uses resolved instance IDs so attack-board motion is honored.

**File: `src/engine/validation/castleValidator.ts`**
- Validates three castle types (`kingside-ql`, `kingside-kl`, `queenside`), enforces turn, check-free path, attack board not moved this turn, controller, and board positioning/rotation.

**File: `src/engine/validation/promotionRules.ts`**
- Geometry-aware promotion ranks (outer files need opponent board at edge; corners depend on overhang). Supports deferred and forced promotions, uses `trackStates` + `attackBoardStates` to find the correct promotion plane.

### Rendering Pipeline Details

**File: `src/components/Board3D/BoardRenderer.tsx`**

Renders every `BoardLayout` in the world; `SingleBoard` checks `board.type === 'main' || board.isVisible` before drawing attack boards. Adds platform meshes, pin markers (eligibility derived from `canMoveBoard`), selector discs for attack boards, and square meshes with castle-destination highlights.

**File: `src/components/Board3D/Pieces3D.tsx`**

Resolves each piece's board to an active instance via `resolveBoardId`, builds the square ID, and looks up the `WorldSquare`. GLTF models (from `/models/chess/${THEME.pieces.modelSet}` via `getAssetUrl`) are cloned, re-tinted, and placed at `[worldX, worldY, worldZ + THEME.pieces.zOffset]`. Deferred promotions render a ring indicator above the piece. Model assets are preloaded via `useGLTF.preload`.

---

## File-by-File Reference

This section provides a comprehensive reference for every important file in the codebase.

### Engine Files

#### `src/engine/world/types.ts`
**Purpose:** Core TypeScript interfaces for the World Grid System  
**Key Exports:**
- `WorldSquare` - Represents a single square with game coordinates (file, rank, level) and 3D coordinates (worldX, worldY, worldZ)
- `BoardLayout` - Represents a board with center position, size, rotation, and visibility flags
- `ChessWorld` - The complete coordinate system (boards Map, squares Map, pins Map, adjacencyGraph)
- `PinPosition` - Pin definition with fileOffset, rankOffset, zHeight, adjacentPins
- `PinAdjacencyGraph` - Graph structure for pin neighbor relationships

**Critical for:** Understanding the data structures that underpin the entire system

#### `src/engine/world/worldBuilder.ts`
**Purpose:** Creates the entire World Grid System at initialization  
**Key Function:** `createChessWorld(): ChessWorld`  
**What it does:**
1. Creates 3 main boards (WL, NL, BL) with 48 total squares
2. Creates 24 attack board instances (12 pins × 2 rotations per track × 2 tracks) with 96 total squares
3. Returns complete ChessWorld with all coordinates pre-computed

**Critical for:** Understanding how the coordinate system is built

**Helper Functions:**
- `createMainBoard()` - Creates one main board with squares
- `createAttackBoardInstance()` - Creates one attack board instance at a specific pin/rotation

#### `src/engine/world/coordinates.ts`
**Purpose:** Coordinate transformation functions (INITIALIZATION ONLY)  
**Key Exports:**
- `fileToWorldX(file: number): number` - Converts file (0-5) to X coordinate
- `rankToWorldY(rank: number): number` - Converts rank (0-9) to Y coordinate
- `fileToString(file: number): string` - Converts file number to letter (z,a,b,c,d,e)
- `stringToFile(fileStr: string): number` - Converts file letter to number
- `createSquareId(file, rank, boardId): string` - Builds square ID like 'a2W'
- `parseSquareId(squareId): { file, rank, boardId }` - Parses square ID

**Critical Rule:** `fileToWorldX()` and `rankToWorldY()` are ONLY called during world creation, never in components

#### `src/engine/world/coordinatesTransform.ts`
**Purpose:** Arrival choice logic for attack board passengers  
**Key Exports:**
- `getArrivalOptions()` - Returns two arrival destinations (identity and rot180)
- `calculateArrivalCoordinates()` - Calculates arrival coordinates for a choice
- `translatePassenger()` - Simple translation (no rotation)
- `rotatePassenger180()` - 180° rotation transformation

**Used by:** Attack board activation flow when passenger needs to choose landing position

#### `src/engine/world/pinPositions.ts`
**Purpose:** Defines all 12 pin positions  
**Key Exports:**
- `PIN_POSITIONS` - Record of all 12 pin definitions
- `Z_WHITE_MAIN`, `Z_NEUTRAL_MAIN`, `Z_BLACK_MAIN` - Z-height constants
- `ATTACK_OFFSET` - How much attack boards float above main boards
- `getInitialPinPositions()` - Returns starting positions { WQL: 'QL1', WKL: 'KL1', BQL: 'QL6', BKL: 'KL6' }

**Critical for:** Understanding pin placement and initial setup

#### `src/engine/world/attackBoardAdjacency.ts`
**Purpose:** Pin neighbor graph and direction classification  
**Key Exports:**
- `ATTACK_BOARD_ADJACENCY` - Flat adjacency list (legacy)
- `PIN_ADJACENCY` - Structured adjacency graph by track
- `classifyDirection(fromPinId, toPinId, controller)` - Returns 'forward', 'backward', or 'side'
- `getPinLevel(pinId)` - Returns pin level (1-6)
- `makeInstanceId(track, pin, rotation)` - Builds instance ID like 'QL1:0'
- `parseInstanceId(id)` - Parses instance ID to components

**Used by:** Attack board validation to check adjacency and direction

#### `src/engine/world/visibility.ts`
**Purpose:** Manages which attack board instances are visible  
**Key Exports:**
- `updateInstanceVisibility(world, trackStates)` - Legacy helper that derives visible instances from trackStates (bootstrap/reset)
- `setVisibleInstances(world, instanceIds)` - Runtime helper that hides all attack instances then shows the provided instance IDs
- `showAllAttackInstances(world)` - Shows all instances (debug)
- `TrackStates` interface - Pin/rotation structure

#### `src/engine/world/worldMutation.ts`
**Purpose:** Attack board movement validation and execution  
**Key Exports:**
- `validateActivation(context): BoardMoveValidation` - Validates turn, passenger count, adjacency (including forward-to-next-level), occupancy, vertical shadow, king safety
- `executeActivation(context): ActivationResult` - Executes move, remaps passengers (rotation optional), returns updated positions + activeInstanceId
- `validateBoardMove()` / `executeBoardMove()` - Lower-level helpers used internally

#### `src/engine/world/ownership.ts`
**Purpose:** Pin ownership and controller helper functions  
**Key Exports:**
- `getPinOwner(pinId, positions)` - Returns 'white', 'black', or null
- `getBoardController(boardId)` - Returns board's inherent color
- `getAdjacentPins(pinId)` - Returns array of adjacent pin IDs
- `isAdjacent(pinA, pinB)` - Boolean adjacency check
- `getVacantPins(fromPinId, positions)` - Returns unoccupied adjacent pins
- `deriveInstanceIdForBoard()` - Builds instance ID from board/pin/rotation

**Used by:** Attack board UI and validation

#### `src/engine/validation/checkDetection.ts`
**Purpose:** Check, checkmate, and stalemate detection  
**Key Exports:**
- `isInCheck(color, world, pieces, attackBoardStates?, trackStates?): boolean`
- `isCheckmate`, `isStalemate` with the same parameters
- `getLegalMovesAvoidingCheck(piece, world, pieces, attackBoardStates?, trackStates?)`
- `isSquareAttacked(square, byColor, world, pieces, attackBoardStates?, trackStates?)`

**Used by:** Game state updates and move validation

#### `src/engine/validation/moveValidator.ts`
**Purpose:** Main move validation entry point  
**Key Exports:**
- `getLegalMoves(piece, world, pieces, attackBoardStates?, trackStates?): string[]` - All legal moves (ignoring check)
- Internal: `validateMoveForPiece(context)` - Delegates to piece-specific validators

**Flow:** Iterates all squares, calls piece-specific validator, returns legal square IDs

#### `src/engine/validation/pieceMovement.ts`
**Purpose:** Piece-specific movement rules  
**Key Exports:**
- `validatePawnMove(context): MoveResult`
- `validateRookMove(context): MoveResult`
- `validateKnightMove(context): MoveResult`
- `validateBishopMove(context): MoveResult`
- `validateQueenMove(context): MoveResult`
- `validateKingMove(context): MoveResult`

**Each returns:** `{ valid: boolean, reason?: string }`

#### `src/engine/validation/pathValidation.ts`
**Purpose:** Path blocking and vertical shadow validation  
**Key Exports:**
- Path blocking functions for sliding pieces
- Vertical shadow rule enforcement
- Knight exception handling
- Instance-to-board mapping for vertical shadow checks

#### `src/engine/initialSetup.ts`
**Purpose:** Creates starting piece positions  
**Key Export:** `createInitialPieces(): Piece[]`  
**Returns:** Array of 32 pieces at starting positions

### Store Files

#### `src/store/gameStore.ts`
**Purpose:** Main Zustand state store (largest file)  
**Key State:**
- `world`, `pieces`, `attackBoardPositions`, `attackBoardStates`, derived `trackStates`
- Turn/flow: `currentTurn`, `attackBoardActivatedThisTurn`, `isCheck`, `isCheckmate`, `isStalemate`, `gameOver`, `winner`
- UI: `selectedSquareId`, `highlightedSquareIds`, `selectedBoardId`, `arrivalOptions`, `selectedToPinId`, `castleDestinations`, `errorMessage`
- History: `moveHistory`, internal snapshots for undo
- Promotions: `promotionPending`, `deferredPromotions`

**Key Actions:**
- `selectSquare`, `movePiece`, `undoMove`, `resetGame`
- `selectBoard`, `setArrivalSelection`/`clearArrivalSelection`, `moveAttackBoard`, `rotateAttackBoard`
- `getValidMovesForSquare` (populates castle destinations), `executeCastle`
- Promotion helpers (`initiatePromotion`, `executePromotion`, `checkForcedPromotions`)
- Persistence: `saveCurrentGame`, `loadGameById`, `deleteGameById`, `exportGameById`, `importGameFromJson`

**Critical for:** Understanding how state flows through the application

#### `src/store/cameraStore.ts`
**Purpose:** Camera view presets  
**State:** `currentView: 'default' | 'top' | 'side' | 'front'`  
**Action:** `setCameraView(view)`

### Component Files

#### `src/components/Board3D/Board3D.tsx`
**Purpose:** Three.js canvas setup  
**Renders:**
- Canvas with camera and lighting
- CameraController (GSAP animations)
- BoardRenderer (all boards)
- Pieces3D (all pieces)

**Key:** Sets up the 3D environment

#### `src/components/Board3D/BoardRenderer.tsx`
**Purpose:** Renders all boards  
**Key Logic:**
- Iterates `world.boards.values()`
- Renders if `board.type === 'main'` OR `board.isVisible`
- Creates platform mesh, selector disk, pin markers, square meshes
- Handles click events for square and board selection

**Pattern:** Reads coordinates from `BoardLayout` and `WorldSquare`, never calculates

#### `src/components/Board3D/Pieces3D.tsx`
**Purpose:** Renders all pieces  
**Key Logic:**
1. Resolve `piece.level` to instance ID via `resolveBoardId()`
2. Build square ID: `${fileToString(piece.file)}${piece.rank}${boardId}`
3. Look up square in `world.squares`
4. Render at `[square.worldX, square.worldY, square.worldZ + 0.5]`

**Critical function:** `resolveBoardId()` - maps 'WQL' to 'QL1:0'

#### `src/components/UI/` files
- `GameStatus.tsx` - Turn, check, checkmate display
- `MoveHistory.tsx` - Move list with notation
- `CameraControls.tsx` - Camera preset buttons
- `AttackBoardControls.tsx` - Attack board selection UI
- `ArrivalOverlay.tsx` - Arrival choice selection modal
- `SaveLoadManager.tsx` - Game save/load UI
- `RailPins.tsx` - Pin visualization helpers

#### `src/components/Debug/WorldGridVisualizer.tsx`
**Purpose:** Visual coordinate validation tool  
**Renders:** Wireframe boxes and labels for all squares  
**Usage:** Enable in Board3D.tsx for Phase 3 validation

### Utility Files

#### `src/utils/resolveBoardId.ts`
**Purpose:** Maps piece.level to active instance ID  
**Key Function:** `resolveBoardId(level, attackBoardStates): string`  
**Logic:**
- If main board ('W', 'N', 'B'): return as-is
- If attack board ('WQL', 'WKL', 'BQL', 'BKL'): look up active instance ID

**Critical for:** Rendering pieces on attack boards

#### `src/utils/debugLogger.ts`
**Purpose:** Debug logging for coordinates  
**Key Function:** `logWorldCoordinates(world)` - Outputs all board and square positions

### Configuration Files

#### `src/config/theme.ts`
**Purpose:** Visual theme configuration  
**Exports:** `THEME` object with:
- `squares` - Colors, sizes, opacity
- `platforms` - Board platform colors
- `pieces` - Piece colors, material properties
- `lighting` - Ambient and directional light settings
- `camera` - Default position and FOV
- `cameraPresets` - Named camera positions
- `scene` - Background colors

### Persistence Files

#### `src/persistence/GamePersistence.ts`
**Purpose:** Abstract persistence interface

#### `src/persistence/localStoragePersistence.ts`
**Purpose:** LocalStorage implementation  
**Methods:** `saveGame()`, `loadGame()`, `deleteGame()`, `exportGame()`, `importGame()`

#### `src/persistence/schema.ts`
**Purpose:** Zod schemas for validation  
**Exports:** `SCHEMA_VERSION`, game state schemas

---

## Key Functions Reference

This section provides detailed reference for the most important functions.

### World Creation Functions

#### `createChessWorld(): ChessWorld`
**File:** `src/engine/world/worldBuilder.ts`  
**Called:** Once at initialization  
**Returns:** Complete ChessWorld with 27 boards and 100+ squares  
**Side effects:** None (pure function)  
**Time complexity:** O(n) where n = number of squares (~150)

**Implementation:**
```typescript
export function createChessWorld(): ChessWorld {
  const boards = new Map<string, BoardLayout>();
  const squares = new Map<string, WorldSquare>();
  const pins = new Map(Object.entries(PIN_POSITIONS));
  const adjacencyGraph = PIN_ADJACENCY;
  
  // Create 3 main boards
  const mainWhite = createMainBoard('WL', 'W', [1,2,3,4], [1,2,3,4], Z_WHITE_MAIN);
  const mainNeutral = createMainBoard('NL', 'N', [1,2,3,4], [3,4,5,6], Z_NEUTRAL_MAIN);
  const mainBlack = createMainBoard('BL', 'B', [1,2,3,4], [5,6,7,8], Z_BLACK_MAIN);
  
  boards.set('WL', mainWhite.board);
  boards.set('NL', mainNeutral.board);
  boards.set('BL', mainBlack.board);
  
  mainWhite.squares.forEach(sq => squares.set(sq.id, sq));
  mainNeutral.squares.forEach(sq => squares.set(sq.id, sq));
  mainBlack.squares.forEach(sq => squares.set(sq.id, sq));
  
  // Create 24 attack board instances (2 tracks × 6 pins × 2 rotations)
  for (const track of ['QL', 'KL']) {
    for (let pin = 1; pin <= 6; pin++) {
      for (const rotation of [0, 180]) {
        const instance = createAttackBoardInstance(track, pin, rotation);
        boards.set(instance.board.id, instance.board);
        instance.squares.forEach(sq => squares.set(sq.id, sq));
      }
    }
  }
  
  return { boards, squares, pins, adjacencyGraph };
}
```

#### `fileToWorldX(file: number): number`
**File:** `src/engine/world/coordinates.ts`  
**Purpose:** Converts file (0-5) to Three.js X coordinate  
**Called by:** `createChessWorld()` only  
**Formula:** `file * BOARD_SPACING` where `BOARD_SPACING = 2.1`

**Examples:**
- file 0 (z) → 0.0
- file 1 (a) → 2.1
- file 2 (b) → 4.2
- file 3 (c) → 6.3
- file 4 (d) → 8.4
- file 5 (e) → 10.5

#### `rankToWorldY(rank: number): number`
**File:** `src/engine/world/coordinates.ts`  
**Purpose:** Converts rank (0-9) to Three.js Y coordinate  
**Called by:** `createChessWorld()` only  
**Formula:** `rank * BOARD_SPACING`

**Examples:**
- rank 0 → 0.0
- rank 1 → 2.1
- rank 9 → 18.9

### Visibility Management Functions

#### `updateInstanceVisibility(world: ChessWorld, trackStates: TrackStates): void`
**File:** `src/engine/world/visibility.ts`  
**Purpose:** Updates which attack board instances are visible  
**Called:** After every attack board activation  
**Side effects:** Mutates `board.isVisible` and `board.isAccessible` flags  
**Time complexity:** O(n) where n = number of boards (27)

**Algorithm:**
1. Hide all attack board instances
2. Show White QL instance based on `trackStates.QL.whiteBoardPin` and `trackStates.QL.whiteRotation`
3. Show White KL instance
4. Show Black QL instance
5. Show Black KL instance

### Attack Board Functions

#### `validateActivation(context: ActivationContext): BoardMoveValidation`
**File:** `src/engine/world/worldMutation.ts`  
**Purpose:** Validates attack board activation  
**Returns:** `{ isValid: boolean, reason?: string }`  
**Time complexity:** O(p) where p = number of pieces

**Validation checks (in order):**
1. **Rotation check** - Can only rotate with ≤1 piece
2. **Adjacency check** - Destination must be adjacent to source
3. **Direction check** - Can't move backward if occupied (forward = increasing pin for White, decreasing for Black)
4. **Occupancy check** - Destination not occupied by another board
5. **Vertical shadow check** - No pieces blocking at same file/rank
6. **King safety check** - Move doesn't expose king (TODO)

#### `executeActivation(context: ActivationContext): ActivationResult`
**File:** `src/engine/world/worldMutation.ts`  
**Purpose:** Executes attack board activation and remaps pieces  
**Returns:** `{ updatedPieces, updatedPositions, activeInstanceId }`  
**Time complexity:** O(p) where p = number of pieces

**Algorithm:**
1. Calculate file and rank offsets based on pin positions
2. Identify passenger pieces
3. Remap each passenger:
   - If identity mapping: add offsets
   - If rot180 mapping: invert relative position then add offsets
4. Set `movedByAB = true` for pawn passengers
5. Update board position record
6. Calculate new activeInstanceId

#### `getArrivalOptions(...): Array<{ choice, file, rank }>`
**File:** `src/engine/world/coordinatesTransform.ts`  
**Purpose:** Calculates two arrival options for passenger  
**Returns:** Array with 2 elements (identity and rot180 mappings)  
**Parameters:**
- `track: 'QL' | 'KL'`
- `fromPin: number`
- `toPin: number`
- `fromRotation: 0 | 180`
- `toRotation: 0 | 180`
- `localFile: number` (0 or 1, relative to attack board)
- `localRank: number` (0 or 1)

### Move Validation Functions

#### `getLegalMoves(piece: Piece, world: ChessWorld, pieces: Piece[]): string[]`
**File:** `src/engine/validation/moveValidator.ts`  
**Purpose:** Returns all legal moves for a piece (ignoring check)  
**Returns:** Array of square IDs  
**Time complexity:** O(s × v) where s = squares, v = validation complexity

**Algorithm:**
1. Get piece's current square
2. Iterate all squares in world
3. For each square, call `validateMoveForPiece()`
4. If valid, add square ID to results
5. Return results

#### `getLegalMovesAvoidingCheck(piece: Piece, world: ChessWorld, pieces: Piece[]): string[]`
**File:** `src/engine/validation/checkDetection.ts`  
**Purpose:** Returns legal moves that don't leave king in check  
**Returns:** Array of square IDs  
**Time complexity:** O(s × v × c) where c = check detection complexity

**Algorithm:**
1. Get all legal moves (ignoring check)
2. For each move:
   - Simulate the move
   - Check if player's king is in check
   - If not in check, include in results
3. Return results

#### `isInCheck(color: 'white'|'black', world: ChessWorld, pieces: Piece[]): boolean`
**File:** `src/engine/validation/checkDetection.ts`  
**Purpose:** Determines if a color is in check  
**Time complexity:** O(p × s) where p = opponent pieces, s = squares

**Algorithm:**
1. Find king of specified color
2. Get king's square
3. For each opponent piece:
   - Get legal moves for that piece
   - If king's square is in legal moves, return true
4. Return false

### Rendering Functions

#### `resolveBoardId(level: string, attackBoardStates?: AttackBoardStates): string`
**File:** `src/utils/resolveBoardId.ts`  
**Purpose:** Maps piece.level to active instance ID  
**Returns:** Board ID or instance ID  
**Critical for:** Rendering pieces on attack boards

**Logic:**
- If level is 'W', 'N', or 'B': return unchanged (main board)
- If level is 'WQL', 'WKL', 'BQL', or 'BKL': look up active instance ID from attackBoardStates
- Return instance ID like 'QL1:0'

**Example:**
```typescript
// Piece on White's attack board (Queen's Line)
piece.level = 'WQL';
attackBoardStates.WQL.activeInstanceId = 'QL3:180';
resolveBoardId('WQL', attackBoardStates); // Returns 'QL3:180'

// Piece on main board
piece.level = 'W';
resolveBoardId('W', attackBoardStates); // Returns 'W'
```

### State Management Functions

#### `selectSquare(squareId: string): void`
**File:** `src/store/gameStore.ts`  
**Purpose:** Handles square selection, highlights legal moves (including castle destinations), and dispatches moves.

#### `movePiece(piece: Piece, toFile: number, toRank: number, toLevel: string): void`
**File:** `src/store/gameStore.ts`  
**Purpose:** Executes a piece move, captures, promotion checks (immediate or deferred), snapshots for undo, flips turn, and recomputes check/checkmate/stalemate.

#### `moveAttackBoard(boardId: string, toPinId: string, rotate?: boolean, arrivalChoice?: ArrivalChoice): void`
**File:** `src/store/gameStore.ts`  
**Purpose:** Executes attack board activation with validation, remaps passengers, updates attackBoardPositions/attackBoardStates, derives trackStates, applies visibility via `setVisibleInstances`, snapshots, flips turn, and triggers forced-promotion checks.

#### `executeCastle(castleType)`
Handles castle execution (king/rook swap on attack boards), updates history, flips turn, and re-evaluates check/checkmate/stalemate.

---

## Attack Board Movement System

The attack board system is complex but follows a clear pattern.

### Validation (worldMutation.ts)

Validation steps:
1. Turn control: the board's controller (owner or passenger color) must match `currentTurn`.
2. Rotation limit: rotating with >1 passenger is illegal.
3. Passenger count: >1 passenger blocks any move.
4. Adjacency: must move to an adjacent pin or a forward-to-next-level pin on the same track (one main-board level away, rank distance ≤ 4).
5. Direction when occupied: passengers cannot move backward (or sideways that is effectively backward).
6. Occupancy: destination pin cannot contain another attack board.
7. Vertical shadow: if passengers exist, destination squares cannot be vertically blocked by pieces at the same file/rank (ignoring knights).
8. King safety: simulate board move (with rotation if chosen) and reject if it leaves that king in check.

### Execution (worldMutation.ts)

Execution:
- Uses `executeBoardMove` to translate passengers by pin offsets; applies `rotatePassenger180` when `rotate` or arrivalChoice=`rot180`.
- Marks passenger pawns with `movedByAB`.
- Computes `activeInstanceId` from the destination pin's track (cross-track moves supported) and chosen rotation.
- `moveAttackBoard` then updates `attackBoardStates`/`trackStates`, calls `setVisibleInstances` with the four active instances, snapshots for undo, flips turn, and re-runs game-state + forced-promotion checks.

---

## Common Patterns

### Pattern: Reading Square Coordinates

**CORRECT:**
```typescript
const square = world.squares.get(squareId);
const worldX = square.worldX;
const worldY = square.worldY;
const worldZ = square.worldZ;
```

**Note:** Game logic should not re-derive coordinates; use stored `WorldSquare` data. UI helpers (e.g., pin markers) can use `fileToWorldX/rankToWorldY` for positioning non-square UI elements.

### Pattern: Building Square IDs

```typescript
import { fileToString } from './coordinates';

// Format: {file}{rank}{boardId}
const squareId = `${fileToString(piece.file)}${piece.rank}${boardId}`;
// Example: 'a2W', 'z1QL1:0', 'e9KL6:180'
```

### Pattern: Resolving Attack Board Instances

```typescript
const boardId = resolveBoardId(piece.level, attackBoardStates);
// piece.level = 'WQL' → boardId = 'QL1:0' (or whatever pin White's QL board is at)
// piece.level = 'W' → boardId = 'W' (main boards pass through unchanged)
```

---

## Testing Strategy

### Unit Tests

Location: `src/engine/world/__tests__/`, `src/engine/validation/__tests__/`

**Critical tests:**
- World geometry: `coordinateValidation.test.ts`, `worldBuilder.test.ts`, `pieceCoordinates.test.ts`, `instanceVisibility.test.ts`, `attackBoardZPositioning.test.ts`
- Activation: `activationValidation.test.ts`, `activation.execute.test.ts`, `boardMovement.test.ts`, `undoRedoAttackBoards.test.ts`, `arrivalOptions.test.ts`
- Movement rules: `moveValidation.test.ts`, `pathValidation.test.ts`, `pawnTransportSemantics.test.ts`, `verticalShadowAttackBoard.test.ts`, `kingAttackBoardMovement.test.ts`
- Rules: `checkDetection.test.ts`, `castleValidator.test.ts`, `promotionRules.test.ts`, `bishopColorRules.test.ts`

Run: `npm test`

### Visual Validation

Enable `WorldGridVisualizer` in `Board3D.tsx` to see:
- All boards with labels
- Coordinate values
- Rank continuity verification

This is a **Phase 3 requirement** - must be visually verified before game logic.

---

## Troubleshooting Guide

### Issue: Piece Not Rendering

**Cause:** Square not found in world.squares

**Debug:**
```typescript
const boardId = resolveBoardId(piece.level, attackBoardStates);
console.log('Board ID:', boardId);

const squareId = `${fileToString(piece.file)}${piece.rank}${boardId}`;
console.log('Square ID:', squareId);

const square = world.squares.get(squareId);
console.log('Square found:', !!square);
```

**Solution:** Ensure `attackBoardStates` has correct `activeInstanceId` for the board.

### Issue: Attack Board Won't Move

**Cause:** Validation failure

**Debug:**
```typescript
const validation = validateActivation(context);
console.log('Validation result:', validation);

const adjacentPins = getAdjacentPins(fromPinId);
console.log('Adjacent pins:', adjacentPins);
console.log('Is destination adjacent?', adjacentPins.includes(toPinId));
```

**Common causes:**
- Destination not adjacent (or not forward-to-next-level)
- Controller/turn mismatch
- Multiple passengers or backward/sideways move while occupied
- Vertical shadow blocking
- Destination occupied by another board

### Issue: Coordinates Wrong

**Cause:** Component calculating positions instead of reading from world

**Solution:** Gameplay code should read `WorldSquare.worldX/Y/Z` via stored squares. Reserve `fileToWorldX()`/`rankToWorldY()` for UI anchoring (pins, selectors), not piece placement logic.

---

## Summary

This codebase is built on a **pre-computed coordinate system** using the **World Grid architecture**. The most critical concept to understand is that ALL coordinates are calculated ONCE at initialization by `createChessWorld()` and stored in a `ChessWorld` object that components read from.

### The Three Pillars

1. **World Grid System** (`src/engine/world/`) - Pre-computed coordinates for all 27 board instances (3 main + 24 attack)
2. **Visibility-Toggle Architecture** - Attack boards don't move; we toggle visibility between pre-created instances
3. **Track-Based State Management** - `attackBoardStates`/`attackBoardPositions` drive visibility; `trackStates` is derived for geometry/validation

### The Golden Rules

1. **Use pre-computed coordinates** for gameplay; only use coordinate helpers for UI anchoring (pins, selectors).
2. **Always use resolveBoardId()** when targeting attack boards so you hit the active instance.
3. **Keep attackBoardStates/visibility in sync** – rely on `setVisibleInstances`/`attackBoardStates`, not ad-hoc flags.
4. **Keep validation suites green** – world geometry, activation, promotion, and castle tests must stay passing.

### Critical Entry Points

- **Initialization:** `main.tsx` (initConsoleLogger) → `useGameStore` → `createChessWorld()` → `setVisibleInstances()`
- **Piece Movement:** `selectSquare()` → `getLegalMovesAvoidingCheck()` → `movePiece()` (promotion/castle handled in-store)
- **Attack Board Activation:** `selectBoard()` → `setArrivalSelection()` → `moveAttackBoard()` (validate/execute + `setVisibleInstances`)
- **Rendering:** `Board3D` → `BoardRenderer` + `Pieces3D` (read from ChessWorld + resolveBoardId)

### Most Important Files

1. **`src/engine/world/worldBuilder.ts`** - Creates the entire coordinate system (THE FOUNDATION)
2. **`src/engine/world/types.ts`** - Core interfaces (WorldSquare, BoardLayout, ChessWorld)
3. **`src/store/gameStore.ts`** - Runtime state and actions
4. **`src/engine/world/worldMutation.ts`** - Attack board movement logic
5. **`src/components/Board3D/BoardRenderer.tsx`** - Board rendering
6. **`src/components/Board3D/Pieces3D.tsx`** - Piece rendering
7. **`src/utils/resolveBoardId.ts`** - Maps piece level to instance ID

### Common Tasks

**Add a new feature:**
1. Read this document to understand architecture
2. Check if coordinate system needs changes (unlikely)
3. Add validation logic in `src/engine/validation/`
4. Add UI components in `src/components/UI/`
5. Test thoroughly

**Debug coordinate issues:**
1. Enable `WorldGridVisualizer` in `Board3D.tsx`
2. Run `logWorldCoordinates(world)` in console
3. Verify square IDs match expectations
4. Check `resolveBoardId()` mapping

**Modify attack board behavior:**
1. Review `src/engine/world/worldMutation.ts`
2. Update validation functions
3. Update execution functions
4. Test with all pin positions

For detailed information on any system, refer to the specific sections above or consult `reference_docs/NEW_WORLD_STRUCTURE.md` for the authoritative implementation requirements.
