// Harbor Cup: tuning constants for the pitch, the teams and the match.
// One place owns every number the rest of the game reads, so a balance
// change never means hunting through the physics or the AI.
export const PITCH = {
  x: 96,
  y: 168,
  w: 1088,
  h: 512,
  goalDepth: 34,
  goalHalf: 62,
  boxDepth: 118,
  boxHalf: 168,
  sixYardDepth: 52,
  sixYardHalf: 92,
  centerRadius: 78,
  cornerRadius: 18,
};

export const MATCH = {
  // Real seconds of play; the clock on screen scales them to a 90-minute match.
  lengthSeconds: 150,
  goalCelebrationSeconds: 3.0,
  kickoffPauseSeconds: 0.9,
  afterGoalResetSeconds: 0.4,
};

export const BALL = {
  radius: 9,
  friction: 0.985,
  stopSpeed: 6,
  maxShotSpeed: 780,
  passSpeed: 420,
  dribbleOffset: 16,
  maxHeight: 46,
};

export const PLAYER = {
  radius: 13,
  walkSpeed: 235,
  sprintSpeed: 330,
  accel: 1500,
  drag: 0.86,
  staminaMax: 100,
  sprintDrain: 26,
  staminaRegen: 13,
  tackleRange: 30,
  tackleCooldown: 1.1,
  passLead: 0.35,
};

export const TEAMS = {
  home: {
    key: 'home',
    name: 'Coral Strikers',
    short: 'COR',
    shirt: '#ff5a4e',
    shorts: '#ffffff',
    socks: '#ff5a4e',
    trim: '#7a1712',
    attackRight: true,
  },
  away: {
    key: 'away',
    name: 'Tide Rovers',
    short: 'TDE',
    shirt: '#1f9ec4',
    shorts: '#0d3b4d',
    socks: '#1f9ec4',
    trim: '#e8f6fb',
    attackRight: false,
  },
};

// 5-a-side formations: [x, y] in pitch fractions, goalkeeper first.
// Home attacks right, away attacks left; away spots are mirrored.
export const FORMATION = [
  { role: 'GK', x: 0.045, y: 0.5, number: 1 },
  { role: 'DF', x: 0.22, y: 0.28, number: 4 },
  { role: 'DF', x: 0.22, y: 0.72, number: 2 },
  { role: 'MF', x: 0.46, y: 0.5, number: 8 },
  { role: 'FW', x: 0.68, y: 0.5, number: 9 },
];

export const CROWD = {
  rowsTop: 3,
  rowsBottom: 3,
  cols: 96,
  palette: ['#ffd166', '#ef476f', '#06d6a0', '#f4f1de', '#8ecae6', '#ffb703', '#e07a5f', '#90be6d'],
};

export const CANVAS = { width: 1280, height: 800 };
