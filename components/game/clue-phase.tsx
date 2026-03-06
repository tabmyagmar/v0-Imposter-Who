'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { useGame } from '@/lib/game-context';
import { Check, Clock } from 'lucide-react';

export function CluePhase() {
  const { player, gameState, submitClue } = useGame();
  const [clue, setClue] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);

  const currentPlayer = gameState?.players?.[gameState.currentPlayerIndex ?? 0];
  const isMyTurn = currentPlayer?.id === player?.id;

  useEffect(() => {
    setTimeLeft(gameState?.timeRemaining ?? 30);
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState?.currentPlayerIndex, gameState?.timeRemaining]);

  const handleSubmit = async () => {
    if (!clue.trim()) return;
    await submitClue(clue.trim());
    setSubmitted(true);
    setClue('');
  };

  // Reset submitted state when it's my turn again
  useEffect(() => {
    if (isMyTurn) {
      setSubmitted(false);
    }
  }, [isMyTurn]);

  return (
    <div className="flex min-h-screen flex-col p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">Clue Phase</h2>
        <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1">
          <Clock className="h-4 w-4" />
          <span className="font-mono font-bold">{timeLeft}s</span>
        </div>
      </div>

      {/* Players with clues */}
      <div className="mb-6 space-y-2">
        {gameState?.players?.map((p, index) => {
          const hasGiven = p.clue !== undefined;
          const isCurrent = index === (gameState.currentPlayerIndex ?? 0);

          return (
            <Card
              key={p.id}
              className={`transition-all ${
                isCurrent ? 'ring-2 ring-primary' : ''
              } ${hasGiven ? 'opacity-60' : ''}`}
            >
              <CardContent className="flex items-center gap-3 p-3">
                <div
                  className={`h-10 w-10 rounded-full ${p.color} flex items-center justify-center text-white font-bold flex-shrink-0`}
                >
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{p.name}</div>
                  {hasGiven ? (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Check className="h-3 w-3" />
                      <span className="italic truncate">{`"${p.clue}"`}</span>
                    </div>
                  ) : isCurrent ? (
                    <div className="text-sm text-primary animate-pulse">
                      Giving clue...
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">
                      Waiting...
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* My turn input */}
      {isMyTurn && !submitted && (
        <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-background p-4">
          <div className="mx-auto max-w-md space-y-3">
            <p className="text-center text-sm text-muted-foreground">
              {player?.isImposter
                ? "Give a vague clue - you don't know the word!"
                : 'Give a clue about the word without saying it'}
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="Enter your clue..."
                value={clue}
                onChange={(e) => setClue(e.target.value)}
                maxLength={30}
                className="h-12 text-lg"
                autoFocus
              />
              <Button
                size="lg"
                className="h-12 px-6"
                onClick={handleSubmit}
                disabled={!clue.trim()}
              >
                Submit
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Waiting state */}
      {!isMyTurn && (
        <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-background p-4">
          <p className="text-center text-muted-foreground">
            Waiting for{' '}
            <span className="font-semibold text-foreground">
              {currentPlayer?.name}
            </span>{' '}
            to give a clue...
          </p>
        </div>
      )}
    </div>
  );
}
