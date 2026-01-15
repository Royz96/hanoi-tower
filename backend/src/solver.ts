export interface Move {
  disk: number;
  from: string;
  to: string;
}

export interface Solution {
  moves: Move[];
  totalMoves: number;
  solvingTime: number;
}

export function solve(diskCount: number): Solution {
  if (diskCount < 1 || diskCount > 50) {
    throw new Error('Disk count must be between 1 and 50');
  }

  const moves: Move[] = [];
  const startTime = performance.now();

  hanoi(diskCount, 'A', 'C', 'B', moves);

  const endTime = performance.now();

  return {
    moves,
    totalMoves: moves.length,
    solvingTime: Math.round((endTime - startTime) * 1000) / 1000,
  };
}

function hanoi(
  n: number,
  source: string,
  destination: string,
  auxiliary: string,
  moves: Move[]
): void {
  if (n === 1) {
    moves.push({ disk: n, from: source, to: destination });
    return;
  }

  hanoi(n - 1, source, auxiliary, destination, moves);
  moves.push({ disk: n, from: source, to: destination });
  hanoi(n - 1, auxiliary, destination, source, moves);
}
