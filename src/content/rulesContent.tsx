import React from 'react';

export interface RuleSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

// ============================================================================
// SECTION 1: INTRODUCTION & QUICK START
// ============================================================================

const IntroductionContent = (
  <>
    <h2>Welcome to 3D Tri-Dimensional Chess</h2>
    
    <h3>Game Overview</h3>
    <p>
      3D Tri-Dimensional Chess is a variant of chess played across multiple levels in true
      three-dimensional space. Popularized by <em>Star Trek</em> and codified by Franz Joseph
      and later by Jens Meder, this game extends classical chess into a vertical dimension
      with movable 2×2 "attack boards" that create dynamic pathways between levels.
    </p>

    <h3>Objective</h3>
    <p>
      Like traditional chess, the goal is to <strong>checkmate</strong> your opponent's king.
      This means placing the enemy king in a position where it is under attack (in "check")
      and has no legal move to escape capture.
    </p>

    <h3>What Makes This Unique</h3>
    <ul>
      <li><strong>Three Main Boards:</strong> White (W), Neutral (N), and Black (B) levels stacked vertically</li>
      <li><strong>Movable Attack Boards:</strong> Twelve 2×2 boards that can be repositioned during play</li>
      <li><strong>3D Movement:</strong> Pieces can move across ranks, files, AND between levels</li>
      <li><strong>Dynamic Board Ownership:</strong> Control of attack boards shifts based on position</li>
      <li><strong>Strategic Depth:</strong> Vertical tactics, cross-level attacks, and board positioning</li>
    </ul>

    <h3>Getting Started</h3>
    
    <h4>Camera Controls (Top Left)</h4>
    <ul>
      <li><strong>View Buttons:</strong> Click "Top", "Side", or "Front" to change your viewing angle</li>
      <li><strong>Orbit:</strong> Click and drag to rotate the camera around the board</li>
      <li><strong>Zoom:</strong> Scroll the mouse wheel to zoom in and out</li>
      <li><strong>Pan:</strong> Right-click and drag to shift the view</li>
    </ul>

    <h4>Basic Interaction</h4>
    <ul>
      <li><strong>Select a Piece:</strong> Click on any of your pieces to see its legal moves</li>
      <li><strong>Move:</strong> Click on a highlighted destination square to move there</li>
      <li><strong>Deselect:</strong> Click on empty space or the selected piece again to cancel</li>
      <li><strong>Undo:</strong> Click the undo button (↶) in the turn indicator bar at top-center</li>
    </ul>

    <h4>Turn Indicator</h4>
    <p>
      The bar at the top-center of the screen shows whose turn it is and includes the undo button.
      The color indicates the current player (white or black).
    </p>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Tip:</strong> Start with the "Top" camera view to get an overhead perspective
      of the entire board structure. Use the other views to see vertical relationships between pieces.
    </p>
  </>
);

// ============================================================================
// SECTION 2: BOARD STRUCTURE & NOTATION
// ============================================================================

