
export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export interface TileData {
  id: number;
  value: number;
  position: [number, number]; // [row, col]
  mergedFrom?: [TileData, TileData];
}

export type Grid = (TileData | null)[][];

export interface GameState {
  grid: Grid;
  score: number;
  bestScore: number;
  gameOver: boolean;
  gameWon: boolean;
  status: 'playing' | 'won' | 'over';
}

export interface AIAdvice {
  suggestion: Direction | null;
  reasoning: string;
}
