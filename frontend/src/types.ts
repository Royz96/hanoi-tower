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

export interface RodState {
  [key: string]: number[];
}

export type RodName = 'A' | 'B' | 'C';
