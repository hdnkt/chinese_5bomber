export interface Player {
  id: number;
  name: string;
  status: 'waiting' | 'correct' | 'incorrect' | 'active';
  answeredAtTime: number | null;
}

export interface Question {
  question: string;
  answers: string[];
}

export enum GameState {
  Lobby = 'LOBBY',
  Loading = 'LOADING',
  Playing = 'PLAYING',
  Result = 'RESULT',
}