import { Board3D } from './components/Board3D/Board3D';
import { CameraControls } from './components/UI/CameraControls';
import CameraDebugOverlay from './components/UI/CameraDebugOverlay';
import { MoveHistory } from './components/UI/MoveHistory';
import GameStatus from './components/UI/GameStatus';
import { RulesButton } from './components/UI/RulesButton';
// import { CastleControls } from './components/UI/CastleControls'; // Hidden - using interactive gold square selection instead
import { useGameStore } from './store/gameStore';
import { logWorldCoordinates } from './utils/debugLogger';
import { useEffect } from 'react';
import ArrivalOverlay from './components/UI/ArrivalOverlay';
import PromotionOverlay from './components/UI/PromotionOverlay';
import { THEME } from './config/theme';

function App() {
  const world = useGameStore(state => state.world);
  const interactionMode = useGameStore(state => state.interactionMode);
  const arrivalOptions = useGameStore(state => state.arrivalOptions) || [];
  const selectedBoardId = useGameStore(state => state.selectedBoardId);
  const selectedToPinId = useGameStore(state => state.selectedToPinId || null);
  const moveAttackBoard = useGameStore(state => state.moveAttackBoard);
  const clearArrivalSelection = useGameStore(state => state.clearArrivalSelection!);

  useEffect(() => {
    logWorldCoordinates(world);
  }, [world]);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <Board3D />
      <CameraControls />
      <CameraDebugOverlay defaultVisible={THEME.debug?.cameraOverlayDefault ?? false} />
      <MoveHistory />
      <GameStatus />
      <RulesButton />
      {/* <CastleControls /> */}
      {interactionMode === 'selectArrival' && selectedBoardId && selectedToPinId && (
        <ArrivalOverlay
          options={arrivalOptions}
          onConfirm={(choice) => {
            moveAttackBoard(selectedBoardId, selectedToPinId, false, choice);
            clearArrivalSelection();
          }}
          onCancel={() => {
            clearArrivalSelection();
          }}
        />
      )}
      <PromotionOverlay />
    </div>
  );
}

export default App;
