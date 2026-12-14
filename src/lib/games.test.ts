import { describe, expect, it } from 'vitest';
import {
  canMove,
  createInitialGrid,
  emptyGrid,
  hasWon,
  moveGrid,
  slideLine,
  spawnTile,
} from './game2048';
import { buildDeck, memoryDifficulties, shuffle } from './memory';

describe('2048 logic', () => {
  it('merges each pair once and scores the result', () => {
    expect(slideLine([2, 2, 2, 2])).toEqual({ line: [4, 4, 0, 0], score: 8 });
    expect(slideLine([4, 0, 4, 4])).toEqual({ line: [8, 4, 0, 0], score: 8 });
    expect(slideLine([2, 4, 2, 4])).toEqual({ line: [2, 4, 2, 4], score: 0 });
  });

  it('moves and merges in every direction', () => {
    const grid = [
      [2, 0, 0, 2],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [4, 4, 0, 0],
    ];

    const left = moveGrid(grid, 'left');
    expect(left.moved).toBe(true);
    expect(left.grid[0]).toEqual([4, 0, 0, 0]);
    expect(left.grid[3]).toEqual([8, 0, 0, 0]);

    const right = moveGrid(grid, 'right');
    expect(right.grid[0]).toEqual([0, 0, 0, 4]);
    expect(right.grid[3]).toEqual([0, 0, 0, 8]);

    const up = moveGrid(grid, 'up');
    expect(up.grid[0]).toEqual([2, 4, 0, 2]);
    expect(up.grid[1]).toEqual([4, 0, 0, 0]);
  });

  it('reports a no-op when movement cannot change the board', () => {
    const grid = [
      [2, 4, 8, 16],
      [16, 8, 4, 2],
      [2, 4, 8, 16],
      [16, 8, 4, 2],
    ];
    expect(moveGrid(grid, 'left').moved).toBe(false);
  });

  it('spawns a tile only in an empty cell', () => {
    const grid = emptyGrid();
    grid[0][0] = 2;
    const next = spawnTile(grid, () => 0);
    expect(next[0][0]).toBe(2);
    expect(next.flat().filter((value) => value !== 0)).toHaveLength(2);
  });

  it('detects available moves and winning tiles', () => {
    const fullBlocked = [
      [2, 4, 2, 4],
      [4, 2, 4, 2],
      [2, 4, 2, 4],
      [4, 2, 4, 2],
    ];
    expect(canMove(fullBlocked)).toBe(false);
    expect(canMove(emptyGrid())).toBe(true);
    expect(hasWon(fullBlocked)).toBe(false);
    fullBlocked[2][2] = 2048;
    expect(hasWon(fullBlocked)).toBe(true);
  });

  it('creates an initial board with two tiles', () => {
    const grid = createInitialGrid(() => 0);
    expect(grid.flat().filter((value) => value !== 0)).toHaveLength(2);
  });
});

describe('memory deck logic', () => {
  it('shuffles without losing items', () => {
    const input = [1, 2, 3, 4];
    const output = shuffle(input, () => 0);
    expect(output).toHaveLength(4);
    expect([...output].sort()).toEqual(input);
  });

  it('creates the right number of pairs for every difficulty', () => {
    (Object.keys(memoryDifficulties) as (keyof typeof memoryDifficulties)[]).forEach(
      (difficulty) => {
        const deck = buildDeck(difficulty, () => 0.42);
        const pairs = new Set(deck.map((card) => card.pairIndex));
        expect(deck).toHaveLength(memoryDifficulties[difficulty].pairs * 2);
        expect(pairs.size).toBe(memoryDifficulties[difficulty].pairs);
      },
    );
  });
});
