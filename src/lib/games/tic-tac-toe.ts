export type Mark = "X" | "O";
export type Cell = Mark | null;
export type Board = Cell[];

export const LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function emptyBoard(): Board {
  return Array.from({ length: 9 }, () => null);
}

export function winner(board: Board): { mark: Mark; line: number[] } | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { mark: board[a] as Mark, line };
    }
  }
  return null;
}

export function isFull(board: Board): boolean {
  return board.every((cell) => cell !== null);
}

export function availableMoves(board: Board): number[] {
  return board.reduce<number[]>((acc, cell, index) => {
    if (cell === null) acc.push(index);
    return acc;
  }, []);
}

function other(mark: Mark): Mark {
  return mark === "X" ? "O" : "X";
}

function scoreBoard(board: Board, me: Mark, depth: number, cache: Map<string, number>): number {
  const result = winner(board);
  if (result) return result.mark === me ? 10 - depth : depth - 10;
  if (isFull(board)) return 0;

  const key = `${board.map((cell) => cell ?? "-").join("")}|${depth}|${me}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;

  const marks = board.filter((cell): cell is Mark => cell !== null);
  const turn: Mark = marks.length % 2 === 0 ? "X" : "O";
  const moves = availableMoves(board);
  if (turn === me) {
    let best = -Infinity;
    for (const index of moves) {
      board[index] = turn;
      best = Math.max(best, scoreBoard(board, me, depth + 1, cache));
      board[index] = null;
    }
    cache.set(key, best);
    return best;
  }
  let best = Infinity;
  for (const index of moves) {
    board[index] = turn;
    best = Math.min(best, scoreBoard(board, me, depth + 1, cache));
    board[index] = null;
  }
  cache.set(key, best);
  return best;
}

export function bestMove(board: Board, me: Mark): number | null {
  const moves = availableMoves(board);
  if (moves.length === 0) return null;
  const cache = new Map<string, number>();
  const turn: Mark = board.filter(Boolean).length % 2 === 0 ? "X" : "O";
  if (turn !== me) return null;

  let bestScore = -Infinity;
  let best: number | null = null;
  const centerDistance = (index: number) => {
    const row = Math.floor(index / 3);
    const column = index % 3;
    return Math.abs(row - 1) + Math.abs(column - 1);
  };
  const ordered = [...moves].sort((a, b) => centerDistance(a) - centerDistance(b));
  for (const index of ordered) {
    board[index] = me;
    const score = scoreBoard(board, me, 1, cache);
    board[index] = null;
    if (score > bestScore) {
      bestScore = score;
      best = index;
    }
  }
  return best;
}

export function chooseBotMove(board: Board, me: Mark): number | null {
  return bestMove(board, me);
}

export { other as otherMark };
