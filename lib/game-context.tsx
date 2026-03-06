'use client';

import { createContext, useContext, useState, useCallback, useEffect, useRef, ReactNode } from 'react';
import type { Player, GameState, RoomState, GamePhase } from './game-types';

interface GameContextType {
  roomState: RoomState | null;
  gameState: GameState | null;
  player: Player | null;
  playerId: string | null;
  isLoading: boolean;
  error: string | null;
  createRoom: (playerName: string) => Promise<{ success: boolean; roomCode?: string; error?: string }>;
  joinRoom: (roomCode: string, playerName: string) => Promise<{ success: boolean; error?: string }>;
  startGame: () => Promise<void>;
  submitClue: (clue: string) => Promise<void>;
  submitVote: (votedForId: string) => Promise<void>;
  setPhase: (phase: GamePhase) => Promise<void>;
  imposterGuess: (guess: string) => Promise<{ correct?: boolean }>;
  playAgain: () => Promise<void>;
  leaveRoom: () => Promise<void>;
}

const GameContext = createContext<GameContextType | null>(null);

async function apiCall(action: string, data: Record<string, unknown> = {}) {
  const response = await fetch('/api/game', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action, ...data }),
  });
  return response.json();
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [player, setPlayer] = useState<Player | null>(null);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchRoom = useCallback(async () => {
    if (!roomCode) return;
    
    const result = await apiCall('get-room', { roomCode });
    if (result.success && result.room) {
      const room = result.room;
      setRoomState({
        roomCode: room.roomCode,
        players: room.players,
        hostId: room.hostId,
        gameStarted: room.gameStarted,
      });
      
      if (room.game) {
        setGameState(room.game);
      } else {
        setGameState(null);
      }

      if (playerId) {
        const currentPlayer = room.players.find((p: Player) => p.id === playerId);
        if (currentPlayer) {
          setPlayer(currentPlayer);
        }
      }
    }
  }, [roomCode, playerId]);

  // Polling for real-time updates
  useEffect(() => {
    if (roomCode) {
      fetchRoom();
      pollIntervalRef.current = setInterval(fetchRoom, 1000);
    }
    
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [roomCode, fetchRoom]);

  const createRoom = async (playerName: string) => {
    setIsLoading(true);
    setError(null);
    
    const result = await apiCall('create-room', { playerName });
    setIsLoading(false);
    
    if (result.success) {
      setPlayerId(result.playerId);
      setRoomCode(result.roomCode);
      setRoomState(result.room);
      const currentPlayer = result.room.players.find((p: Player) => p.id === result.playerId);
      if (currentPlayer) {
        setPlayer(currentPlayer);
      }
      return { success: true, roomCode: result.roomCode };
    }
    
    setError(result.error);
    return { success: false, error: result.error };
  };

  const joinRoom = async (code: string, playerName: string) => {
    setIsLoading(true);
    setError(null);
    
    const result = await apiCall('join-room', { roomCode: code, playerName });
    setIsLoading(false);
    
    if (result.success) {
      setPlayerId(result.playerId);
      setRoomCode(code.toUpperCase());
      setRoomState(result.room);
      const currentPlayer = result.room.players.find((p: Player) => p.id === result.playerId);
      if (currentPlayer) {
        setPlayer(currentPlayer);
      }
      return { success: true };
    }
    
    setError(result.error);
    return { success: false, error: result.error };
  };

  const startGame = async () => {
    if (!roomCode || !playerId) return;
    await apiCall('start-game', { roomCode, playerId });
    await fetchRoom();
  };

  const submitClue = async (clue: string) => {
    if (!roomCode || !playerId) return;
    await apiCall('submit-clue', { roomCode, playerId, clue });
    await fetchRoom();
  };

  const submitVote = async (votedForId: string) => {
    if (!roomCode || !playerId) return;
    await apiCall('submit-vote', { roomCode, playerId, votedForId });
    await fetchRoom();
  };

  const setPhase = async (phase: GamePhase) => {
    if (!roomCode) return;
    await apiCall('set-phase', { roomCode, phase });
    await fetchRoom();
  };

  const imposterGuess = async (guess: string) => {
    if (!roomCode || !playerId) return { correct: false };
    const result = await apiCall('imposter-guess', { roomCode, playerId, guess });
    await fetchRoom();
    return { correct: result.correct };
  };

  const playAgain = async () => {
    if (!roomCode) return;
    await apiCall('play-again', { roomCode });
    await fetchRoom();
  };

  const leaveRoom = async () => {
    if (!roomCode || !playerId) return;
    await apiCall('leave-room', { roomCode, playerId });
    setRoomState(null);
    setGameState(null);
    setPlayer(null);
    setPlayerId(null);
    setRoomCode(null);
  };

  return (
    <GameContext.Provider
      value={{
        roomState,
        gameState,
        player,
        playerId,
        isLoading,
        error,
        createRoom,
        joinRoom,
        startGame,
        submitClue,
        submitVote,
        setPhase,
        imposterGuess,
        playAgain,
        leaveRoom,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