const BoardStructureContent = (
  <>
    <h2>Board Structure & Notation</h2>

    <h3>The Three Main Boards</h3>
    <p>
      The game is played on three fixed 4×4 main boards stacked vertically:
    </p>

    <table style={{ width: '100%', marginBottom: '16px', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--lcars-divider)' }}>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-orange)' }}>Level</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-orange)' }}>Symbol</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-orange)' }}>Description</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-orange)' }}>Ranks</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style={{ padding: '8px' }}>Bottom</td>
          <td style={{ padding: '8px', fontWeight: 'bold' }}>W</td>
          <td style={{ padding: '8px' }}>White's main board</td>
          <td style={{ padding: '8px' }}>1–4</td>
        </tr>
        <tr>
          <td style={{ padding: '8px' }}>Middle</td>
          <td style={{ padding: '8px', fontWeight: 'bold' }}>N</td>
          <td style={{ padding: '8px' }}>Neutral board (shared)</td>
          <td style={{ padding: '8px' }}>3–6</td>
        </tr>
        <tr>
          <td style={{ padding: '8px' }}>Top</td>
          <td style={{ padding: '8px', fontWeight: 'bold' }}>B</td>
          <td style={{ padding: '8px' }}>Black's main board</td>
          <td style={{ padding: '8px' }}>5–8</td>
        </tr>
      </tbody>
    </table>

    <p>
      <strong>Files on Main Boards:</strong> <code>a</code>, <code>b</code>, <code>c</code>, <code>d</code>
    </p>

    <h4>Coordinate Format for Main Boards</h4>
    <p>
      Squares on main boards use the format <code>&lt;file&gt;&lt;rank&gt;&lt;level&gt;</code>
    </p>
    <ul>
      <li><code>b4N</code> = file b, rank 4, Neutral level</li>
      <li><code>a1W</code> = file a, rank 1, White level</li>
      <li><code>d8B</code> = file d, rank 8, Black level</li>
    </ul>

    <h3>Attack Boards</h3>
    <p>
      Surrounding the main boards are <strong>twelve 2×2 attack boards</strong> on movable pins.
      There are two tracks:
    </p>
    <ul>
      <li><strong>Queen's Line (QL):</strong> Left side, uses files <code>z</code> and <code>a</code></li>
      <li><strong>King's Line (KL):</strong> Right side, uses files <code>d</code> and <code>e</code></li>
    </ul>

    <p>
      Each track has 6 pin positions (numbered 1–6), and each player starts with one board per track:
    </p>
    <ul>
      <li><strong>White starts at:</strong> QL1 and KL1</li>
      <li><strong>Black starts at:</strong> QL6 and KL6</li>
    </ul>

    <h4>Coordinate Format for Attack Boards</h4>
    <p>
      Attack board squares use <code>&lt;file&gt;&lt;rank&gt;&lt;board&gt;</code>
    </p>
    <ul>
      <li><code>z4QL2</code> = file z, rank 4, Queen's Line pin 2</li>
      <li><code>e0KL1</code> = file e, rank 0, King's Line pin 1</li>
      <li><code>a9QL6</code> = file a, rank 9, Queen's Line pin 6</li>
    </ul>

    <h3>Visual Board Layout</h3>
    <pre style={{
      background: '#0b0b0b',
      padding: '12px',
      borderRadius: '8px',
      fontSize: '13px',
      lineHeight: '1.4',
      overflow: 'auto'
    }}>
{`     QL Track          Main Boards          KL Track
     (z, a)            (a, b, c, d)          (d, e)

9  [z9 a9] QL6                            [d9 e9] KL6
8  [z8 a8]        [a8B b8B c8B d8B]       [d8 e8]
7                 [a7B b7B c7B d7B]
6  [z6 a6] QL4    [a6N b6N c6N d6N]       [d6 e6] KL4
5  [z5 a5] QL2/5  [a5N b5N c5N d5N]       [d5 e5] KL2/5
4  [z4 a4]        [a4N b4N c4N d4N]       [d4 e4]
3  [z3 a3] QL3    [a3N b3N c3N d3N]       [d3 e3] KL3
2  [z2 a2]        [a2W b2W c2W d2W]
1  [z1 a1] QL1    [a1W b1W c1W d1W]       [d1 e1] KL1
0  [z0 a0]                                [d0 e0]
`}
    </pre>

    <p style={{ marginTop: '16px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Note:</strong> Attack boards at pins 2 and 5 occupy the same rank positions
      but are separate boards that can be at different pins at any time.
    </p>
  </>
);

// ============================================================================
// SECTION 3: PIECE MOVEMENT BASICS
// ============================================================================

const PieceMovementContent = (
  <>
    <h2>Piece Movement Basics</h2>
    <p>
      Pieces generally follow standard chess movement rules, extended into the third dimension.
    </p>

    <h3>Pawns</h3>
    <ul>
      <li><strong>Forward Movement:</strong> One square forward (increasing rank for White, decreasing for Black)</li>
      <li><strong>Initial Double-Step:</strong> Can move two squares forward from starting position</li>
      <li><strong>Capture:</strong> Diagonally forward one square</li>
      <li><strong>Direction:</strong> White moves toward higher ranks, Black toward lower ranks</li>
      <li><strong>3D Movement:</strong> Can move diagonally "upward" or "downward" between levels</li>
    </ul>

    <h3>Rooks</h3>
    <ul>
      <li><strong>Movement:</strong> Any number of squares along a rank or file</li>
      <li><strong>Vertical:</strong> Can move between levels along the same file and rank (via "shadow" connections)</li>
      <li><strong>Cannot:</strong> Jump over other pieces</li>
    </ul>

    <h3>Knights</h3>
    <ul>
      <li><strong>L-Shape:</strong> Moves in an "L" pattern: 2 squares in one direction, then 1 perpendicular</li>
      <li><strong>Jump:</strong> Can jump over other pieces</li>
      <li><strong>3D Pattern:</strong> The L-shape can be in any plane, including vertical movements</li>
      <li><strong>Example:</strong> From <code>b4N</code>, can reach <code>a2W</code> (2 down in rank, 1 left in file, 1 level down)</li>
    </ul>

    <h3>Bishops</h3>
    <ul>
      <li><strong>Movement:</strong> Any number of squares diagonally</li>
      <li><strong>Square Color:</strong> Always stays on the same color square (light or dark)</li>
      <li><strong>3D Diagonal:</strong> Can move diagonally between levels</li>
      <li><strong>Cannot:</strong> Jump over other pieces</li>
    </ul>

    <h3>Queens</h3>
    <ul>
      <li><strong>Movement:</strong> Combines rook and bishop movement</li>
      <li><strong>Range:</strong> Any number of squares in rank, file, or diagonal</li>
      <li><strong>3D Freedom:</strong> Can move between levels in straight or diagonal lines</li>
      <li><strong>Cannot:</strong> Jump over other pieces</li>
    </ul>

    <h3>Kings</h3>
    <ul>
      <li><strong>Movement:</strong> One square in any direction (rank, file, diagonal)</li>
      <li><strong>3D Movement:</strong> Can move to adjacent squares on other levels</li>
      <li><strong>Check Rule:</strong> Cannot move into a square attacked by opponent</li>
      <li><strong>Special Move:</strong> Can castle (see Special Moves section)</li>
    </ul>

    <h3>Shadow Movement (Between Levels)</h3>
    <p>
      Pieces can move between main boards and attack boards when squares are "vertically adjacent"
      or in a valid shadow relationship. This creates pathways for pieces to ascend and descend
      through the 3D structure.
    </p>
    <ul>
      <li><strong>Main-to-Main:</strong> Pieces can move between W↔N↔B when the same file/rank exists</li>
      <li><strong>Main-to-Attack:</strong> Pieces can step onto attack boards from adjacent main board squares</li>
      <li><strong>Attack-to-Main:</strong> Pieces can step off attack boards onto adjacent main squares</li>
    </ul>

    <h3>Pure Vertical Movement Prohibited</h3>
    <p style={{ color: 'var(--lcars-rose)', fontWeight: 'bold' }}>
      IMPORTANT: Pieces cannot move purely vertically (same file and rank, different level only).
      Vertical movement must be combined with horizontal or diagonal movement.
    </p>
    <p>
      <strong>Legal:</strong> <code>b4N</code> → <code>c5B</code> (diagonal + up)
      <br />
      <strong>Illegal:</strong> <code>b4N</code> → <code>b4W</code> (pure vertical)
    </p>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Tip:</strong> Click on any piece to see all its legal moves highlighted in green.
      Valid shadow connections will be shown automatically.
    </p>
  </>
);

// ============================================================================
// SECTION 4: ATTACK BOARD MECHANICS
// ============================================================================

const AttackBoardContent = (
  <>
    <h2>Attack Board Mechanics</h2>
    <p>
      Attack boards are the heart of 3D chess strategy. These movable 2×2 boards create
      temporary pathways and can transport pieces to new locations.
    </p>

    <h3>Board Ownership</h3>
    <p>
      Each pin position is owned by whichever player's board currently occupies it:
    </p>
    <ul>
      <li><strong>White owns:</strong> The pin where White's board is located</li>
      <li><strong>Black owns:</strong> The pin where Black's board is located</li>
      <li><strong>Unoccupied pins:</strong> Not owned by either player</li>
    </ul>
    <p>
      Ownership is <strong>dynamic</strong>—it can change throughout the game as boards move.
      At the start, White owns QL1 and KL1, while Black owns QL6 and KL6.
    </p>

    <h3>Pin Adjacency</h3>
    <p>
      Attack boards can only move to adjacent pins. Each pin connects to specific neighbors:
    </p>
    <ul>
      <li><strong>Pins 1 & 6:</strong> 3 neighbors each (edge positions)</li>
      <li><strong>Pins 2 & 5:</strong> 4 neighbors each</li>
      <li><strong>Pins 3 & 4:</strong> 5 neighbors each (central positions)</li>
      <li><strong>Cross-track:</strong> Pins with the same number connect across QL↔KL</li>
    </ul>
    <p>
      Example: QL3 is adjacent to QL2, QL4, KL2, KL3, and KL4.
    </p>

    <h3>Activation Rules</h3>
    <p>
      Moving an attack board is called "activation." The rules depend on whether the board
      carries a passenger piece:
    </p>

    <h4>Empty Board</h4>
    <ul>
      <li>Can move to any adjacent pin in any direction (forward, sideways, or backward)</li>
      <li>No restrictions on direction</li>
    </ul>

    <h4>Occupied Board (with Passenger)</h4>
    <ul>
      <li><strong>Forward:</strong> Allowed (toward opponent's side)</li>
      <li><strong>Sideways:</strong> Allowed (cross-track movement)</li>
      <li><strong>Backward:</strong> <span style={{ color: 'var(--lcars-rose)' }}>NOT allowed</span> (toward own side)</li>
      <li><strong>Controller:</strong> Only the piece's owner can activate that board</li>
    </ul>

    <p>
      <strong>Direction reference:</strong>
    </p>
    <ul>
      <li>White forward = increasing pin number (1→2→3→4→5→6)</li>
      <li>Black forward = decreasing pin number (6→5→4→3→2→1)</li>
    </ul>

    <h3>One Board Per Pin</h3>
    <p style={{ color: 'var(--lcars-rose)', fontWeight: 'bold' }}>
      IMPORTANT: Only one board can occupy a pin at a time, and boards cannot jump over
      other boards. You must have a clear path through adjacent pins.
    </p>

    <h3>UI Controls for Attack Board Movement</h3>
    
    <h4>Step 1: Select the Board</h4>
    <p>
      Look for <strong style={{ color: 'var(--lcars-gold)' }}>gold disk markers</strong> at pin
      locations. These appear when it's your turn and you have a board that can be moved.
    </p>
    <ul>
      <li>Click on a gold disk to select that attack board for movement</li>
      <li>The selected board will be highlighted</li>
      <li>Adjacent pins that are legal destinations will also be highlighted</li>
    </ul>

    <h4>Step 2: Choose Destination</h4>
    <p>
      After selecting a board, click on any highlighted destination pin to move the board there.
    </p>

    <h4>Step 3: Choose Arrival Square (if carrying a piece)</h4>
    <p>
      If the board is carrying a passenger piece, an overlay will appear showing two options:
    </p>
    <ul>
      <li><strong>Identity position:</strong> Same local coordinates (e.g., upper-left stays upper-left)</li>
      <li><strong>Rotated position (180°):</strong> Opposite corner (e.g., upper-left becomes lower-right)</li>
    </ul>
    <p>
      Click on your preferred arrival square to complete the move.
    </p>

    <h3>Transport & Arrival Mapping</h3>
    <p>
      When a piece rides an attack board to a new pin, it has two landing options at the
      destination:
    </p>
    <ol>
      <li><strong>Identity:</strong> Maintains the same position within the 2×2 board</li>
      <li><strong>180° Rotation:</strong> Arrives at the opposite corner</li>
    </ol>
    <p>
      <strong>Example:</strong> A knight at <code>z5QL2</code> rides to QL5. It can land at:
    </p>
    <ul>
      <li><code>z5QL5</code> (identity—same local position)</li>
      <li><code>a4QL5</code> (rotated 180°—opposite corner)</li>
    </ul>

    <h3>King Safety Check</h3>
    <p>
      After every attack board activation, the game checks that your king is not left in check.
      Activations that would expose your king to attack are illegal and will not be allowed.
    </p>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Strategy Tip:</strong> Attack boards are incredibly powerful for repositioning pieces
      and creating surprise attacks. Try to control key pin positions and use your boards to
      open vertical pathways for your pieces.
    </p>
  </>
);

// ============================================================================
// SECTION 5: SPECIAL MOVES - CASTLING
// ============================================================================

const CastlingContent = (
  <>
    <h2>Special Moves: Castling</h2>
    <p>
      In 3D Tri-Dimensional Chess, kings and rooks start on attack boards, so castling
      is an <strong>attack board move</strong>, not a main board move. There are two types:
    </p>

    <h3>Kingside Castling</h3>
    <p>
      Kingside castling occurs entirely within a single attack board (either QL or KL).
      The king and rook simply <strong>swap positions</strong> on the same 2×2 board.
    </p>
    
    <h4>Example (White on KL1)</h4>
    <ul>
      <li><strong>Before:</strong> King at <code>e0KL1</code>, Rook at <code>d0KL1</code></li>
      <li><strong>After:</strong> King at <code>d0KL1</code>, Rook at <code>e0KL1</code></li>
    </ul>

    <h3>Queenside Castling</h3>
    <p>
      Queenside castling is the <strong>only move</strong> in the game where pieces cross
      between attack boards. It occurs across the back-rank "bridge" connecting QL and KL.
    </p>

    <h4>White Queenside Castling</h4>
    <ul>
      <li><strong>Bridge:</strong> KL1 ↔ QL1 across rank 0</li>
      <li><strong>Before:</strong> King at <code>e0KL1</code>, Rook at <code>a0QL1</code></li>
      <li><strong>After:</strong> King at <code>a0QL1</code>, Rook at <code>e0KL1</code></li>
    </ul>

    <h4>Black Queenside Castling</h4>
    <ul>
      <li><strong>Bridge:</strong> KL6 ↔ QL6 across rank 9</li>
      <li><strong>Before:</strong> King at <code>d9KL6</code>, Rook at <code>z9QL6</code></li>
      <li><strong>After:</strong> King at <code>z9QL6</code>, Rook at <code>d9KL6</code></li>
    </ul>

    <h3>Castling Requirements</h3>
    <p>
      All of the following conditions must be met to castle:
    </p>

    <h4>Piece Eligibility</h4>
    <ul>
      <li>Neither the king nor the chosen rook has moved previously</li>
      <li>Both pieces are on attack boards on the correct back rank</li>
      <li>For kingside: both pieces are on the same board</li>
      <li>For queenside: pieces are on the bridge boards (KL1 + QL1 or KL6 + QL6)</li>
    </ul>

    <h4>Board Control</h4>
    <ul>
      <li>The attack board(s) involved must be controlled by the castling player</li>
      <li>For queenside: <strong>both</strong> bridge boards must be controlled</li>
      <li>No board activation occurs during castling (boards remain stationary)</li>
    </ul>

    <h4>King Safety</h4>
    <ul>
      <li>The king is not currently in check</li>
      <li>The king's destination square is not under attack</li>
      <li>Any squares the king passes through are not under attack</li>
    </ul>

    <h4>Space Requirements</h4>
    <ul>
      <li>All required squares exist in the current geometry</li>
      <li>Squares used for castling are empty (except the starting squares)</li>
    </ul>

    <h3>UI Controls for Castling</h3>

    <h4>Visual Indicators</h4>
    <p>
      When castling is available, <strong style={{ color: 'var(--lcars-gold)' }}>gold highlighting</strong>
      appears on eligible castling squares:
    </p>
    <ul>
      <li>Click your king to see available castling options</li>
      <li>Gold squares indicate where the king can castle to</li>
      <li>The corresponding rook will also be highlighted</li>
    </ul>

    <h4>Executing the Castle</h4>
    <ol>
      <li>Click on your king</li>
      <li>Click on the gold-highlighted destination square</li>
      <li>The king and rook will swap positions automatically</li>
    </ol>

    <h3>After Castling</h3>
    <ul>
      <li>Both the king and rook are marked as "has moved"</li>
      <li>Castling rights for that player are revoked</li>
      <li>The move counts as a single king move</li>
    </ul>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Strategy Tip:</strong> Castle early to protect your king. Queenside castling
      can be particularly powerful as it moves your king to a potentially safer board while
      centralizing your rook.
    </p>
  </>
);

// ============================================================================
// SECTION 6: SPECIAL MOVES - PAWN PROMOTION
// ============================================================================

const PromotionContent = (
  <>
    <h2>Special Moves: Pawn Promotion</h2>
    <p>
      Pawn promotion in 3D chess is <strong>geometry-dependent</strong>. The "furthest rank"
      isn't fixed—it varies by file and can change during the game as attack boards move.
    </p>

    <h3>When Promotion Occurs</h3>
    <p>
      A pawn <strong>must promote</strong> when it reaches its furthest rank. The player
      chooses any of: <strong>Queen, Rook, Bishop, or Knight</strong>. The choice is not
      limited by captured pieces—you can promote to any piece type.
    </p>

    <h3>Promotion Ranks by File</h3>
    <p>
      The promotion rank depends on which file the pawn is on:
    </p>

    <table style={{ width: '100%', marginBottom: '16px', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--lcars-divider)' }}>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-rose)' }}>File</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-rose)' }}>White Promotion</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-rose)' }}>Black Promotion</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-rose)' }}>Notes</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style={{ padding: '8px' }}><code>b, c</code></td>
          <td style={{ padding: '8px' }}>Rank <strong>1</strong></td>
          <td style={{ padding: '8px' }}>Rank <strong>8</strong></td>
          <td style={{ padding: '8px' }}>Fixed (mid-files)</td>
        </tr>
        <tr>
          <td style={{ padding: '8px' }}><code>z, e</code></td>
          <td style={{ padding: '8px' }}>Rank <strong>0</strong></td>
          <td style={{ padding: '8px' }}>Rank <strong>9</strong></td>
          <td style={{ padding: '8px' }}>Fixed (outer edge)</td>
        </tr>
        <tr>
          <td style={{ padding: '8px' }}><code>a, d</code></td>
          <td style={{ padding: '8px' }}>Rank <strong>0 or 1</strong></td>
          <td style={{ padding: '8px' }}>Rank <strong>9 or 8</strong></td>
          <td style={{ padding: '8px' }}>Dynamic (corner files)</td>
        </tr>
      </tbody>
    </table>

    <h4>Dynamic Promotion (Files a and d)</h4>
    <p>
      For the corner files <code>a</code> and <code>d</code>, the promotion rank depends
      on whether an attack board is "overhanging" the corner:
    </p>
    <ul>
      <li><strong>If attack board present:</strong> Rank 0 (White) or 9 (Black)</li>
      <li><strong>If no overhang:</strong> Rank 1 (White) or 8 (Black)</li>
    </ul>

    <h3>Deferred Promotion</h3>
    <p>
      In special cases, promotion can be <strong>temporarily deferred</strong>:
    </p>

    <h4>Corner Overhang Scenario</h4>
    <p>
      If a White pawn reaches <code>a8B</code> or <code>d8B</code> (or Black pawn reaches
      <code>a1W</code> or <code>d1W</code>) while an attack board is overhanging that corner:
    </p>
    <ul>
      <li>The pawn can remain temporarily unpromoted</li>
      <li>This is because the corner is not yet the "furthest rank" due to the overhang</li>
    </ul>

    <h4>Forced Promotion</h4>
    <p style={{ color: 'var(--lcars-rose)', fontWeight: 'bold' }}>
      When the overhanging attack board moves away, the pawn MUST promote immediately
      before any other move occurs.
    </p>

    <h3>Missing Promotion Plane</h3>
    <p>
      For files <code>z</code> and <code>e</code>, the promotion squares (rank 0 for White,
      rank 9 for Black) only exist when the far attack board is in position:
    </p>
    <ul>
      <li><strong>Board present:</strong> Pawn can advance and must promote when reaching the rank</li>
      <li><strong>Board absent:</strong> The promotion square doesn't exist—pawn cannot advance there</li>
      <li><strong>Board returns:</strong> Promotion becomes available again</li>
    </ul>

    <h3>Pawns Moved by Attack Board</h3>
    <p>
      When a pawn is transported by attack board activation, it receives a special flag
      (<code>movedByAB</code>). This pawn:
    </p>
    <ul>
      <li>Cannot use the initial two-square advance</li>
      <li>Cannot perform or be subject to en passant</li>
      <li>Can still promote normally when reaching its furthest rank</li>
    </ul>

    <h3>UI Controls for Promotion</h3>

    <h4>Promotion Dialog</h4>
    <p>
      When a pawn reaches its promotion rank, an overlay automatically appears with four
      piece options:
    </p>
    <ul>
      <li><strong>Queen</strong> (most common choice)</li>
      <li><strong>Rook</strong></li>
      <li><strong>Bishop</strong></li>
      <li><strong>Knight</strong></li>
    </ul>
    <p>
      Click on the piece you want to promote to. The promotion is immediate and cannot be undone
      (except with the game's undo feature).
    </p>

    <h4>Deferred Promotion Indicator</h4>
    <p>
      If promotion is deferred due to a corner overhang, you'll see a visual indicator on
      the pawn. When the blocking board moves away, the promotion dialog will appear
      automatically before your next turn.
    </p>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Strategy Tip:</strong> Be aware of the dynamic promotion ranks, especially on
      files a and d. Moving attack boards can suddenly change where pawns need to go to promote,
      creating tactical opportunities.
    </p>
  </>
);

