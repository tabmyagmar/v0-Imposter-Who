'use client';

import { useState } from 'react';
import { GameProvider, useGame } from '@/lib/game-context';
import { HomeScreen } from '@/components/game/home-screen';
import { Lobby } from '@/components/game/lobby';
import { GameBoard } from '@/components/game/game-board';

type Screen = 'home' | 'lobby' | 'game';

function GameContent() {
  const [screen, setScreen] = useState<Screen>('home');
  const { roomState, gameState } = useGame();

  // If there's no room state and we're not on home, go back
  if (!roomState && screen !== 'home') {
    return <HomeScreen onRoomJoined={() => setScreen('lobby')} />;
  }

  // If game is active and we're in lobby, go to game
  if (gameState?.phase && gameState.phase !== 'waiting' && screen === 'lobby') {
    return <GameBoard onGameEnd={() => setScreen('lobby')} />;
  }

  // Render based on screen state
  switch (screen) {
    case 'home':
      return <HomeScreen onRoomJoined={() => setScreen('lobby')} />;
    case 'lobby':
      return <Lobby onGameStart={() => setScreen('game')} />;
    case 'game':
      return <GameBoard onGameEnd={() => setScreen('lobby')} />;
    default:
      return <HomeScreen onRoomJoined={() => setScreen('lobby')} />;
  }
}

export default function Page() {
  return (
    <GameProvider>
      <main className="min-h-screen bg-background">
        <GameContent />
      </main>
    </GameProvider>
  );
}
