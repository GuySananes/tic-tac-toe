const socket = io();

const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

let mySymbol = null;
let myTurn = false;

const findGameBtn = document.getElementById('find-game-btn');
const playAgainBtn = document.getElementById('play-again-btn');
const statusEl = document.getElementById('status');
const cells = document.querySelectorAll('.cell');

// activeSymbol: 'X' | 'O' | null — colours status and pulses when it's your turn
function setStatus(text, activeSymbol = null) {
  statusEl.textContent = text;
  statusEl.classList.remove('turn-x', 'turn-o', 'my-turn');
  if (activeSymbol === 'X') statusEl.classList.add('turn-x');
  if (activeSymbol === 'O') statusEl.classList.add('turn-o');
  if (activeSymbol && activeSymbol === mySymbol) statusEl.classList.add('my-turn');
}

function setSearching(on) {
  findGameBtn.disabled = on;
  findGameBtn.classList.toggle('searching', on);
}

function resetBoard() {
  cells.forEach((cell) => {
    cell.textContent = '';
    cell.removeAttribute('data-symbol');
    cell.classList.remove('placed', 'winner');
  });
}

function placeSymbol(index, symbol) {
  const cell = cells[index];
  cell.textContent = symbol;
  cell.setAttribute('data-symbol', symbol);
  cell.classList.remove('placed');
  void cell.offsetWidth; // restart animation if cell reused
  cell.classList.add('placed');
}

function getWinningLine(board) {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return line;
  }
  return null;
}

// --- UI events ---

findGameBtn.addEventListener('click', () => {
  setSearching(true);
  setStatus('Searching for opponent...');
  socket.emit('find-game');
});

playAgainBtn.addEventListener('click', () => {
  playAgainBtn.hidden = true;
  mySymbol = null;
  myTurn = false;
  resetBoard();
  setSearching(true);
  setStatus('Searching for opponent...');
  socket.emit('find-game');
});

cells.forEach((cell) => {
  cell.addEventListener('click', () => {
    if (!myTurn || cell.hasAttribute('data-symbol')) return;
    myTurn = false; // prevent double-send while waiting for server
    socket.emit('make-move', parseInt(cell.dataset.index, 10));
  });
});

// --- Socket events ---

socket.on('waiting', () => {
  setStatus('Waiting for another player...');
});

socket.on('game-start', ({ symbol }) => {
  mySymbol = symbol;
  myTurn = symbol === 'X';
  resetBoard();
  playAgainBtn.hidden = true;
  setSearching(false);
  // X always goes first
  setStatus(`You are ${symbol}. ${myTurn ? 'Your turn' : "Opponent's turn"}`, 'X');
});

socket.on('move-made', ({ index, symbol, board }) => {
  placeSymbol(index, symbol);
  const nextSymbol = symbol === 'X' ? 'O' : 'X';
  myTurn = nextSymbol === mySymbol;
  setStatus(myTurn ? 'Your turn' : "Opponent's turn", nextSymbol);
});

socket.on('game-over', ({ winner, isDraw, board }) => {
  myTurn = false;

  if (isDraw) {
    setStatus("It's a draw!");
  } else {
    setStatus(winner === mySymbol ? 'You win!' : 'You lose.');
    const line = getWinningLine(board);
    if (line) line.forEach((i) => cells[i].classList.add('winner'));
  }

  playAgainBtn.hidden = false;
  findGameBtn.disabled = false;
});

socket.on('opponent-left', () => {
  myTurn = false;
  setStatus('Opponent disconnected.');
  playAgainBtn.hidden = false;
  findGameBtn.disabled = false;
});