// ============================================================================
// SECTION 7: SPECIAL MOVES - EN PASSANT
// ============================================================================

const EnPassantContent = (
  <>
    <h2>Special Moves: En Passant</h2>
    <p>
      En passant is a special pawn capture that occurs under specific circumstances, following
      standard chess rules with some modifications for 3D play.
    </p>

    <h3>When En Passant is Available</h3>
    <p>
      En passant can occur when:
    </p>
    <ol>
      <li>An opponent's pawn moves <strong>two squares forward</strong> from its starting position</li>
      <li>It lands <strong>directly beside</strong> one of your pawns (same rank, adjacent file)</li>
      <li>Both pawns are on the <strong>same board</strong> (main board or attack board)</li>
    </ol>
    <p>
      If these conditions are met, on your <strong>next turn only</strong>, you may capture
      the opponent's pawn "in passing" by moving your pawn diagonally to the square the
      opponent's pawn passed over.
    </p>

    <h3>Example</h3>
    <ul>
      <li>Black pawn at <code>b7B</code> moves to <code>b5N</code> (two-square advance)</li>
      <li>White pawn at <code>c5N</code> is now beside it</li>
      <li>White may capture en passant: <code>c5N</code> → <code>b6N</code></li>
      <li>Black's pawn at <code>b5N</code> is removed from the board</li>
    </ul>

    <h3>Restrictions in 3D Chess</h3>

    <h4>The movedByAB Flag</h4>
    <p style={{ color: 'var(--lcars-rose)', fontWeight: 'bold' }}>
      Pawns that have been transported by attack board activation cannot perform en passant
      captures, nor can they be captured en passant.
    </p>
    <p>
      This is because the <code>movedByAB</code> flag marks pawns that have lost their
      special pawn privileges due to board transport.
    </p>

    <h4>Same-Board Requirement</h4>
    <p>
      En passant only works when both pawns are on the same board. You cannot perform en
      passant across different boards or levels.
    </p>

    <h3>Timing</h3>
    <p>
      The opportunity to capture en passant expires after <strong>one turn</strong>. If you
      don't take the en passant capture on your immediate next move, the opportunity is lost.
    </p>

    <h3>UI Indication</h3>
    <p>
      When en passant is available:
    </p>
    <ul>
      <li>Click on your pawn that can capture en passant</li>
      <li>The en passant capture square will be highlighted in <strong>green</strong> along with normal moves</li>
      <li>Click the highlighted diagonal square to perform the capture</li>
      <li>The opponent's pawn will be removed automatically</li>
    </ul>

    <h3>Strategic Considerations</h3>
    <p>
      En passant is often used to:
    </p>
    <ul>
      <li>Prevent opponent pawns from advancing safely past your own pawns</li>
      <li>Open up lines of attack</li>
      <li>Create pawn structure advantages</li>
    </ul>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Tip:</strong> Pay attention to your opponent's pawn moves. The game will
      automatically show you if en passant is available, but you must recognize the
      tactical opportunity and use it before your turn ends.
    </p>
  </>
);

