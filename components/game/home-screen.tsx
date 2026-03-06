'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useGame } from '@/lib/game-context';
import { Eye, Users } from 'lucide-react';

interface HomeScreenProps {
  onRoomJoined: () => void;
}

export function HomeScreen({ onRoomJoined }: HomeScreenProps) {
  const { createRoom, joinRoom, isLoading } = useGame();
  const [mode, setMode] = useState<'home' | 'create' | 'join'>('home');
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateRoom = async () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }
    setLoading(true);
    setError('');
    const result = await createRoom(playerName.trim());
    setLoading(false);
    if (result.success) {
      onRoomJoined();
    } else {
      setError(result.error || 'Failed to create room');
    }
  };

  const handleJoinRoom = async () => {
    if (!playerName.trim()) {
      setError('Please enter your name');
      return;
    }
    if (!roomCode.trim()) {
      setError('Please enter room code');
      return;
    }
    setLoading(true);
    setError('');
    const result = await joinRoom(roomCode.trim().toUpperCase(), playerName.trim());
    setLoading(false);
    if (result.success) {
      onRoomJoined();
    } else {
      setError(result.error || 'Failed to join room');
    }
  };

  if (mode === 'home') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <div className="mb-8 text-center">
          <div className="mb-2 flex items-center justify-center gap-3">
            <Eye className="h-12 w-12 text-primary" />
            <h1 className="text-5xl font-bold tracking-tight text-foreground">
              IMPOSTER
            </h1>
          </div>
          <p className="text-muted-foreground">The Social Deduction Party Game</p>
        </div>

        <div className="flex w-full max-w-xs flex-col gap-4">
          <Button
            size="lg"
            className="h-16 text-lg font-semibold"
            onClick={() => setMode('create')}
          >
            <Users className="mr-2 h-5 w-5" />
            Create Room
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="h-16 text-lg font-semibold"
            onClick={() => setMode('join')}
          >
            Join Room
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-center text-2xl">
            {mode === 'create' ? 'Create Room' : 'Join Room'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Input
              placeholder="Your Name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={20}
              className="h-12 text-lg"
            />
          </div>

          {mode === 'join' && (
            <div>
              <Input
                placeholder="Room Code"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                maxLength={4}
                className="h-12 text-center text-2xl font-mono tracking-widest uppercase"
              />
            </div>
          )}

          {error && (
            <p className="text-center text-sm text-destructive">{error}</p>
          )}

          <div className="flex flex-col gap-2">
            <Button
              size="lg"
              className="h-12 text-lg font-semibold"
              onClick={mode === 'create' ? handleCreateRoom : handleJoinRoom}
              disabled={loading || isLoading}
            >
              {loading ? 'Loading...' : mode === 'create' ? 'Create' : 'Join'}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setMode('home');
                setError('');
              }}
            >
              Back
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
