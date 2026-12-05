export type Direction = "up" | "down" | "left" | "right";
export type Grid = number[];

export const SIZE = 4;
export const WIN_TILE = 2048;

export function emptyGrid(): Grid {
  return Array.from({ length: SIZE * SIZE }, () => 0);
}

export function slideLine(line: number[]): { line: number[]; score: number } {
  const values = line.filter((value) => value !== 0);
  const merged: number[] = [];
  let score = 0;
  for (let index = 0; index < values.length; index += 1) {
    if (index + 1 < values.length && values[index] === values[index + 1]) {
      const combined = values[index] * 2;
      merged.push(combined);
      score += combined;
      index += 1;
    } else {
      merged.push(values[index]);
    }
  }
  while (merged.length < SIZE) merged.push(0);
  return { line: merged, score };
}

function readLines(grid: Grid, direction: Direction): number[][] {
  const lines: number[][] = [];
  for (let index = 0; index < SIZE; index += 1) {
    const line: number[] = [];
    for (let offset = 0; offset < SIZE; offset += 1) {
      if (direction === "left") line.push(grid[index * SIZE + offset]);
      else if (direction === "right") line.push(grid[index * SIZE + (SIZE - 1 - offset)]);
      else if (direction === "up") line.push(grid[offset * SIZE + index]);
      else line.push(grid[(SIZE - 1 - offset) * SIZE + index]);
    }
    lines.push(line);
  }
  return lines;
}

function writeLines(lines: number[][], direction: Direction): Grid {
  const grid = emptyGrid();
  lines.forEach((line, index) => {
    line.forEach((value, offset) => {
      if (direction === "left") grid[index * SIZE + offset] = value;
      else if (direction === "right") grid[index * SIZE + (SIZE - 1 - offset)] = value;
      else if (direction === "up") grid[offset * SIZE + index] = value;
      else grid[(SIZE - 1 - offset) * SIZE + index] = value;
    });
  });
  return grid;
}

export function move(
  grid: Grid,
  direction: Direction,
): { grid: Grid; score: number; moved: boolean } {
  const lines = readLines(grid, direction);
  const results = lines.map((line) => slideLine(line));
  const next = writeLines(
    results.map((result) => result.line),
    direction,
  );
  const moved = next.some((value, index) => value !== grid[index]);
  const score = results.reduce((total, result) => total + result.score, 0);
  return { grid: moved ? next : grid, score, moved };
}

export function canMove(grid: Grid): boolean {
  if (grid.some((value) => value === 0)) return true;
  for (let row = 0; row < SIZE; row += 1) {
    for (let column = 0; column < SIZE; column += 1) {
      const value = grid[row * SIZE + column];
      if (column + 1 < SIZE && grid[row * SIZE + column + 1] === value) return true;
      if (row + 1 < SIZE && grid[(row + 1) * SIZE + column] === value) return true;
    }
  }
  return false;
}

export function hasWon(grid: Grid): boolean {
  return grid.some((value) => value >= WIN_TILE);
}

export function spawnTile(grid: Grid, rand: () => number = Math.random): Grid {
  const empty = grid.reduce<number[]>((acc, value, index) => {
    if (value === 0) acc.push(index);
    return acc;
  }, []);
  if (empty.length === 0) return grid;
  const target = empty[Math.floor(rand() * empty.length)];
  const next = grid.slice();
  next[target] = rand() < 0.9 ? 2 : 4;
  return next;
}

export function startGrid(rand: () => number = Math.random): Grid {
  return spawnTile(spawnTile(emptyGrid(), rand), rand);
}
