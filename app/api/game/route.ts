import { NextRequest, NextResponse } from 'next/server';
import * as gameStore from '@/lib/game-store';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { action, ...data } = body;

  switch (action) {
    case 'create-room': {
      const result = gameStore.createRoom(data.playerName);
      return NextResponse.json({ success: true, ...result });
    }

    case 'join-room': {
      const result = gameStore.joinRoom(data.roomCode, data.playerName);
      return NextResponse.json(result);
    }

    case 'get-room': {
      const room = gameStore.getRoom(data.roomCode);
      if (!room) {
        return NextResponse.json({ success: false, error: 'Room not found' });
      }
      return NextResponse.json({ success: true, room });
    }

    case 'start-game': {
      const result = gameStore.startGame(data.roomCode, data.playerId);
      return NextResponse.json(result);
    }

    case 'submit-clue': {
      const result = gameStore.submitClue(data.roomCode, data.playerId, data.clue);
      return NextResponse.json(result);
    }

    case 'submit-vote': {
      const result = gameStore.submitVote(data.roomCode, data.playerId, data.votedForId);
      return NextResponse.json(result);
    }

    case 'set-phase': {
      const result = gameStore.setPhase(data.roomCode, data.phase);
      return NextResponse.json(result);
    }

    case 'imposter-guess': {
      const result = gameStore.imposterGuess(data.roomCode, data.playerId, data.guess);
      return NextResponse.json(result);
    }

    case 'play-again': {
      const result = gameStore.playAgain(data.roomCode);
      return NextResponse.json(result);
    }

    case 'leave-room': {
      const result = gameStore.leaveRoom(data.roomCode, data.playerId);
      return NextResponse.json(result);
    }

    default:
      return NextResponse.json({ success: false, error: 'Unknown action' });
  }
}
