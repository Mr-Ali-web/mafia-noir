export type SlideBoard = number[];

export const SLIDE_SIZE = 3;

export function solvedBoard(): SlideBoard {
  return [1, 2, 3, 4, 5, 6, 7, 8, 0];
}

export function canMove(board: SlideBoard, index: number): boolean {
  const blank = board.indexOf(0);
  const row = Math.floor(index / SLIDE_SIZE);
  const col = index % SLIDE_SIZE;
  const blankRow = Math.floor(blank / SLIDE_SIZE);
  const blankCol = blank % SLIDE_SIZE;
  return Math.abs(row - blankRow) + Math.abs(col - blankCol) === 1;
}

export function slide(board: SlideBoard, index: number): SlideBoard {
  if (!canMove(board, index)) return board;
  const next = [...board];
  const blank = next.indexOf(0);
  next[blank] = next[index];
  next[index] = 0;
  return next;
}

export function isSolved(board: SlideBoard): boolean {
  return board.every((tile, index) => (index === board.length - 1 ? tile === 0 : tile === index + 1));
}

export function solvable(board: SlideBoard): boolean {
  const tiles = board.filter((tile) => tile !== 0);
  let inversions = 0;
  for (let left = 0; left < tiles.length; left += 1) {
    for (let right = left + 1; right < tiles.length; right += 1) {
      if (tiles[left] > tiles[right]) inversions += 1;
    }
  }
  return inversions % 2 === 0;
}

export function shuffled(rand: () => number = Math.random): SlideBoard {
  let board = solvedBoard();
  let previousBlank = -1;
  for (let step = 0; step < 90; step += 1) {
    const blank = board.indexOf(0);
    const options = Array.from({ length: board.length }, (_, index) => index).filter(
      (index) => canMove(board, index) && index !== previousBlank,
    );
    if (options.length === 0) continue;
    const pick = options[Math.floor(rand() * options.length)];
    previousBlank = blank;
    board = slide(board, pick);
  }
  return isSolved(board) ? shuffled(rand) : board;
}
