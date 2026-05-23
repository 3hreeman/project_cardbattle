import express from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';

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
  players: string[];
  actions: Record<string, string>; // playerId: actionId
}

const rooms: Record<string, Room> = {};
let waitingPlayer: string | null = null;

io.on('connection', (socket: Socket) => {
  console.log('User connected:', socket.id);

  socket.on('join_game', () => {
    if (waitingPlayer && waitingPlayer !== socket.id) {
      // Match found
      const roomId = `room_${waitingPlayer}_${socket.id}`;
      const room: Room = {
        id: roomId,
        players: [waitingPlayer, socket.id],
        actions: {}
      };
      rooms[roomId] = room;

      io.to(waitingPlayer).emit('match_found', { roomId, opponentId: socket.id, role: 'playerA' });
      io.to(socket.id).emit('match_found', { roomId, opponentId: waitingPlayer, role: 'playerB' });

      socket.join(roomId);
      const waitingSocket = io.sockets.sockets.get(waitingPlayer);
      waitingSocket?.join(roomId);

      waitingPlayer = null;
    } else {
      waitingPlayer = socket.id;
      socket.emit('waiting_for_match');
    }
  });

  socket.on('lock_in', ({ roomId, actionId }) => {
    const room = rooms[roomId];
    if (!room) return;

    room.actions[socket.id] = actionId;

    // Check if both players locked in
    if (Object.keys(room.actions).length === 2) {
      const result = {
        playerAAction: room.actions[room.players[0]],
        playerBAction: room.actions[room.players[1]],
        seed: Math.random() // Same seed for both clients to ensure deterministic simulation
      };
      
      io.to(roomId).emit('turn_resolved', result);
      room.actions = {}; // Clear for next turn
    } else {
      // Notify the other player that one is locked in
      socket.to(roomId).emit('opponent_locked_in');
    }
  });

  socket.on('request_reset', ({ roomId }) => {
    io.to(roomId).emit('game_reset');
    if (rooms[roomId]) {
      rooms[roomId].actions = {};
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    if (waitingPlayer === socket.id) waitingPlayer = null;
    // Handle room cleanup in a real app
  });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
