export type DebugTopic =
  | 'gameStore'
  | 'moveValidation'
  | 'castleValidation'
  | 'pathValidation'
  | 'worldMutation'
  | 'visibility'
  | 'pieces3D'
  | 'castleControls'
  | 'assets';

const DEBUG_FLAGS: Record<DebugTopic, boolean> = {
  gameStore: true,
  moveValidation: false,
  castleValidation: false,
  pathValidation: false,
  worldMutation: true,
  visibility: false,
  pieces3D: false,
  castleControls: false,
  assets: false,
};

export function setDebug(topic: DebugTopic, value: boolean): void {
  DEBUG_FLAGS[topic] = value;
}

export function debugLog(topic: DebugTopic, ...args: any[]): void {
  if (!DEBUG_FLAGS[topic]) return;
  console.log(...args);
}

export function getDebugFlags(): Record<DebugTopic, boolean> {
  return { ...DEBUG_FLAGS };
}

if (typeof window !== 'undefined') {
  (window as any).__lcarsDebug = {
    setDebug,
    getDebugFlags,
  };
}
