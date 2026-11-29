// Ember Clash — shared constants: arena, fighters, moves, match rules.
// Every number here is a design decision: jab is fast and short, kick reaches
// further, uppercut is slow but hits hard, the special lunges across the arena
// and leaves its user open if it misses.

export const ARENA = {
  width: 1280,
  height: 720,
  floorY: 620,
  leftWall: 40,
  rightWall: 1240,
  gravity: 2400,
};

export const MATCH = {
  roundTimeSeconds: 60,
  roundsToWin: 2,
  maxHealth: 100,
  roundIntroSeconds: 1.6,
  koSlowSeconds: 1.4,
  roundEndSeconds: 2.2,
};

// One fighter definition. Silhouette and palette are what make the two
// readable at a glance: Kestrel is tall, lean and crimson; Brine is broad,
// low and teal.
export const FIGHTERS = {
  kestrel: {
    id: 'kestrel',
    name: 'KESTREL',
    title: 'The Ember Falcon',
    body: '#e5484d',
    dark: '#8f1d22',
    trim: '#ffb454',
    accent: '#ffd166',
    width: 72,
    height: 176,
    walkSpeed: 320,
    jumpSpeed: 880,
    weight: 1.0,
  },
  brine: {
    id: 'brine',
    name: 'BRINE',
    title: 'The Tide Guardian',
    body: '#2aa198',
    dark: '#14534e',
    trim: '#7fe3d0',
    accent: '#a7f3e8',
    width: 90,
    height: 158,
    walkSpeed: 260,
    jumpSpeed: 800,
    weight: 1.25,
  },
};

// Move table. startup: frames before the hit lands; active: frames the
// hitbox lives; recovery: frames the fighter cannot act after it;
// range: reach in pixels from the fighter's front; damage and knockback
// are the price of missing the read.
export const MOVES = {
  jab: {
    id: 'jab',
    label: 'Jab',
    startup: 4,
    active: 3,
    recovery: 8,
    range: 78,
    damage: 5,
    knockback: 140,
    hitstop: 3,
    height: 0.62,
  },
  kick: {
    id: 'kick',
    label: 'Round Kick',
    startup: 8,
    active: 4,
    recovery: 14,
    range: 118,
    damage: 9,
    knockback: 260,
    hitstop: 5,
    height: 0.5,
  },
  uppercut: {
    id: 'uppercut',
    label: 'Ember Uppercut',
    startup: 12,
    active: 5,
    recovery: 20,
    range: 84,
    damage: 14,
    knockback: 420,
    hitstop: 7,
    height: 0.85,
    launches: true,
  },
  special: {
    id: 'special',
    label: 'Surge Rush',
    startup: 14,
    active: 8,
    recovery: 26,
    range: 150,
    damage: 16,
    knockback: 520,
    hitstop: 8,
    height: 0.55,
    lunge: 640,
    launches: true,
  },
};

// Default keyboard layout. Player one on the left hand, player two on the
// arrows; both share the same move names so the match-up is symmetric.
export const KEYS = {
  p1: {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    block: 'KeyS',
    jab: 'KeyF',
    kick: 'KeyG',
    uppercut: 'KeyR',
    special: 'KeyT',
  },
  p2: {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    block: 'ArrowDown',
    jab: 'KeyK',
    kick: 'KeyL',
    uppercut: 'KeyI',
    special: 'KeyO',
  },
};

export const FIXED_STEP = 1 / 60;
