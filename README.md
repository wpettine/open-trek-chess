# Opensource Tri-Dimensional Chess

![](./public/Kirk_and_Spock_Playing_Chess.webp)

Vibe-coded by Warren Pettine + AI crew (Devin, Claude Code, Cursor, ChatGPT) in October 2025.

## About

This implementation follows the Meder rules with a coordinate-first engine:
- **Pre-computed world grid**: every main square and every attack-board instance (24 total: 6 pins × 2 tracks × 2 rotations) is baked into a single `ChessWorld` object — no runtime rotation math.
- **Visibility-toggled attack boards**: moving a board means swapping which pre-created instance is visible, keeping coordinates stable for rules and rendering.
- **Complete rule validation** across levels: passenger handling on attack boards, vertical shadow constraints, arrivals, promotions, and castling on moving boards.
- **3D visualization** powered by Three.js with configurable themes and piece sets.
- **Check and checkmate detection** (in progress).

The coordinate system with attack boards pre-instanced at every pin location is the key innovation that makes the Meder system practical to implement programmatically.

## Reference Docs

Authoritative design and rules live in `reference_docs/`:
- `RULES_AND_IMPLEMENTATION.md` — unified rules + implementation guide; includes arrival mapping, adjacency, and JSON snippets.
- `CODE_ARCHITECTURE.md` — how the world grid, attack-board visibility system, and validation layers fit together; describes the pre-instanced boards at every pin.
- `THEME_GUIDE.md` — how to retheme boards, pillars, and lighting via `src/config/theme.ts`.
- `PIECE_SETS.md` — switching GLTF/GLB piece models.
- `ORIGINAL_MEDER_RULES.md` — scanned/txt source rules from Jens Meder for historical reference.
- Diagrams: `piece_coordinates_1.png` (boards) and `piece_coordinates_2.png` (initial placement).

If you only read one file, start with `RULES_AND_IMPLEMENTATION.md` for the current coordinate system and transport rules.

## Coordinate System at a Glance

- **Notation:** `<file><rank><level>` (e.g., `z4QL2`, `d0KL1`, `b4N`), where levels include main boards `W/N/B` and attack-board instances `{Track}{Pin}:{Rotation}`.
- **Pre-instanced attack boards:** 24 total (6 pins × 2 tracks × 2 rotations). Only four are visible at once; moving a board = hiding the old instance and showing the new one.
- **Tracks and pins:** Queen’s Line (z/a files) and King’s Line (d/e files) each have pins 1–6 with fixed rank pairs. Adjacency enables sideways transport across tracks.
- **Why it matters:** With every possible attack-board position materialized up front, rules stay deterministic and the Meder transport system can be enforced without runtime coordinate math.

## Getting Started

### Prerequisites

- Node.js v20.19+ (required for Vite 7 and @vitejs/plugin-react 5)
- npm or pnpm
### Installation

```bash
# Clone the repository
git clone https://github.com/wpettine/open_tri_dim_chess.git
cd open_tri_dim_chess

# Install dependencies
npm install
```

### Running the Game

Start the development server:

```bash
npm run dev
```

The game will be available at `http://localhost:5173` (or the next available port). The development server supports hot module reloading, so changes will be reflected automatically.

### Running Tests

Run all tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm test -- --watch
```

Run a specific test file:

```bash
npm test -- boardMovement.test.ts
```

### Code Quality

Lint the codebase:

```bash
npm run lint
```

Build for production:

```bash
npm run build
```

## Deployment

The app is configured to deploy to Vercel with 3D model assets served from Cloudflare R2 CDN.

**Live Demo**: [Coming soon - Deploy to Vercel]

For detailed deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).

Quick deploy:
```bash
git push origin main  # Vercel auto-deploys from GitHub
```

**Why CDN?** The 3D models (111MB) exceed Vercel's 100MB limit. By using Cloudflare R2, deployment is only 1.4MB.

## Project Structure

```
src/
├── components/          # React components
│   ├── Board3D/        # 3D board rendering with Three.js
│   └── UI/             # User interface components
├── engine/             # Chess game logic
│   ├── validation/     # Move and path validation
│   ├── world/          # World grid and board positions
│   └── initialSetup.ts # Initial piece placement
├── store/              # Zustand state management
└── config/             # Configuration and constants

reference_docs/         # Implementation guides and rules
├── RULES_AND_IMPLEMENTATION.md # Canonical rules + coordinate system
├── CODE_ARCHITECTURE.md        # World grid + visibility architecture
├── THEME_GUIDE.md              # Visual theming
├── PIECE_SETS.md               # Piece model sets
├── ORIGINAL_MEDER_RULES.md     # Source rules (reference)
├── piece_placement.json        # JSON start position
├── piece_coordinates_1.png     # Board layout
└── piece_coordinates_2.png     # Initial placement diagram
```

## Technologies

- **React 19** - UI framework
- **TypeScript 5.9** - Type-safe development
- **Three.js 0.169** - 3D graphics rendering
- **Zustand 5** - State management
- **Vitest 2** - Testing framework
- **Vite 7** - Build tool and dev server
## Documentation

Detailed documentation lives in `reference_docs/`:
- `RULES_AND_IMPLEMENTATION.md` — unified rules + implementation details, including adjacency, arrivals, and JSON snippets.
- `CODE_ARCHITECTURE.md` — how the coordinate system is precomputed and how attack boards toggle visibility instead of moving.
- `THEME_GUIDE.md` and `PIECE_SETS.md` — theming and model customization.
- `piece_placement.json` — machine-readable starting layout; diagrams in `piece_coordinates_1.png` and `piece_coordinates_2.png`.

### Camera Tuning Overlay

A small overlay is available to capture the current camera `position`, OrbitControls `target`, and camera `up` vector for fine-tuning view presets.

- Toggle overlay: press `Ctrl+Alt+C` (or click the overlay × button)
- Copy values: use the Copy buttons next to position/target/up
- Default visibility:
  - In development: enabled by default
  - In production: disabled by default; to enable by default set `THEME.debug.cameraOverlayDefault = true` in `src/config/theme.ts`

Workflow to tune a view (e.g., `side`):
1. Open the app, ensure the overlay is visible (`Ctrl+Alt+C` if hidden).
2. Pan/zoom/rotate to the desired framing.
3. Click Copy for `position`, `target`, and `up`.
4. Paste the arrays into `src/config/theme.ts` under `THEME.cameraPresets.side` for `position`, `target`, and `up`.
5. Reload and verify the preset.

## License

This project is open source and available under the MIT License.