// ============================================================================
// SECTION 8: CHECK, CHECKMATE, AND STALEMATE
// ============================================================================

const CheckMateContent = (
  <>
    <h2>Check, Checkmate, and Stalemate</h2>

    <h3>Check</h3>
    <p>
      A king is in <strong>check</strong> when it is under attack by one or more opponent pieces.
      Check can come from any direction across the 3D board structure, including:
    </p>
    <ul>
      <li>Horizontally across a main board</li>
      <li>Vertically between levels via shadow connections</li>
      <li>From pieces on attack boards</li>
      <li>Diagonally across multiple planes</li>
    </ul>

    <h4>Responding to Check</h4>
    <p>
      When in check, you <strong>must</strong> get out of check on your next move. There are
      three ways to respond:
    </p>
    <ol>
      <li><strong>Move the king</strong> to a square that is not under attack</li>
      <li><strong>Block the attack</strong> by placing a piece between the attacker and your king</li>
      <li><strong>Capture the attacking piece</strong> with one of your pieces</li>
    </ol>
    <p style={{ color: 'var(--lcars-rose)', fontWeight: 'bold' }}>
      Any move that does not remove the check is illegal. You cannot make a move that
      leaves your king in check.
    </p>

    <h3>Check Indicator</h3>
    <p>
      When your king is in check, you'll see:
    </p>
    <ul>
      <li>A prominent <strong style={{ color: 'var(--lcars-rose)' }}>visual overlay</strong> indicating "CHECK"</li>
      <li>Your king will be highlighted in orange/red</li>
      <li>The attacking piece(s) may be indicated</li>
      <li>Only legal moves that remove the check will be available</li>
    </ul>

    <h3>Checkmate</h3>
    <p>
      <strong>Checkmate</strong> occurs when:
    </p>
    <ul>
      <li>Your king is in check, AND</li>
      <li>There is no legal move that removes the check</li>
    </ul>
    <p>
      When checkmate occurs, the game ends immediately. The player who delivered checkmate wins.
    </p>

    <h4>Checkmate in 3D</h4>
    <p>
      The 3D nature of the game creates unique checkmate patterns:
    </p>
    <ul>
      <li><strong>Vertical traps:</strong> Kings can be trapped between levels</li>
      <li><strong>Attack board locks:</strong> Controlling pins can cut off escape routes</li>
      <li><strong>Multi-level coordination:</strong> Pieces on different levels work together</li>
    </ul>

    <h3>Stalemate</h3>
    <p>
      <strong>Stalemate</strong> is a draw condition that occurs when:
    </p>
    <ul>
      <li>It is your turn to move, AND</li>
      <li>Your king is <strong>not</strong> in check, AND</li>
      <li>You have <strong>no legal moves</strong> available</li>
    </ul>
    <p>
      In stalemate, the game ends in a <strong>draw</strong> (neither player wins).
    </p>

    <h4>Stalemate Scenarios</h4>
    <p>
      Stalemate can occur in 3D chess through:
    </p>
    <ul>
      <li>All pieces blocked with no legal moves</li>
      <li>King trapped but not in check, with no other pieces able to move</li>
      <li>Frozen pawn advancement due to missing promotion plane</li>
    </ul>

    <h3>Other Draw Conditions</h3>
    <p>
      The game can also end in a draw due to:
    </p>
    <ul>
      <li><strong>Insufficient Material:</strong> Neither player has enough pieces to deliver checkmate</li>
      <li><strong>Threefold Repetition:</strong> The same position occurs three times</li>
      <li><strong>Fifty-Move Rule:</strong> Fifty moves without a capture or pawn move</li>
      <li><strong>Agreement:</strong> Both players agree to a draw</li>
    </ul>

    <h3>Check Detection Across 3D Space</h3>
    <p>
      The game engine automatically detects checks from all angles and levels:
    </p>
    <ul>
      <li>Rooks and queens checking along files and ranks across levels</li>
      <li>Bishops checking diagonally through multiple planes</li>
      <li>Knights checking with their L-shaped movement in 3D</li>
      <li>Pawns checking on diagonal attack squares</li>
      <li>Attack board pieces threatening main board kings (and vice versa)</li>
    </ul>

    <h3>UI Indicators</h3>
    <ul>
      <li><strong>Check:</strong> Orange overlay with "CHECK" message</li>
      <li><strong>Checkmate:</strong> Red overlay with "CHECKMATE" and winner announcement</li>
      <li><strong>Stalemate:</strong> Gray overlay with "STALEMATE - DRAW" message</li>
    </ul>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Strategy Tip:</strong> Always be aware of your king's safety across all three
      dimensions. A piece on an attack board two levels away can still deliver a deadly check
      through shadow connections.
    </p>
  </>
);

