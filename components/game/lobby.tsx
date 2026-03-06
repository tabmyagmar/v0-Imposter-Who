'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useGame } from '@/lib/game-context';
import { Copy, Crown, Users } from 'lucide-react';
import { useState, useEffect } from 'react';

interface LobbyProps {
  onGameStart: () => void;
}

export function Lobby({ onGameStart }: LobbyProps) {
  const { roomState, player, startGame, gameState } = useGame();
  const [copied, setCopied] = useState(false);

  const copyRoomCode = () => {
    if (roomState?.roomCode) {
      navigator.clipboard.writeText(roomState.roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Navigate to game when game starts
  useEffect(() => {
    if (gameState?.phase && gameState.phase !== 'waiting') {
      onGameStart();
    }
  }, [gameState?.phase, onGameStart]);

  if (!roomState) return null;

  const canStart = player?.isHost && roomState.players.length >= 3;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mb-2 text-sm text-muted-foreground">Room Code</div>
          <button
            onClick={copyRoomCode}
            className="group mx-auto flex items-center gap-2 rounded-lg bg-muted px-6 py-3 transition-colors hover:bg-muted/80"
          >
            <span className="text-4xl font-mono font-bold tracking-widest text-foreground">
              {roomState.roomCode}
            </span>
            <Copy className="h-5 w-5 text-muted-foreground group-hover:text-foreground transition-colors" />
          </button>
          {copied && (
            <p className="mt-2 text-sm text-primary animate-in fade-in">
              Copied!
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <div className="mb-3 flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4" />
              <span className="text-sm">
                Players ({roomState.players.length}/8)
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {roomState.players.map((p) => (
                <div
                  key={p.id}
                  className={`flex items-center gap-2 rounded-lg border border-border bg-card p-3 ${
                    p.id === player?.id ? 'ring-2 ring-primary' : ''
                  }`}
                >
                  <div className={`h-8 w-8 rounded-full ${p.color} flex items-center justify-center text-white font-bold text-sm`}>
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 truncate">
                    <div className="flex items-center gap-1">
                      <span className="font-medium text-sm truncate">
                        {p.name}
                      </span>
                      {p.isHost && (
                        <Crown className="h-3 w-3 text-amber-500 flex-shrink-0" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {player?.isHost ? (
            <div className="space-y-2">
              <Button
                size="lg"
                className="w-full h-14 text-lg font-semibold"
                onClick={startGame}
                disabled={!canStart}
              >
                Start Game
              </Button>
              {roomState.players.length < 3 && (
                <p className="text-center text-sm text-muted-foreground">
                  Need at least 3 players to start
                </p>
              )}
            </div>
          ) : (
            <div className="text-center">
              <p className="text-muted-foreground animate-pulse">
                Waiting for host to start the game...
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
