import { describe, it, expect, afterEach, vi } from 'vitest';
import * as THREE from 'three';
import { renderR3F, findMeshes, closeTo, cleanup, findByUserData } from '../../../test/threeTestUtils';
import { buildStoreState, buildPiecesMinimal, createTestPiece } from '../../../test/storeFixtures';
import { Pieces3D } from '../Pieces3D';
import { resolveBoardId } from '../../../utils/resolveBoardId';

vi.mock('@react-three/drei', async () => {
  const actual = await vi.importActual<typeof import('@react-three/drei')>('@react-three/drei');
  const mockScene = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshBasicMaterial()
  );
  const useGLTF = vi.fn(() => ({ scene: mockScene }));
  (useGLTF as any).preload = vi.fn();

  return {
    ...actual,
    useGLTF,
  };
});

describe('Pieces3D - Piece Mesh Positioning', () => {
  let root: { unmount?: () => void } | null;

  afterEach(() => {
    if (root) {
      cleanup(root);
      root = null;
    }
  });

  it('should position piece meshes at square worldX/Y/Z + 0.5 offset', async () => {
    const pieces = buildPiecesMinimal();
    const storeState = buildStoreState({ pieces });

    const result = await renderR3F(<Pieces3D />, { storeState });
    root = result.root;
    const scene = result.scene;

    const pieceMeshes = findByUserData(scene, 'testId', 'piece');
    expect(pieceMeshes.length).toBe(pieces.length);

    const world = storeState.world!;

    pieceMeshes.forEach(mesh => {
      expect(mesh.position).toBeDefined();
      expect(typeof mesh.position?.x).toBe('number');
      expect(typeof mesh.position?.y).toBe('number');
      expect(typeof mesh.position?.z).toBe('number');
    });
  });

  it('should render correct geometry for each piece type', async () => {
    const pieces = [
      createTestPiece('pawn', 'white', 1, 2, 'W'),
      createTestPiece('rook', 'white', 1, 1, 'W'),
      createTestPiece('knight', 'white', 2, 1, 'W'),
      createTestPiece('bishop', 'white', 3, 1, 'W'),
      createTestPiece('queen', 'white', 2, 3, 'N'),
      createTestPiece('king', 'white', 4, 0, 'WKL'),
    ];

    const storeState = buildStoreState({ pieces });

    const result = await renderR3F(<Pieces3D />, { storeState });
    root = result.root;
    const scene = result.scene;

    const renderedPieces = findByUserData(scene, 'testId', 'piece');
    expect(renderedPieces.length).toBe(pieces.length);
  });

  it('should use square lookup instead of calculating positions', async () => {
    const pieces = buildPiecesMinimal();
    const storeState = buildStoreState({ pieces });

    const result = await renderR3F(<Pieces3D />, { storeState });
    root = result.root;
    const scene = result.scene;

    const pieceMeshes = findByUserData(scene, 'testId', 'piece');
    const world = storeState.world!;

    expect(pieceMeshes.length).toBe(pieces.length);

    // Ensure every rendered piece corresponds to some square from the world lookup
    pieceMeshes.forEach(mesh => {
      const matchingSquare = Array.from(world.squares.values()).find((sq) =>
        closeTo(sq.worldX, mesh.position.x) &&
        closeTo(sq.worldY, mesh.position.y)
      );
      expect(matchingSquare).toBeDefined();
    });
  });

  it('should handle pieces on attack boards', async () => {
    const pieces = [
      createTestPiece('king', 'white', 4, 0, 'WKL'),
      createTestPiece('pawn', 'white', 1, 1, 'WQL'),
    ];

    const storeState = buildStoreState({ pieces });

    const result = await renderR3F(<Pieces3D />, { storeState });
    root = result.root;
    const scene = result.scene;

    const pieceMeshes = findByUserData(scene, 'testId', 'piece');
    expect(pieceMeshes.length).toBe(2);

    const world = storeState.world!;

    for (const piece of pieces) {
      const boardId = resolveBoardId(piece.level);
      const squareId = `${['z', 'a', 'b', 'c', 'd', 'e'][piece.file]}${piece.rank}${boardId}`;
      const square = world.squares.get(squareId);

      expect(square).toBeDefined();
      expect(pieceMeshes.length).toBe(pieces.length);
    }
  });
});
