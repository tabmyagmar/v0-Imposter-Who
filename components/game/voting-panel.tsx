'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useGame } from '@/lib/game-context';
import { Check, Clock } from 'lucide-react';

export function VotingPanel() {
  const { player, gameState, submitVote } = useGame();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);

  useEffect(() => {
    setTimeLeft(gameState?.timeRemaining ?? 60);
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [gameState?.timeRemaining]);

  const handleVote = async () => {
    if (!selectedId) return;
    await submitVote(selectedId);
    setHasVoted(true);
  };

  const otherPlayers = gameState?.players?.filter((p) => p.id !== player?.id) ?? [];
  const votedCount = gameState?.players?.filter((p) => p.votedFor).length ?? 0;
  const totalPlayers = gameState?.players?.length ?? 0;

  return (
    <div className="flex min-h-screen flex-col p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">Vote for the Imposter</h2>
        <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1">
          <Clock className="h-4 w-4" />
          <span className="font-mono font-bold">{timeLeft}s</span>
        </div>
      </div>

      {/* Clues summary */}
      <Card className="mb-4">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm text-muted-foreground">
            Clues Given
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {gameState?.players?.map((p) => (
            <div key={p.id} className="flex items-center gap-2 text-sm">
              <div
                className={`h-6 w-6 rounded-full ${p.color} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}
              >
                {p.name.charAt(0).toUpperCase()}
              </div>
              <span className="font-medium">{p.name}:</span>
              <span className="text-muted-foreground italic truncate">
                {`"${p.clue || '...'}"`}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Voting options */}
      <div className="mb-20 space-y-2">
        <p className="text-sm text-muted-foreground mb-3">
          Who do you think is the imposter?
        </p>
        {otherPlayers.map((p) => (
          <button
            key={p.id}
            onClick={() => !hasVoted && setSelectedId(p.id)}
            disabled={hasVoted}
            className={`w-full rounded-lg border p-4 text-left transition-all ${
              selectedId === p.id
                ? 'border-primary bg-primary/10 ring-2 ring-primary'
                : 'border-border bg-card hover:bg-muted'
            } ${hasVoted ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`h-12 w-12 rounded-full ${p.color} flex items-center justify-center text-white font-bold text-lg`}
              >
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="font-semibold">{p.name}</div>
                <div className="text-sm text-muted-foreground italic">
                  {`"${p.clue || '...'}"`}
                </div>
              </div>
              {selectedId === p.id && (
                <Check className="h-5 w-5 text-primary" />
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Vote button */}
      <div className="fixed bottom-0 left-0 right-0 border-t border-border bg-background p-4">
        {hasVoted ? (
          <div className="text-center">
            <p className="text-muted-foreground">
              Vote submitted! Waiting for others...
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {votedCount}/{totalPlayers} voted
            </p>
          </div>
        ) : (
          <Button
            size="lg"
            className="w-full h-14 text-lg font-semibold"
            onClick={handleVote}
            disabled={!selectedId}
          >
            Confirm Vote
          </Button>
        )}
      </div>
    </div>
  );
}
