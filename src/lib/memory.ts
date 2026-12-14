export type MemoryDifficulty = 'easy' | 'medium' | 'hard';

export interface MemoryDifficultyConfig {
  label: string;
  columns: number;
  rows: number;
  pairs: number;
}

export const memoryDifficulties: Record<MemoryDifficulty, MemoryDifficultyConfig> = {
  easy: { label: 'Easy', columns: 4, rows: 4, pairs: 8 },
  medium: { label: 'Medium', columns: 5, rows: 4, pairs: 10 },
  hard: { label: 'Hard', columns: 6, rows: 5, pairs: 15 },
};

export const memorySymbols = [
  { symbol: '✦', tone: 'lime' },
  { symbol: '◆', tone: 'cyan' },
  { symbol: '●', tone: 'magenta' },
  { symbol: '▲', tone: 'orange' },
  { symbol: '✿', tone: 'rose' },
  { symbol: '☾', tone: 'violet' },
  { symbol: '☀', tone: 'amber' },
  { symbol: '♠', tone: 'slate' },
  { symbol: '♣', tone: 'teal' },
  { symbol: '♥', tone: 'red' },
  { symbol: '♦', tone: 'blue' },
  { symbol: '⚡', tone: 'yellow' },
  { symbol: '❄', tone: 'ice' },
  { symbol: '☁', tone: 'cloud' },
  { symbol: '✧', tone: 'pearl' },
];

export interface MemoryCard {
  id: string;
  symbol: string;
  tone: string;
  pairIndex: number;
}

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function buildDeck(
  difficulty: MemoryDifficulty,
  random: () => number = Math.random,
): MemoryCard[] {
  const { pairs } = memoryDifficulties[difficulty];
  const selected = memorySymbols.slice(0, pairs);
  const cards = selected.flatMap((item, pairIndex) => [
    {
      id: `${difficulty}-${pairIndex}-a`,
      symbol: item.symbol,
      tone: item.tone,
      pairIndex,
    },
    {
      id: `${difficulty}-${pairIndex}-b`,
      symbol: item.symbol,
      tone: item.tone,
      pairIndex,
    },
  ]);

  return shuffle(cards, random);
}
