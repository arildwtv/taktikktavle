
export type ToolType = 'select' | 'pen' | 'player' | 'ball';
export type CourtType = 'handball' | 'football' | 'basketball';

export interface Point {
  x: number;
  y: number;
}

export interface Path {
  id: string;
  color: string;
  points: Point[];
  width: number;
}

export interface Token {
  id: string;
  type: 'player' | 'ball';
  color: string;
  x: number;
  y: number;
  name?: string;
}

export interface BoardData {
  id: string;
  name: string;
  courtType: CourtType;
  paths: Path[];
  tokens: Token[];
  createdAt: number;
}

export interface AppState {
  boards: BoardData[];
  currentBoardId: string | null;
}
