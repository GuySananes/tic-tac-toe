const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { addToQueue, handleDisconnect, activeGames, socketRooms } = require('./matchmaking');
const config = require('./config');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on('find-game', () => {
    addToQueue(socket, io);
  });

  socket.on('make-move', (index) => {
    if (!Number.isInteger(index) || index < 0 || index >= config.BOARD_SIZE ** 2) return;

    const roomId = socketRooms.get(socket.id);
    if (!roomId) return;

    const entry = activeGames.get(roomId);
    if (!entry) return;

    // Reject if this socket doesn't own the current turn
    if (entry.players[entry.game.currentTurn].id !== socket.id) return;

    const result = entry.game.makeMove(index);
    if (!result.valid) return;

    io.to(roomId).emit('move-made', {
      index,
      symbol: result.symbol,
      board: result.board,
    });

    if (result.winner || result.isDraw) {
      io.to(roomId).emit('game-over', {
        winner: result.winner,
        isDraw: result.isDraw,
        board: result.board,
      });
      activeGames.delete(roomId);
      socketRooms.delete(socket.id);
      socket.leave(roomId);
      const opponent = Object.values(entry.players).find((p) => p.id !== socket.id);
      if (opponent) {
        socketRooms.delete(opponent.id);
        opponent.leave(roomId);
      }
    }
  });

  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);
    handleDisconnect(socket, io);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
