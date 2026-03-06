import type { Player, GameState, RoomState, GamePhase } from './game-types';
import { PLAYER_COLORS, SECRET_WORDS } from './game-types';

// In-memory storage for rooms
const rooms = new Map<string, RoomState & { game?: GameState }>();

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function generatePlayerId(): string {
  return Math.random().toString(36).substring(2, 15);
}

export function createRoom(playerName: string): { roomCode: string; playerId: string; room: RoomState } {
  let roomCode = generateRoomCode();
  while (rooms.has(roomCode)) {
    roomCode = generateRoomCode();
  }

  const playerId = generatePlayerId();
  const player: Player = {
    id: playerId,
    name: playerName,
    isHost: true,
    isImposter: false,
    color: PLAYER_COLORS[0],
  };

  const room: RoomState & { game?: GameState } = {
    roomCode,
    players: [player],
    hostId: playerId,
    gameStarted: false,
  };

  rooms.set(roomCode, room);
  return { roomCode, playerId, room };
}

export function joinRoom(roomCode: string, playerName: string): { success: boolean; playerId?: string; room?: RoomState; error?: string } {
  const room = rooms.get(roomCode.toUpperCase());
  
  if (!room) {
    return { success: false, error: 'Room not found' };
  }
  
  if (room.gameStarted) {
    return { success: false, error: 'Game already in progress' };
  }
  
  if (room.players.length >= 8) {
    return { success: false, error: 'Room is full' };
  }

  const playerId = generatePlayerId();
  const player: Player = {
    id: playerId,
    name: playerName,
    isHost: false,
    isImposter: false,
    color: PLAYER_COLORS[room.players.length % PLAYER_COLORS.length],
  };

  room.players.push(player);
  return { success: true, playerId, room };
}

export function getRoom(roomCode: string): (RoomState & { game?: GameState }) | null {
  return rooms.get(roomCode.toUpperCase()) || null;
}

export function startGame(roomCode: string, playerId: string): { success: boolean; error?: string } {
  const room = rooms.get(roomCode.toUpperCase());
  
  if (!room) {
    return { success: false, error: 'Room not found' };
  }
  
  if (room.hostId !== playerId) {
    return { success: false, error: 'Only host can start the game' };
  }
  
  if (room.players.length < 3) {
    return { success: false, error: 'Need at least 3 players' };
  }

  // Select random imposter
  const imposterIndex = Math.floor(Math.random() * room.players.length);
  const secretWord = SECRET_WORDS[Math.floor(Math.random() * SECRET_WORDS.length)];

  room.players.forEach((player, index) => {
    player.isImposter = index === imposterIndex;
    player.clue = undefined;
    player.votedFor = undefined;
  });

  room.gameStarted = true;
  room.game = {
    roomCode,
    players: room.players,
    phase: 'role-reveal',
    secretWord,
    currentPlayerIndex: 0,
    timeRemaining: 30,
  };

  return { success: true };
}

export function submitClue(roomCode: string, playerId: string, clue: string): { success: boolean; error?: string } {
  const room = rooms.get(roomCode.toUpperCase());
  
  if (!room || !room.game) {
    return { success: false, error: 'Game not found' };
  }

  const playerIndex = room.players.findIndex(p => p.id === playerId);
  if (playerIndex === -1) {
    return { success: false, error: 'Player not found' };
  }

  if (playerIndex !== room.game.currentPlayerIndex) {
    return { success: false, error: 'Not your turn' };
  }

  room.players[playerIndex].clue = clue;
  room.game.currentPlayerIndex++;

  // Check if all players have submitted clues
  if (room.game.currentPlayerIndex >= room.players.length) {
    room.game.phase = 'voting';
  }

  return { success: true };
}

export function submitVote(roomCode: string, playerId: string, votedForId: string): { success: boolean; error?: string } {
  const room = rooms.get(roomCode.toUpperCase());
  
  if (!room || !room.game) {
    return { success: false, error: 'Game not found' };
  }

  const player = room.players.find(p => p.id === playerId);
  if (!player) {
    return { success: false, error: 'Player not found' };
  }

  player.votedFor = votedForId;

  // Check if all players have voted
  const allVoted = room.players.every(p => p.votedFor);
  if (allVoted) {
    // Calculate results
    const voteCounts = new Map<string, number>();
    room.players.forEach(p => {
      if (p.votedFor) {
        voteCounts.set(p.votedFor, (voteCounts.get(p.votedFor) || 0) + 1);
      }
    });

    let maxVotes = 0;
    let votedOutId = '';
    voteCounts.forEach((count, id) => {
      if (count > maxVotes) {
        maxVotes = count;
        votedOutId = id;
      }
    });

    const imposter = room.players.find(p => p.isImposter);
    const votedOutIsImposter = votedOutId === imposter?.id;

    room.game.phase = 'results';
    room.game.winner = votedOutIsImposter ? 'group' : 'imposter';
  }

  return { success: true };
}

export function setPhase(roomCode: string, phase: GamePhase): { success: boolean; error?: string } {
  const room = rooms.get(roomCode.toUpperCase());
  
  if (!room || !room.game) {
    return { success: false, error: 'Game not found' };
  }

  room.game.phase = phase;
  return { success: true };
}

export function imposterGuess(roomCode: string, playerId: string, guess: string): { success: boolean; correct?: boolean; error?: string } {
  const room = rooms.get(roomCode.toUpperCase());
  
  if (!room || !room.game) {
    return { success: false, error: 'Game not found' };
  }

  const player = room.players.find(p => p.id === playerId);
  if (!player || !player.isImposter) {
    return { success: false, error: 'Only imposter can guess' };
  }

  const correct = guess.toLowerCase().trim() === room.game.secretWord?.toLowerCase().trim();
  room.game.imposterGuess = guess;
  
  if (correct) {
    room.game.winner = 'imposter';
  }

  return { success: true, correct };
}

export function playAgain(roomCode: string): { success: boolean; error?: string } {
  const room = rooms.get(roomCode.toUpperCase());
  
  if (!room) {
    return { success: false, error: 'Room not found' };
  }

  room.gameStarted = false;
  room.game = undefined;
  room.players.forEach(p => {
    p.isImposter = false;
    p.clue = undefined;
    p.votedFor = undefined;
  });

  return { success: true };
}

export function leaveRoom(roomCode: string, playerId: string): { success: boolean } {
  const room = rooms.get(roomCode.toUpperCase());
  
  if (!room) {
    return { success: false };
  }

  room.players = room.players.filter(p => p.id !== playerId);
  
  if (room.players.length === 0) {
    rooms.delete(roomCode.toUpperCase());
  } else if (room.hostId === playerId) {
    room.hostId = room.players[0].id;
    room.players[0].isHost = true;
  }

  return { success: true };
}
