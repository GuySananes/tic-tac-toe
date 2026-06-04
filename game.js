const defaultConfig = require('./config');

function generateWinningLines(boardSize, winLength) {
  const lines = [];
  const N = boardSize;
  const K = winLength;

  for (let r = 0; r < N; r++) {
    for (let c = 0; c <= N - K; c++) {
      const line = [];
      for (let i = 0; i < K; i++) line.push(r * N + c + i);
      lines.push(line);
    }
  }

  for (let c = 0; c < N; c++) {
    for (let r = 0; r <= N - K; r++) {
      const line = [];
      for (let i = 0; i < K; i++) line.push((r + i) * N + c);
      lines.push(line);
    }
  }

  for (let r = 0; r <= N - K; r++) {
    for (let c = 0; c <= N - K; c++) {
      const line = [];
      for (let i = 0; i < K; i++) line.push((r + i) * N + c + i);
      lines.push(line);
    }
  }

  for (let r = 0; r <= N - K; r++) {
    for (let c = K - 1; c < N; c++) {
      const line = [];
      for (let i = 0; i < K; i++) line.push((r + i) * N + c - i);
      lines.push(line);
    }
  }

  return lines;
}

class TicTacToeGame {
  constructor(cfg = defaultConfig) {
    this.cfg = cfg;
    this.board = Array(cfg.BOARD_SIZE ** 2).fill(null);
    this.currentTurn = cfg.SYMBOLS[0];
    this.gameOver = false;
    this.winningLines = generateWinningLines(cfg.BOARD_SIZE, cfg.WIN_LENGTH);
  }

  makeMove(cellIndex) {
    if (this.gameOver || cellIndex < 0 || cellIndex >= this.cfg.BOARD_SIZE ** 2 || this.board[cellIndex] !== null) {
      return { valid: false };
    }

    const symbol = this.currentTurn;
    this.board[cellIndex] = symbol;

    const winner = this._checkWinner();
    const isDraw = !winner && this.board.every((cell) => cell !== null);

    if (winner || isDraw) {
      this.gameOver = true;
    } else {
      const symbols = this.cfg.SYMBOLS;
      this.currentTurn = symbols[(symbols.indexOf(this.currentTurn) + 1) % symbols.length];
    }

    return { valid: true, symbol, winner, isDraw, board: [...this.board] };
  }

  getState() {
    return { board: [...this.board], currentTurn: this.currentTurn };
  }

  _checkWinner() {
    for (const line of this.winningLines) {
      const first = this.board[line[0]];
      if (first && line.every((i) => this.board[i] === first)) return first;
    }
    return null;
  }
}

module.exports = TicTacToeGame;