// ============================================================================
// SECTION 9: GAME CONTROLS & INTERFACE
// ============================================================================

const ControlsContent = (
  <>
    <h2>Game Controls & Interface</h2>
    <p>
      This guide covers all the UI elements and controls for playing 3D Tri-Dimensional Chess.
    </p>

    <h3>Turn Indicator (Top Center)</h3>
    <p>
      The colored bar at the top-center shows whose turn it is:
    </p>
    <ul>
      <li><strong>White background:</strong> White's turn</li>
      <li><strong>Black background:</strong> Black's turn</li>
      <li><strong>Undo button (↶):</strong> Located in the turn indicator, click to undo the last move</li>
    </ul>

    <h3>Camera Controls (Top Left)</h3>
    <p>
      The camera control panel provides preset viewing angles:
    </p>

    <h4>View Buttons</h4>
    <ul>
      <li><strong>Top:</strong> Overhead view looking down at the board</li>
      <li><strong>Side:</strong> Side profile view showing vertical structure</li>
      <li><strong>Front:</strong> Front view showing the board layers</li>
    </ul>

    <h4>Mouse Controls</h4>
    <ul>
      <li><strong>Orbit (Left-click + Drag):</strong> Rotate the camera around the board</li>
      <li><strong>Zoom (Scroll Wheel):</strong> Move camera closer or farther from the board</li>
      <li><strong>Pan (Right-click + Drag):</strong> Shift the camera view without rotating</li>
    </ul>

    <p style={{ fontStyle: 'italic', color: 'var(--lcars-violet)' }}>
      <strong>Tip:</strong> Use preset views for quick orientation, then orbit manually for
      detailed tactical analysis.
    </p>

    <h3>Move History (Top Right)</h3>
    <p>
      The expandable panel in the top-right corner contains:
    </p>

    <h4>Game Control Buttons</h4>
    <ul>
      <li><strong>New Game:</strong> Start a fresh game (warns if current game in progress)</li>
      <li><strong>Save Game:</strong> Save current game state to browser storage</li>
      <li><strong>Load Game:</strong> Load a previously saved game</li>
    </ul>

    <h4>Move History List</h4>
    <ul>
      <li>Click the header to expand/collapse the move list</li>
      <li>Shows all moves in notation format</li>
      <li>Piece moves: <code>a1W-a2W</code> (from-to format)</li>
      <li>Attack board moves: <code>QL2: z4QL2-z4QL5</code> (board: from-to format)</li>
      <li>Board rotations indicated with <code>^180</code> suffix</li>
    </ul>

    <h3>Piece Selection and Movement</h3>

    <h4>Selecting a Piece</h4>
    <ol>
      <li>Click on any of your pieces</li>
      <li>The piece will be highlighted</li>
      <li>All legal destination squares will be highlighted in <strong style={{ color: '#00ff00' }}>green</strong></li>
      <li>Attack/capture squares may have additional visual distinction</li>
    </ol>

    <h4>Moving a Piece</h4>
    <ol>
      <li>After selecting a piece, click on any green-highlighted square</li>
      <li>The piece will move there immediately</li>
      <li>If capturing, the opponent's piece will be removed</li>
    </ol>

    <h4>Deselecting</h4>
    <ul>
      <li>Click on the selected piece again to deselect</li>
      <li>Click on empty space (not a legal move) to deselect</li>
      <li>Select a different piece to switch selection</li>
    </ul>

    <h3>Attack Board Selection</h3>

    <h4>Gold Disk Markers</h4>
    <p>
      <strong style={{ color: 'var(--lcars-gold)' }}>Gold disk markers</strong> appear at
      pin locations when you have an attack board that can be moved:
    </p>
    <ul>
      <li>These appear at the base of each attack board under your control</li>
      <li>Only visible during your turn</li>
      <li>Only shown for boards that have legal activation moves</li>
    </ul>

    <h4>Activation Flow</h4>
    <ol>
      <li><strong>Click gold disk:</strong> Select the attack board for movement</li>
      <li><strong>View highlights:</strong> Adjacent legal pins will be highlighted</li>
      <li><strong>Click destination:</strong> Click a highlighted pin to move the board there</li>
      <li><strong>Choose arrival (if occupied):</strong> If carrying a piece, an overlay shows two landing options</li>
      <li><strong>Confirm:</strong> Click your preferred arrival square to complete the move</li>
    </ol>

    <h3>Castling Selection</h3>
    <p>
      When castling is available, the interface provides visual cues:
    </p>

    <h4>Gold Square Highlighting</h4>
    <ul>
      <li>Click your king to see available moves</li>
      <li><strong style={{ color: 'var(--lcars-gold)' }}>Gold squares</strong> indicate castling destinations</li>
      <li>The eligible rook is also highlighted</li>
    </ul>

    <h4>Executing Castle</h4>
    <ol>
      <li>Click your king</li>
      <li>Click the gold-highlighted castling destination</li>
      <li>King and rook swap automatically</li>
    </ol>

    <h3>Promotion Dialog</h3>
    <p>
      When a pawn reaches its promotion rank:
    </p>
    <ul>
      <li>A full-screen overlay appears automatically</li>
      <li>Four piece options displayed: Queen, Rook, Bishop, Knight</li>
      <li>Click the piece you want</li>
      <li>Promotion is immediate</li>
      <li>Game resumes with promoted piece</li>
    </ul>

    <h3>Arrival Square Selection Overlay</h3>
    <p>
      When an attack board carrying a piece arrives at a new pin:
    </p>
    <ul>
      <li>Overlay shows the two possible landing squares</li>
      <li>Identity position (same local coordinates)</li>
      <li>Rotated position (180° opposite corner)</li>
      <li>Click either square to place the piece there</li>
    </ul>

    <h3>Rules Button (Bottom Left)</h3>
    <p>
      The orange "RULES" button opens this overlay:
    </p>
    <ul>
      <li>Access complete game rules</li>
      <li>Navigate between sections using the sidebar</li>
      <li>Press ESC or click X to close</li>
      <li><strong>You are here!</strong></li>
    </ul>

    <h3>Keyboard Shortcuts</h3>
    <ul>
      <li><strong>ESC:</strong> Close overlays and dialogs</li>
      <li><strong>Click undo button:</strong> Undo last move</li>
    </ul>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Learning Tip:</strong> Take your time exploring the camera controls and piece
      highlighting. The interface will guide you through available moves and special actions.
    </p>
  </>
);

// ============================================================================
// SECTION 10: STRATEGY TIPS
// ============================================================================

