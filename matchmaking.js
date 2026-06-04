const { randomUUID } = require('crypto');
const TicTacToeGame = require('./game');
const config = require('./config');

const waitingQueue = [];
const activeGames = new Map(); // roomId -> { game, players: { X: socket, O: socket } }
const socketRooms = new Map(); // socketId -> roomId

function addToQueue(socket, io) {
  if (waitingQueue.includes(socket) || socketRooms.has(socket.id)) return;

  // Drain sockets whose disconnect event hasn't fired yet
  while (waitingQueue.length > 0 && !waitingQueue[0].connected) {
    waitingQueue.shift();
  }

  if (waitingQueue.length > 0) {
    const opponent = waitingQueue.shift();

    const roomId = randomUUID();
    const symbols = Math.random() < 0.5 ? [...config.SYMBOLS] : [...config.SYMBOLS].reverse();
    const [symbolA, symbolB] = symbols;

    const game = new TicTacToeGame(config);

    activeGames.set(roomId, {
      game,
      players: { [symbolA]: opponent, [symbolB]: socket },
    });
    socketRooms.set(opponent.id, roomId);
    socketRooms.set(socket.id, roomId);

    opponent.join(roomId);
    socket.join(roomId);

    opponent.emit('game-start', { symbol: symbolA, roomId });
    socket.emit('game-start', { symbol: symbolB, roomId });
  } else {
    waitingQueue.push(socket);
    socket.emit('waiting');
  }
}

function removeFromQueue(socket) {
  const index = waitingQueue.indexOf(socket);
  if (index !== -1) {
    waitingQueue.splice(index, 1);
  }
}

function handleDisconnect(socket, io) {
  removeFromQueue(socket);

  const roomId = socketRooms.get(socket.id);
  if (!roomId) return;

  socketRooms.delete(socket.id);

  const gameEntry = activeGames.get(roomId);
  if (!gameEntry) return;

  const { players } = gameEntry;
  const opponentSymbol = Object.keys(players).find((sym) => players[sym].id !== socket.id);
  if (opponentSymbol) {
    const opponent = players[opponentSymbol];
    opponent.emit('opponent-left');
    opponent.leave(roomId);
    socketRooms.delete(opponent.id);
  }

  activeGames.delete(roomId);
}

module.exports = { addToQueue, removeFromQueue, handleDisconnect, activeGames, socketRooms };
