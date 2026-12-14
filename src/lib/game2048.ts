export type Grid = number[][];
export type Direction = 'up' | 'down' | 'left' | 'right';

export const BOARD_SIZE = 4;

export function emptyGrid(): Grid {
  return Array.from({ length: BOARD_SIZE }, () => Array<number>(BOARD_SIZE).fill(0));
}

export function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row]);
}

export function slideLine(line: number[]): { line: number[]; score: number } {
  const compact = line.filter((value) => value !== 0);
  const merged: number[] = [];
  let score = 0;

  for (let index = 0; index < compact.length; index += 1) {
    if (index + 1 < compact.length && compact[index] === compact[index + 1]) {
      const value = compact[index] * 2;
      merged.push(value);
      score += value;
      index += 1;
    } else {
      merged.push(compact[index]);
    }
  }

  while (merged.length < BOARD_SIZE) {
    merged.push(0);
  }

  return { line: merged, score };
}

function transpose(grid: Grid): Grid {
  return grid[0].map((_, column) => grid.map((row) => row[column]));
}

function moveLeft(grid: Grid): { grid: Grid; score: number } {
  let score = 0;
  const moved = grid.map((row) => {
    const result = slideLine(row);
    score += result.score;
    return result.line;
  });
  return { grid: moved, score };
}

function moveRight(grid: Grid): { grid: Grid; score: number } {
  let score = 0;
  const moved = grid.map((row) => {
    const result = slideLine([...row].reverse());
    score += result.score;
    return result.line.reverse();
  });
  return { grid: moved, score };
}

export function moveGrid(
  grid: Grid,
  direction: Direction,
): { grid: Grid; score: number; moved: boolean } {
  let result: { grid: Grid; score: number };
  let before = cloneGrid(grid);

  if (direction === 'left') {
    result = moveLeft(grid);
  } else if (direction === 'right') {
    result = moveRight(grid);
  } else {
    const transposed = transpose(grid);
    before = transpose(before);
    result = direction === 'up' ? moveLeft(transposed) : moveRight(transposed);
    result = { grid: transpose(result.grid), score: result.score };
  }

  const moved = JSON.stringify(result.grid) !== JSON.stringify(before);
  return { ...result, moved };
}

export function emptyCells(grid: Grid): { row: number; column: number }[] {
  const cells: { row: number; column: number }[] = [];
  grid.forEach((row, rowIndex) => {
    row.forEach((value, columnIndex) => {
      if (value === 0) cells.push({ row: rowIndex, column: columnIndex });
    });
  });
  return cells;
}

export function spawnTile(grid: Grid, random: () => number = Math.random): Grid {
  const cells = emptyCells(grid);
  if (cells.length === 0) return cloneGrid(grid);

  const next = cloneGrid(grid);
  const cell = cells[Math.floor(random() * cells.length)];
  next[cell.row][cell.column] = random() < 0.9 ? 2 : 4;
  return next;
}

export function createInitialGrid(random: () => number = Math.random): Grid {
  return spawnTile(spawnTile(emptyGrid(), random), random);
}

export function canMove(grid: Grid): boolean {
  if (emptyCells(grid).length > 0) return true;

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let column = 0; column < BOARD_SIZE; column += 1) {
      const value = grid[row][column];
      if (column + 1 < BOARD_SIZE && grid[row][column + 1] === value) return true;
      if (row + 1 < BOARD_SIZE && grid[row + 1][column] === value) return true;
    }
  }

  return false;
}

export function hasWon(grid: Grid): boolean {
  return grid.some((row) => row.some((value) => value >= 2048));
}
