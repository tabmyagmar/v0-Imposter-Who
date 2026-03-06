'use client';

import { useGame } from '@/lib/game-context';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';

export function RoleReveal() {
  const { player, gameState } = useGame();
  const [showRole, setShowRole] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowRole(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const isImposter = player?.isImposter;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div
        className={`transform transition-all duration-700 ${
          showRole ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}
      >
        <div className="text-center">
          {isImposter ? (
            <>
              <div className="mb-4 mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-destructive/20 animate-pulse">
                <EyeOff className="h-12 w-12 text-destructive" />
              </div>
              <h2 className="mb-2 text-3xl font-bold text-destructive">
                You are the IMPOSTER
              </h2>
              <p className="text-lg text-muted-foreground">
                Blend in and guess the word!
              </p>
            </>
          ) : (
            <>
              <div className="mb-4 mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-primary/20 animate-pulse">
                <Eye className="h-12 w-12 text-primary" />
              </div>
              <h2 className="mb-2 text-xl font-medium text-muted-foreground">
                The secret word is
              </h2>
              <p className="text-5xl font-bold text-foreground">
                {gameState?.secretWord}
              </p>
            </>
          )}
        </div>
      </div>

      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground animate-pulse">
          Starting soon...
        </p>
      </div>
    </div>
  );
}
