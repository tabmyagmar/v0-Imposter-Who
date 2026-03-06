export type GamePhase = 
  | 'waiting' 
  | 'role-reveal' 
  | 'clue-phase' 
  | 'voting' 
  | 'results';

export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isImposter: boolean;
  clue?: string;
  votedFor?: string;
  color: string;
}

export interface GameState {
  roomCode: string;
  players: Player[];
  phase: GamePhase;
  secretWord?: string;
  currentPlayerIndex: number;
  timeRemaining: number;
  imposterGuess?: string;
  winner?: 'imposter' | 'group';
}

export interface RoomState {
  roomCode: string;
  players: Player[];
  hostId: string;
  gameStarted: boolean;
}

export const PLAYER_COLORS = [
  'bg-pink-500',
  'bg-cyan-500',
  'bg-amber-500',
  'bg-emerald-500',
  'bg-violet-500',
  'bg-orange-500',
  'bg-sky-500',
  'bg-rose-500',
];

export const SECRET_WORDS = [
  'Pizza', 'Beach', 'Guitar', 'Elephant', 'Rainbow',
  'Sunflower', 'Basketball', 'Volcano', 'Penguin', 'Treasure',
  'Waterfall', 'Carnival', 'Astronaut', 'Jungle', 'Tornado',
  'Fireworks', 'Dinosaur', 'Castle', 'Submarine', 'Rollercoaster',
  'Unicorn', 'Pancakes', 'Lightning', 'Butterfly', 'Snowman',
];
