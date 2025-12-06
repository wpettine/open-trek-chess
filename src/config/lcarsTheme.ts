export const LCARS_THEME = {
  colors: {
    bg: '#000000',
    ink: '#e6e6e6',
    inkDim: '#bdbdbd',
    divider: '#1c1c1c',

    // Core LCARS palette
    orange: '#ff9c4a',
    peach: '#ffb27f',
    salmon: '#ff7f6e',
    lilac: '#c9a7ff',
    violet: '#8e7fff',
    cyan: '#6fd2ff',
    blue: '#2b9aff',
    gold: '#f7d26a',
    rose: '#ff6fb3',
  },

  // Semantic colors for game states
  semantic: {
    error: '#ff3232',
    warning: '#ffa52e',
    success: '#64c864',
    info: '#4682b4',
    critical: '#ff0000',
    neutral: '#808080',
    promotionForced: '#ffd700',
    promotionOptional: '#64c864',
  },
  
  // Shape metrics
  radius: {
    xl: '24px',
    lg: '16px',
    pill: '999px',
  },
  
  spacing: {
    gap: '8px',
    gapSm: '4px',
    gapLg: '16px',
    pad: '12px',
    padSm: '8px',
    padLg: '16px',
    margin: '20px',
  },

  // Z-index hierarchy
  zIndex: {
    background: 10,      // AttackBoardControls
    controls: 100,       // CameraControls, RulesButton
    status: 200,         // GameStatus turn indicator
    panel: 210,          // MoveHistory
    modal: 1000,         // SaveLoadManager, RulesOverlay
  },
  
  // Typography
  typography: {
    fontFamily: 'Microgramma, sans-serif',
    fontSize: '14px',
    letterSpacing: '0.08em',
  },
  
  // Animation
  transition: {
    duration: '140ms',
    easing: 'ease',
  },
} as const;

