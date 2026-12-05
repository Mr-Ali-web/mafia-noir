export interface MineBoard {
  size: number;
  mines: number;
  mine: boolean[];
  open: boolean[];
  flag: boolean[];
  exploded: boolean;
}

export function neighborIndexes(size: number, index: number): number[] {
  const row = Math.floor(index / size);
  const col = index % size;
  const result: number[] = [];
  for (let dr = -1; dr <= 1; dr += 1) {
    for (let dc = -1; dc <= 1; dc += 1) {
      if (dr === 0 && dc === 0) continue;
      const r = row + dr;
      const c = col + dc;
      if (r < 0 || c < 0 || r >= size || c >= size) continue;
      result.push(r * size + c);
    }
  }
  return result;
}

export function createBoard(
  size: number,
  mines: number,
  safeIndex: number | null = null,
  rand: () => number = Math.random,
): MineBoard {
  const total = size * size;
  const candidates = Array.from({ length: total }, (_, index) => index).filter(
    (index) => index !== safeIndex,
  );
  for (let index = candidates.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(rand() * (index + 1));
    [candidates[index], candidates[swap]] = [candidates[swap], candidates[index]];
  }
  const mine = Array.from({ length: total }, () => false);
  for (const index of candidates.slice(0, mines)) mine[index] = true;
  return {
    size,
    mines,
    mine,
    open: Array.from({ length: total }, () => false),
    flag: Array.from({ length: total }, () => false),
    exploded: false,
  };
}

export function mineCounts(board: MineBoard): number[] {
  return board.mine.map((isMine, index) =>
    isMine ? -1 : neighborIndexes(board.size, index).filter((next) => board.mine[next]).length,
  );
}

export function reveal(board: MineBoard, index: number): MineBoard {
  if (board.exploded || board.open[index] || board.flag[index]) return board;
  if (board.mine[index]) {
    return {
      ...board,
      exploded: true,
      open: board.open.map((value, cell) => value || board.mine[cell]),
    };
  }
  const open = [...board.open];
  const counts = mineCounts(board);
  const queue = [index];
  while (queue.length > 0) {
    const current = queue.pop() as number;
    if (open[current] || board.mine[current]) continue;
    open[current] = true;
    if (counts[current] === 0) {
      for (const next of neighborIndexes(board.size, current)) {
        if (!open[next] && !board.mine[next] && !board.flag[next]) queue.push(next);
      }
    }
  }
  return { ...board, open };
}

export function toggleFlag(board: MineBoard, index: number): MineBoard {
  if (board.exploded || board.open[index]) return board;
  const flag = [...board.flag];
  flag[index] = !flag[index];
  return { ...board, flag };
}

export function isWon(board: MineBoard): boolean {
  return board.mine.every((isMine, index) => isMine || board.open[index]);
}

export function flagsLeft(board: MineBoard): number {
  return board.mines - board.flag.filter(Boolean).length;
}
