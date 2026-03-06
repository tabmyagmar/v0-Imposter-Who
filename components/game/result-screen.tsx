'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useGame } from '@/lib/game-context';
import { EyeOff, Trophy } from 'lucide-react';

interface ResultScreenProps {
  onPlayAgain: () => void;
}

export function ResultScreen({ onPlayAgain }: ResultScreenProps) {
  const { player, gameState, imposterGuess, playAgain } = useGame();
  const [guess, setGuess] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [canGuess, setCanGuess] = useState(true);

  const imposterPlayer = gameState?.players?.find((p) => p.isImposter);
  
  // Calculate vote counts
  const voteResults = useMemo(() => {
    const counts: Record<string, number> = {};
    gameState?.players?.forEach((p) => {
      if (p.votedFor) {
        counts[p.votedFor] = (counts[p.votedFor] || 0) + 1;
      }
    });
    
    let maxVotes = 0;
    let mostVotedId = '';
    Object.entries(counts).forEach(([id, count]) => {
      if (count > maxVotes) {
        maxVotes = count;
        mostVotedId = id;
      }
    });
    
    return { counts, mostVotedId };
  }, [gameState?.players]);

  const mostVotedPlayer = gameState?.players?.find((p) => p.id === voteResults.mostVotedId);
  const wasImposterCaught = mostVotedPlayer?.isImposter;
  const isImposter = player?.isImposter;

  useEffect(() => {
    if (!wasImposterCaught) {
      setShowResults(true);
    }
    const timer = setTimeout(() => {
      setShowResults(true);
    }, 10000);
    return () => clearTimeout(timer);
  }, [wasImposterCaught]);

  useEffect(() => {
    if (gameState?.imposterGuess) {
      setShowResults(true);
    }
  }, [gameState?.imposterGuess]);

  const handleGuess = async () => {
    if (!guess.trim()) return;
    const result = await imposterGuess(guess.trim());
    setCanGuess(false);
    setShowResults(true);
  };

  const handlePlayAgain = async () => {
    await playAgain();
    onPlayAgain();
  };

  const winner = gameState?.winner;

  // Imposter can try to guess
  if (isImposter && wasImposterCaught && canGuess && !gameState?.imposterGuess) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mb-2 mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/20">
              <EyeOff className="h-8 w-8 text-destructive" />
            </div>
            <CardTitle className="text-2xl text-destructive">
              You were caught!
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-center text-muted-foreground">
              But you have one last chance! Guess the secret word to win.
            </p>
            <Input
              placeholder="Enter your guess..."
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              className="h-12 text-lg text-center"
              autoFocus
            />
            <Button
              size="lg"
              className="w-full h-12"
              onClick={handleGuess}
              disabled={!guess.trim()}
            >
              Submit Guess
            </Button>
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setShowResults(true)}
            >
              Skip
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show results
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div
            className={`mb-2 mx-auto flex h-20 w-20 items-center justify-center rounded-full ${
              winner === 'group' ? 'bg-primary/20' : 'bg-destructive/20'
            }`}
          >
            <Trophy
              className={`h-10 w-10 ${
                winner === 'group' ? 'text-primary' : 'text-destructive'
              }`}
            />
          </div>
          <CardTitle
            className={`text-3xl ${
              winner === 'group' ? 'text-primary' : 'text-destructive'
            }`}
          >
            {winner === 'group' ? 'Group Wins!' : 'Imposter Wins!'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Imposter reveal */}
          <div className="rounded-lg bg-muted p-4 text-center">
            <p className="text-sm text-muted-foreground mb-2">
              The imposter was
            </p>
            <div className="flex items-center justify-center gap-3">
              <div
                className={`h-12 w-12 rounded-full ${imposterPlayer?.color} flex items-center justify-center text-white font-bold text-lg`}
              >
                {imposterPlayer?.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-xl font-bold">{imposterPlayer?.name}</span>
              <EyeOff className="h-5 w-5 text-destructive" />
            </div>
          </div>

          {/* Secret word */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">
              The secret word was
            </p>
            <p className="text-3xl font-bold text-foreground">
              {gameState?.secretWord}
            </p>
          </div>

          {/* Imposter guess result */}
          {gameState?.imposterGuess && (
            <div className="rounded-lg bg-muted p-4 text-center">
              <p className="text-sm text-muted-foreground mb-1">
                Imposter guessed
              </p>
              <p className="text-xl font-semibold">
                {`"${gameState.imposterGuess}"`}
              </p>
              <p
                className={`mt-1 font-medium ${
                  gameState.imposterGuess.toLowerCase() === gameState.secretWord?.toLowerCase()
                    ? 'text-primary'
                    : 'text-destructive'
                }`}
              >
                {gameState.imposterGuess.toLowerCase() === gameState.secretWord?.toLowerCase()
                  ? 'Correct!'
                  : 'Wrong!'}
              </p>
            </div>
          )}

          {/* Vote results */}
          <div>
            <p className="text-sm text-muted-foreground mb-2">Vote Results</p>
            <div className="space-y-2">
              {gameState?.players?.map((p) => {
                const voteCount = voteResults.counts[p.id] || 0;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center gap-2 rounded-lg border p-2 ${
                      p.id === voteResults.mostVotedId
                        ? 'border-primary bg-primary/10'
                        : 'border-border'
                    }`}
                  >
                    <div
                      className={`h-8 w-8 rounded-full ${p.color} flex items-center justify-center text-white text-sm font-bold`}
                    >
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="flex-1 font-medium text-sm">
                      {p.name}
                    </span>
                    {p.isImposter && (
                      <EyeOff className="h-4 w-4 text-destructive" />
                    )}
                    <span className="text-sm text-muted-foreground">
                      {voteCount} vote{voteCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Play again */}
          {player?.isHost && (
            <Button
              size="lg"
              className="w-full h-14 text-lg font-semibold"
              onClick={handlePlayAgain}
            >
              Play Again
            </Button>
          )}
          {!player?.isHost && (
            <p className="text-center text-muted-foreground">
              Waiting for host to start a new game...
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