const StrategyContent = (
  <>
    <h2>Strategy Tips</h2>
    <p>
      Mastering 3D Tri-Dimensional Chess requires thinking in three dimensions and understanding
      the unique strategic elements of attack board play.
    </p>

    <h3>Attack Board Strategy</h3>

    <h4>Control Key Pins</h4>
    <ul>
      <li><strong>Central pins (3 and 4):</strong> Have the most adjacencies—control them for mobility</li>
      <li><strong>Pin ownership:</strong> Occupying a pin denies it to your opponent</li>
      <li><strong>Forward movement:</strong> Push boards toward enemy territory with occupied boards</li>
    </ul>

    <h4>Creating Pathways</h4>
    <ul>
      <li>Use attack boards to bridge gaps between main board levels</li>
      <li>Open vertical lanes for rooks and queens</li>
      <li>Create "stepping stones" for knights and bishops to reach distant squares</li>
    </ul>

    <h4>Blocking Opponent</h4>
    <ul>
      <li>Position your boards to cut off opponent's vertical pathways</li>
      <li>Deny access to critical pins by occupying them</li>
      <li>Use empty boards strategically—they're more mobile than occupied ones</li>
    </ul>

    <h4>Piece Transport</h4>
    <ul>
      <li>Transport pieces to surprising locations via attack board activation</li>
      <li>Remember the 180° rotation option—it can place pieces in unexpected positions</li>
      <li>Coordinate transported pieces with your existing position for combo attacks</li>
    </ul>

    <h3>3D Tactical Patterns</h3>

    <h4>Vertical Pins</h4>
    <ul>
      <li>Pin enemy pieces between levels using rooks or queens</li>
      <li>A piece on the Neutral board can be pinned by pieces above and below</li>
      <li>Use shadow connections to create surprise pin attacks</li>
    </ul>

    <h4>Cross-Level Forks</h4>
    <ul>
      <li>Knights are especially powerful in 3D—they can fork across multiple levels</li>
      <li>Queens can simultaneously threaten pieces on different boards</li>
      <li>Look for diagonal forks that utilize the vertical dimension</li>
    </ul>

    <h4>Discovered Attacks</h4>
    <ul>
      <li>Moving an attack board can open lines of attack</li>
      <li>Moving a piece off an attack board may reveal a threat from below or above</li>
      <li>Set up discovered checks by coordinating pieces across levels</li>
    </ul>

    <h3>King Safety Principles</h3>

    <h4>Multi-Level Threats</h4>
    <ul>
      <li>Your king can be attacked from pieces two or three levels away</li>
      <li>Monitor all shadow connections to your king's position</li>
      <li>Attack boards adjacent to your king's board create vulnerability</li>
    </ul>

    <h4>Castling Timing</h4>
    <ul>
      <li>Castle early to secure your king on an attack board</li>
      <li>Queenside castling can be safer if you control that side</li>
      <li>Don't wait too long—losing castling rights limits your defensive options</li>
    </ul>

    <h4>Escape Routes</h4>
    <ul>
      <li>Keep escape squares available around your king</li>
      <li>Be aware of which attack board your king could flee to if needed</li>
      <li>Don't let your own pieces block king movement</li>
    </ul>

    <h3>Opening Principles</h3>

    <h4>Development</h4>
    <ul>
      <li>Move pieces off the starting attack boards to activate them</li>
      <li>Develop knights and bishops to the main boards early</li>
      <li>Don't move attack boards too early—develop pieces first</li>
    </ul>

    <h4>Center Control</h4>
    <ul>
      <li>The Neutral board (N) is the "center" of the 3D structure</li>
      <li>Control central squares on the Neutral board for maximum piece activity</li>
      <li>Central control helps coordinate attacks across all three levels</li>
    </ul>

    <h4>Pawn Structure</h4>
    <ul>
      <li>Pawns on main boards provide structural stability</li>
      <li>Advance pawns carefully—they can't move backward</li>
      <li>Use pawns to control key squares and support piece advancement</li>
    </ul>

    <h3>Endgame Considerations</h3>

    <h4>Attack Board Mobility</h4>
    <ul>
      <li>In the endgame, empty attack boards become very mobile</li>
      <li>Use boards to cut off enemy king's escape routes</li>
      <li>Repositioning boards can create promotion opportunities</li>
    </ul>

    <h4>Pawn Promotion Geometry</h4>
    <ul>
      <li>Remember which files have dynamic promotion ranks</li>
      <li>Moving attack boards can change promotion requirements</li>
      <li>Create promotion threats on multiple levels simultaneously</li>
    </ul>

    <h4>King Activity</h4>
    <ul>
      <li>In the endgame, activate your king</li>
      <li>Kings can move between levels to support pawns or attack enemy pawns</li>
      <li>Use king to control key squares across multiple boards</li>
    </ul>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Master's Tip:</strong> The key to 3D chess is visualization. Train yourself
      to see the board from multiple angles and always consider vertical relationships
      between pieces. With practice, 3D patterns will become as natural as 2D chess tactics.
    </p>
  </>
);

// ============================================================================
// SECTION 11: NOTATION REFERENCE
// ============================================================================

const NotationContent = (
  <>
    <h2>Notation Reference</h2>
    <p>
      Understanding the notation system helps you read move history and communicate about
      positions in 3D Tri-Dimensional Chess.
    </p>

    <h3>Square Notation</h3>

    <h4>Main Board Squares</h4>
    <p>
      Format: <code>&lt;file&gt;&lt;rank&gt;&lt;level&gt;</code>
    </p>
    <ul>
      <li><code>a1W</code> = file a, rank 1, White level</li>
      <li><code>b4N</code> = file b, rank 4, Neutral level</li>
      <li><code>d8B</code> = file d, rank 8, Black level</li>
    </ul>
    <p>
      <strong>Files:</strong> <code>a, b, c, d</code> (left to right)
      <br />
      <strong>Ranks:</strong> <code>1-8</code> (depends on level)
      <br />
      <strong>Levels:</strong> <code>W</code> (White), <code>N</code> (Neutral), <code>B</code> (Black)
    </p>

    <h4>Attack Board Squares</h4>
    <p>
      Format: <code>&lt;file&gt;&lt;rank&gt;&lt;board&gt;</code>
    </p>
    <ul>
      <li><code>z0QL1</code> = file z, rank 0, Queen's Line pin 1</li>
      <li><code>e9KL6</code> = file e, rank 9, King's Line pin 6</li>
      <li><code>a4QL2</code> = file a, rank 4, Queen's Line pin 2</li>
    </ul>
    <p>
      <strong>QL Files:</strong> <code>z, a</code> (Queen's Line, left side)
      <br />
      <strong>KL Files:</strong> <code>d, e</code> (King's Line, right side)
      <br />
      <strong>Pins:</strong> <code>1-6</code> (numbered along each track)
    </p>

    <h3>Move Notation</h3>

    <h4>Piece Moves</h4>
    <p>
      Format: <code>&lt;from&gt;-&lt;to&gt;</code>
    </p>
    <ul>
      <li><code>a2W-a3W</code> = piece moves from a2W to a3W</li>
      <li><code>b4N-c5B</code> = piece moves from b4N to c5B (cross-level)</li>
      <li><code>z1QL1-a2W</code> = piece moves from attack board to main board</li>
    </ul>

    <h4>Attack Board Moves</h4>
    <p>
      Format: <code>&lt;boardId&gt;: &lt;from&gt;-&lt;to&gt;</code>
    </p>
    <ul>
      <li><code>QL2: z4QL2-z4QL5</code> = QL board moves from pin 2 to pin 5</li>
      <li><code>KL1: d0KL1-d2KL3</code> = KL board moves from pin 1 to pin 3</li>
    </ul>

    <h4>Rotation Indicator</h4>
    <p>
      When a piece arrives at the rotated position after attack board transport:
    </p>
    <ul>
      <li><code>QL2: z4QL2-a5QL5^180</code> = passenger rotated 180° on arrival</li>
    </ul>

    <h3>Special Move Symbols</h3>

    <h4>Castling</h4>
    <ul>
      <li><strong>Kingside:</strong> Shown as king move within same board</li>
      <li><strong>Queenside:</strong> Shown as king move across boards</li>
      <li>Example: <code>e0KL1-d0KL1</code> (kingside castle on KL1)</li>
      <li>Example: <code>e0KL1-a0QL1</code> (queenside castle across bridge)</li>
    </ul>

    <h4>En Passant</h4>
    <ul>
      <li>Shown as normal pawn capture</li>
      <li>Example: <code>c5N-b6N</code> (en passant capture)</li>
      <li>The captured pawn is implicitly at b5N</li>
    </ul>

    <h4>Pawn Promotion</h4>
    <ul>
      <li>May be indicated with promotion piece</li>
      <li>Example: <code>c8B=Q</code> (pawn promotes to Queen)</li>
      <li>Piece letters: Q (Queen), R (Rook), B (Bishop), N (Knight)</li>
    </ul>

    <h3>Piece Abbreviations</h3>
    <table style={{ width: '100%', marginBottom: '16px', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--lcars-divider)' }}>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-orange)' }}>Piece</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-orange)' }}>Symbol</th>
        </tr>
      </thead>
      <tbody>
        <tr><td style={{ padding: '8px' }}>King</td><td style={{ padding: '8px' }}><code>K</code></td></tr>
        <tr><td style={{ padding: '8px' }}>Queen</td><td style={{ padding: '8px' }}><code>Q</code></td></tr>
        <tr><td style={{ padding: '8px' }}>Rook</td><td style={{ padding: '8px' }}><code>R</code></td></tr>
        <tr><td style={{ padding: '8px' }}>Bishop</td><td style={{ padding: '8px' }}><code>B</code></td></tr>
        <tr><td style={{ padding: '8px' }}>Knight</td><td style={{ padding: '8px' }}><code>N</code></td></tr>
        <tr><td style={{ padding: '8px' }}>Pawn</td><td style={{ padding: '8px' }}><code>P</code> (often omitted)</td></tr>
      </tbody>
    </table>

    <h3>Reading Move History</h3>
    <p>
      The Move History panel shows moves in chronological order:
    </p>
    <ul>
      <li>Each move is numbered (1, 2, 3, ...)</li>
      <li>Piece moves use from-to notation</li>
      <li>Attack board moves include the board ID prefix</li>
      <li>Color-coded borders indicate piece color or board ownership</li>
    </ul>

    <h3>Example Game Sequence</h3>
    <pre style={{
      background: '#0b0b0b',
      padding: '12px',
      borderRadius: '8px',
      fontSize: '13px',
      lineHeight: '1.6'
    }}>
{`1. a2W-a3W           (White pawn advances)
2. z8QL6-z7QL6       (Black pawn advances on QL6)
3. b1W-c3N           (White knight develops to Neutral level)
4. QL6: z8QL6-z6QL4  (Black moves QL board from pin 6 to pin 4)
5. c3N-d5B           (White knight moves to Black level)
6. d9KL6-z9QL6       (Black castles queenside across bridge)
`}
    </pre>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Note:</strong> Notation may vary slightly between implementations. This system
      is designed for clarity and unambiguous square identification in 3D space.
    </p>
  </>
);

