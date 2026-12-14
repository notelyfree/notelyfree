export type OriginalGameId = 'snake' | '2048' | 'breakout' | 'memory' | 'voxel';

export type GameAccent = 'lime' | 'magenta' | 'cyan' | 'orange' | 'violet';

export interface OriginalGame {
  id: OriginalGameId;
  title: string;
  kicker: string;
  description: string;
  category: 'Arcade' | 'Puzzle' | 'Sandbox';
  badge: string;
  controls: string;
  bestLabel: string;
  accent: GameAccent;
  duration: string;
}

export const originalGames: OriginalGame[] = [
  {
    id: 'snake',
    title: 'Snake',
    kicker: '01 // reflex',
    description: 'Eat the light. Do not fold back into yourself. A small classic with a short memory.',
    category: 'Arcade',
    badge: 'ORIGINAL',
    controls: 'Arrow keys · WASD · swipe · D-pad',
    bestLabel: 'BEST SCORE',
    accent: 'lime',
    duration: '2–8 MIN',
  },
  {
    id: '2048',
    title: '2048',
    kicker: '02 // numbers',
    description: 'Slide, merge, and make room. One undo is there for the move you already regret.',
    category: 'Puzzle',
    badge: 'ORIGINAL',
    controls: 'Arrow keys · WASD · swipe',
    bestLabel: 'BEST SCORE',
    accent: 'orange',
    duration: '5–20 MIN',
  },
  {
    id: 'breakout',
    title: 'Breakout',
    kicker: '03 // velocity',
    description: 'A neon wall, a moving paddle, and three levels of increasingly rude geometry.',
    category: 'Arcade',
    badge: 'ORIGINAL',
    controls: 'Mouse · touch · arrow keys',
    bestLabel: 'BEST SCORE',
    accent: 'magenta',
    duration: '3–10 MIN',
  },
  {
    id: 'memory',
    title: 'Memory Flip',
    kicker: '04 // recall',
    description: 'Turn two cards. Find the pairs. Try to beat your own move count before the clock does.',
    category: 'Puzzle',
    badge: 'ORIGINAL',
    controls: 'Click · tap',
    bestLabel: 'BEST MOVES',
    accent: 'cyan',
    duration: '2–6 MIN',
  },
  {
    id: 'voxel',
    title: 'Blockworld',
    kicker: '05 // build',
    description: 'A tiny Minecraft-inspired island you can reshape. Place, erase, orbit, and save it locally.',
    category: 'Sandbox',
    badge: 'ORIGINAL',
    controls: 'Orbit · click to place · shift-click to erase',
    bestLabel: 'LOCAL WORLD',
    accent: 'violet',
    duration: 'UNTIL LATE',
  },
];

export function getOriginalGame(id: string): OriginalGame | undefined {
  return originalGames.find((game) => game.id === id);
}
