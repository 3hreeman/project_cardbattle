import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import { BattleEngine } from './lib/engine';
import { Player, TurnResult, CharacterId } from './types/battle';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

interface Room {
  id: string;
  players: [string, string]; // [playerA, playerB]
  state: {
    playerA: Player;
    playerB: Player;
  };
}

interface WaitingPlayer {
  id: string;
  name: string;
  characterId: CharacterId;
}

const rooms: Record<string, Room> = {};
let waitingPlayer: WaitingPlayer | null = null;

io.on('connection', (socket: Socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_game', ({ name, characterId }: { name: string, characterId: CharacterId }) => {
    if (waitingPlayer && waitingPlayer.id !== socket.id) {
      // Match found
      const roomId = `room_${waitingPlayer.id}_${socket.id}`;
      
      const playerA = BattleEngine.createPlayer(waitingPlayer.id, waitingPlayer.name, waitingPlayer.characterId);
      const playerB = BattleEngine.createPlayer(socket.id, name, characterId);

      const room: Room = {
        id: roomId,
        players: [waitingPlayer.id, socket.id],
        state: { playerA, playerB }
      };
      rooms[roomId] = room;

      // Send initial matched state with complete player states
      io.to(waitingPlayer.id).emit('match_found', { 
        roomId, role: 'playerA', playerState: playerA, opponentState: playerB 
      });
      io.to(socket.id).emit('match_found', { 
        roomId, role: 'playerB', playerState: playerB, opponentState: playerA 
      });

      socket.join(roomId);
      const waitingSocket = io.sockets.sockets.get(waitingPlayer.id);
      waitingSocket?.join(roomId);

      waitingPlayer = null;
    } else {
      waitingPlayer = { id: socket.id, name, characterId };
      socket.emit('waiting_for_match');
    }
  });

  socket.on('lock_in', ({ roomId, actionId }) => {
    const room = rooms[roomId];
    if (!room) return;

    // Record action
    if (socket.id === room.players[0]) room.state.playerA.currentAction = actionId;
    else if (socket.id === room.players[1]) room.state.playerB.currentAction = actionId;

    // Check if both locked in
    if (room.state.playerA.currentAction && room.state.playerB.currentAction) {
      // Both locked in, resolve turn!
      const actionA = room.state.playerA.currentAction;
      const actionB = room.state.playerB.currentAction;

      const resolution = BattleEngine.resolveTurn(room.state.playerA, room.state.playerB);
      
      // Update authoritative room state
      room.state.playerA = resolution.nextA;
      room.state.playerB = resolution.nextB;

      const result: TurnResult = {
        playerAAction: actionA,
        playerBAction: actionB,
        events: resolution.events,
        playerAState: room.state.playerA,
        playerBState: room.state.playerB
      };
      
      io.to(roomId).emit('turn_resolved', result);
    } else {
      // Notify opponent
      socket.to(roomId).emit('opponent_locked_in');
    }
  });

  socket.on('request_reset', ({ roomId }) => {
    const room = rooms[roomId];
    if (!room) return;
    
    // Reset state
    room.state.playerA = BattleEngine.createPlayer(room.players[0], room.state.playerA.name, room.state.playerA.characterId);
    room.state.playerB = BattleEngine.createPlayer(room.players[1], room.state.playerB.name, room.state.playerB.characterId);

    io.to(roomId).emit('game_reset');
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if (waitingPlayer?.id === socket.id) waitingPlayer = null;
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
