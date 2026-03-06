'use client';

import { useGame } from '@/lib/game-context';
import { RoleReveal } from './role-reveal';
import { CluePhase } from './clue-phase';
import { VotingPanel } from './voting-panel';
import { ResultScreen } from './result-screen';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

interface GameBoardProps {
  onGameEnd: () => void;
}

export function GameBoard({ onGameEnd }: GameBoardProps) {
  const { gameState, setPhase, player } = useGame();

  const phase = gameState?.phase;

  if (phase === 'role-reveal') {
    return (
      <div className="relative">
        <RoleReveal />
        {player?.isHost && (
          <div className="fixed bottom-4 left-0 right-0 flex justify-center">
            <Button onClick={() => setPhase('clue-phase')} size="lg">
              Start Clue Phase <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (phase === 'clue-phase') {
    return <CluePhase />;
  }

  if (phase === 'voting') {
    return <VotingPanel />;
  }

  if (phase === 'results') {
    return <ResultScreen onPlayAgain={onGameEnd} />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-muted-foreground animate-pulse">Loading game...</p>
    </div>
  );
}