// ============================================================================
// SECTION 12: APPENDIX - COMPLETE RULE TABLES
// ============================================================================

const AppendixContent = (
  <>
    <h2>Appendix: Complete Rule Tables</h2>

    <h3>Pin Adjacency Graph</h3>
    <p>
      Each attack board pin connects to specific adjacent pins. Boards can only move
      between adjacent pins.
    </p>

    <h4>Queen's Line (QL) Adjacencies</h4>
    <table style={{ width: '100%', marginBottom: '16px', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--lcars-divider)' }}>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>Pin</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>Adjacent Pins</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>Count</th>
        </tr>
      </thead>
      <tbody>
        <tr><td style={{ padding: '8px' }}><strong>QL1</strong></td><td style={{ padding: '8px' }}>QL2, KL1, KL2</td><td style={{ padding: '8px' }}>3</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>QL2</strong></td><td style={{ padding: '8px' }}>QL1, QL3, KL2, KL3</td><td style={{ padding: '8px' }}>4</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>QL3</strong></td><td style={{ padding: '8px' }}>QL2, QL4, KL2, KL3, KL4</td><td style={{ padding: '8px' }}>5</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>QL4</strong></td><td style={{ padding: '8px' }}>QL3, QL5, KL3, KL4, KL5</td><td style={{ padding: '8px' }}>5</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>QL5</strong></td><td style={{ padding: '8px' }}>QL4, QL6, KL4, KL5</td><td style={{ padding: '8px' }}>4</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>QL6</strong></td><td style={{ padding: '8px' }}>QL5, KL5, KL6</td><td style={{ padding: '8px' }}>3</td></tr>
      </tbody>
    </table>

    <h4>King's Line (KL) Adjacencies</h4>
    <table style={{ width: '100%', marginBottom: '16px', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--lcars-divider)' }}>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>Pin</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>Adjacent Pins</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>Count</th>
        </tr>
      </thead>
      <tbody>
        <tr><td style={{ padding: '8px' }}><strong>KL1</strong></td><td style={{ padding: '8px' }}>KL2, QL1, QL2</td><td style={{ padding: '8px' }}>3</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>KL2</strong></td><td style={{ padding: '8px' }}>KL1, KL3, QL2, QL3</td><td style={{ padding: '8px' }}>4</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>KL3</strong></td><td style={{ padding: '8px' }}>KL2, KL4, QL2, QL3, QL4</td><td style={{ padding: '8px' }}>5</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>KL4</strong></td><td style={{ padding: '8px' }}>KL3, KL5, QL3, QL4, QL5</td><td style={{ padding: '8px' }}>5</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>KL5</strong></td><td style={{ padding: '8px' }}>KL4, KL6, QL4, QL5</td><td style={{ padding: '8px' }}>4</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>KL6</strong></td><td style={{ padding: '8px' }}>KL5, QL5, QL6</td><td style={{ padding: '8px' }}>3</td></tr>
      </tbody>
    </table>

    <h3>Promotion Geometry Reference</h3>
    <p>
      Complete table of promotion ranks for all files:
    </p>

    <table style={{ width: '100%', marginBottom: '16px', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--lcars-divider)' }}>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>File</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>White Promotes At</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>Black Promotes At</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>Type</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style={{ padding: '8px' }}><code>z</code></td>
          <td style={{ padding: '8px' }}>Rank 0 (QL)</td>
          <td style={{ padding: '8px' }}>Rank 9 (QL)</td>
          <td style={{ padding: '8px' }}>Fixed outer</td>
        </tr>
        <tr>
          <td style={{ padding: '8px' }}><code>a</code></td>
          <td style={{ padding: '8px' }}>Rank 0 or 1</td>
          <td style={{ padding: '8px' }}>Rank 9 or 8</td>
          <td style={{ padding: '8px' }}>Dynamic corner</td>
        </tr>
        <tr>
          <td style={{ padding: '8px' }}><code>b</code></td>
          <td style={{ padding: '8px' }}>Rank 1 (W)</td>
          <td style={{ padding: '8px' }}>Rank 8 (B)</td>
          <td style={{ padding: '8px' }}>Fixed mid</td>
        </tr>
        <tr>
          <td style={{ padding: '8px' }}><code>c</code></td>
          <td style={{ padding: '8px' }}>Rank 1 (W)</td>
          <td style={{ padding: '8px' }}>Rank 8 (B)</td>
          <td style={{ padding: '8px' }}>Fixed mid</td>
        </tr>
        <tr>
          <td style={{ padding: '8px' }}><code>d</code></td>
          <td style={{ padding: '8px' }}>Rank 0 or 1</td>
          <td style={{ padding: '8px' }}>Rank 9 or 8</td>
          <td style={{ padding: '8px' }}>Dynamic corner</td>
        </tr>
        <tr>
          <td style={{ padding: '8px' }}><code>e</code></td>
          <td style={{ padding: '8px' }}>Rank 0 (KL)</td>
          <td style={{ padding: '8px' }}>Rank 9 (KL)</td>
          <td style={{ padding: '8px' }}>Fixed outer</td>
        </tr>
      </tbody>
    </table>

    <p>
      <strong>Dynamic corner files (a, d):</strong> Promotion rank depends on attack board overhang.
      <br />
      • With overhang: rank 0 (White) or 9 (Black)
      <br />
      • Without overhang: rank 1 (White) or 8 (Black)
    </p>

    <h3>Initial Setup - All Piece Positions</h3>

    <h4>White Pieces</h4>
    <table style={{ width: '100%', marginBottom: '16px', borderCollapse: 'collapse', fontSize: '13px' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--lcars-divider)' }}>
          <th style={{ textAlign: 'left', padding: '6px', color: 'var(--lcars-peach)' }}>Board</th>
          <th style={{ textAlign: 'left', padding: '6px', color: 'var(--lcars-peach)' }}>Piece</th>
          <th style={{ textAlign: 'left', padding: '6px', color: 'var(--lcars-peach)' }}>Square</th>
        </tr>
      </thead>
      <tbody>
        <tr><td style={{ padding: '6px' }}>QL1</td><td style={{ padding: '6px' }}>Rook</td><td style={{ padding: '6px' }}><code>z0QL1</code></td></tr>
        <tr><td style={{ padding: '6px' }}>QL1</td><td style={{ padding: '6px' }}>Queen</td><td style={{ padding: '6px' }}><code>a0QL1</code></td></tr>
        <tr><td style={{ padding: '6px' }}>QL1</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>z1QL1</code></td></tr>
        <tr><td style={{ padding: '6px' }}>QL1</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>a1QL1</code></td></tr>
        <tr><td style={{ padding: '6px' }}>KL1</td><td style={{ padding: '6px' }}>King</td><td style={{ padding: '6px' }}><code>d0KL1</code></td></tr>
        <tr><td style={{ padding: '6px' }}>KL1</td><td style={{ padding: '6px' }}>Rook</td><td style={{ padding: '6px' }}><code>e0KL1</code></td></tr>
        <tr><td style={{ padding: '6px' }}>KL1</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>d1KL1</code></td></tr>
        <tr><td style={{ padding: '6px' }}>KL1</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>e1KL1</code></td></tr>
        <tr><td style={{ padding: '6px' }}>W</td><td style={{ padding: '6px' }}>Knight</td><td style={{ padding: '6px' }}><code>a1W</code></td></tr>
        <tr><td style={{ padding: '6px' }}>W</td><td style={{ padding: '6px' }}>Bishop</td><td style={{ padding: '6px' }}><code>b1W</code></td></tr>
        <tr><td style={{ padding: '6px' }}>W</td><td style={{ padding: '6px' }}>Bishop</td><td style={{ padding: '6px' }}><code>c1W</code></td></tr>
        <tr><td style={{ padding: '6px' }}>W</td><td style={{ padding: '6px' }}>Knight</td><td style={{ padding: '6px' }}><code>d1W</code></td></tr>
        <tr><td style={{ padding: '6px' }}>W</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>a2W</code></td></tr>
        <tr><td style={{ padding: '6px' }}>W</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>b2W</code></td></tr>
        <tr><td style={{ padding: '6px' }}>W</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>c2W</code></td></tr>
        <tr><td style={{ padding: '6px' }}>W</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>d2W</code></td></tr>
      </tbody>
    </table>

    <h4>Black Pieces</h4>
    <table style={{ width: '100%', marginBottom: '16px', borderCollapse: 'collapse', fontSize: '13px' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--lcars-divider)' }}>
          <th style={{ textAlign: 'left', padding: '6px', color: 'var(--lcars-peach)' }}>Board</th>
          <th style={{ textAlign: 'left', padding: '6px', color: 'var(--lcars-peach)' }}>Piece</th>
          <th style={{ textAlign: 'left', padding: '6px', color: 'var(--lcars-peach)' }}>Square</th>
        </tr>
      </thead>
      <tbody>
        <tr><td style={{ padding: '6px' }}>QL6</td><td style={{ padding: '6px' }}>Rook</td><td style={{ padding: '6px' }}><code>z9QL6</code></td></tr>
        <tr><td style={{ padding: '6px' }}>QL6</td><td style={{ padding: '6px' }}>Queen</td><td style={{ padding: '6px' }}><code>a9QL6</code></td></tr>
        <tr><td style={{ padding: '6px' }}>QL6</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>z8QL6</code></td></tr>
        <tr><td style={{ padding: '6px' }}>QL6</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>a8QL6</code></td></tr>
        <tr><td style={{ padding: '6px' }}>KL6</td><td style={{ padding: '6px' }}>King</td><td style={{ padding: '6px' }}><code>d9KL6</code></td></tr>
        <tr><td style={{ padding: '6px' }}>KL6</td><td style={{ padding: '6px' }}>Rook</td><td style={{ padding: '6px' }}><code>e9KL6</code></td></tr>
        <tr><td style={{ padding: '6px' }}>KL6</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>d8KL6</code></td></tr>
        <tr><td style={{ padding: '6px' }}>KL6</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>e8KL6</code></td></tr>
        <tr><td style={{ padding: '6px' }}>B</td><td style={{ padding: '6px' }}>Knight</td><td style={{ padding: '6px' }}><code>a8B</code></td></tr>
        <tr><td style={{ padding: '6px' }}>B</td><td style={{ padding: '6px' }}>Bishop</td><td style={{ padding: '6px' }}><code>b8B</code></td></tr>
        <tr><td style={{ padding: '6px' }}>B</td><td style={{ padding: '6px' }}>Bishop</td><td style={{ padding: '6px' }}><code>c8B</code></td></tr>
        <tr><td style={{ padding: '6px' }}>B</td><td style={{ padding: '6px' }}>Knight</td><td style={{ padding: '6px' }}><code>d8B</code></td></tr>
        <tr><td style={{ padding: '6px' }}>B</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>a7B</code></td></tr>
        <tr><td style={{ padding: '6px' }}>B</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>b7B</code></td></tr>
        <tr><td style={{ padding: '6px' }}>B</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>c7B</code></td></tr>
        <tr><td style={{ padding: '6px' }}>B</td><td style={{ padding: '6px' }}>Pawn</td><td style={{ padding: '6px' }}><code>d7B</code></td></tr>
      </tbody>
    </table>

    <h3>Square Colors (Light/Dark)</h3>
    <p>
      Bishops stay on their starting square color throughout the game, even when moving
      between levels. Here's a reference for square colors:
    </p>

    <h4>Color Pattern Rules</h4>
    <ul>
      <li>Square colors alternate like a traditional chessboard</li>
      <li><code>a1W</code> is a dark square</li>
      <li>Colors alternate across files and ranks</li>
      <li>Pattern continues across all levels</li>
    </ul>

    <p style={{ fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Quick Reference:</strong> On the board, squares labeled with file+rank coordinates
      maintain the traditional chess coloring pattern. You can verify by looking at the rendered
      board—light and dark squares alternate as expected.
    </p>

    <h3>Movement Summary</h3>
    <table style={{ width: '100%', marginBottom: '16px', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--lcars-divider)' }}>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>Piece</th>
          <th style={{ textAlign: 'left', padding: '8px', color: 'var(--lcars-peach)' }}>3D Movement Pattern</th>
        </tr>
      </thead>
      <tbody>
        <tr><td style={{ padding: '8px' }}><strong>Pawn</strong></td><td style={{ padding: '8px' }}>Forward 1 (or 2 initial), diagonal capture, vertical via shadow</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>Rook</strong></td><td style={{ padding: '8px' }}>Straight lines (rank/file), vertical between levels</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>Knight</strong></td><td style={{ padding: '8px' }}>L-shape (2+1) in any plane, can jump, 3D patterns</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>Bishop</strong></td><td style={{ padding: '8px' }}>Diagonals in any plane, maintains square color</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>Queen</strong></td><td style={{ padding: '8px' }}>Rook + Bishop combined, full 3D mobility</td></tr>
        <tr><td style={{ padding: '8px' }}><strong>King</strong></td><td style={{ padding: '8px' }}>One square any direction, can castle on attack boards</td></tr>
      </tbody>
    </table>

    <p style={{ marginTop: '24px', fontStyle: 'italic', color: 'var(--lcars-cyan)' }}>
      <strong>Reference Note:</strong> This appendix provides quick lookup tables for common
      questions. For detailed rules and explanations, see the corresponding sections in the
      main rules.
    </p>
  </>
);

// ============================================================================
// EXPORT: RULE SECTIONS ARRAY
// ============================================================================

export const RULE_SECTIONS: RuleSection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    content: IntroductionContent,
  },
  {
    id: 'board-structure',
    title: 'Board Structure',
    content: BoardStructureContent,
  },
  {
    id: 'piece-movement',
    title: 'Piece Movement',
    content: PieceMovementContent,
  },
  {
    id: 'attack-boards',
    title: 'Attack Boards',
    content: AttackBoardContent,
  },
  {
    id: 'castling',
    title: 'Castling',
    content: CastlingContent,
  },
  {
    id: 'promotion',
    title: 'Pawn Promotion',
    content: PromotionContent,
  },
  {
    id: 'en-passant',
    title: 'En Passant',
    content: EnPassantContent,
  },
  {
    id: 'check-mate',
    title: 'Check & Mate',
    content: CheckMateContent,
  },
  {
    id: 'controls',
    title: 'Game Controls',
    content: ControlsContent,
  },
  {
    id: 'strategy',
    title: 'Strategy Tips',
    content: StrategyContent,
  },
  {
    id: 'notation',
    title: 'Notation',
    content: NotationContent,
  },
  {
    id: 'appendix',
    title: 'Appendix',
    content: AppendixContent,
  },
];
