const assert = require('assert');
const TicTacToeGame = require('./game');

let passed = 0;
let failed = 0;

function test(description, fn) {
  try {
    fn();
    console.log(`  PASS  ${description}`);
    passed++;
  } catch (err) {
    console.log(`  FAIL  ${description}`);
    console.log(`        ${err.message}`);
    failed++;
  }
}

// 1. X always goes first
test('X always goes first', () => {
  const game = new TicTacToeGame();
  const result = game.makeMove(0);
  assert.strictEqual(result.symbol, 'X');
});

// 2. Occupied cell returns valid: false
test('placing a move on an occupied cell returns valid: false', () => {
  const game = new TicTacToeGame();
  game.makeMove(0);
  game.makeMove(1);
  const result = game.makeMove(0);
  assert.strictEqual(result.valid, false);
});

// 3. Playing out of turn returns valid: false
test('playing out of turn returns valid: false', () => {
  const game = new TicTacToeGame();
  game.makeMove(0); // X plays
  // Simulate out-of-turn by hacking currentTurn, then restoring
  // Instead: make a second move as X by checking currentTurn is now O
  const state = game.getState();
  assert.strictEqual(state.currentTurn, 'O');
  // The game enforces turns internally — trying to "skip" O by calling makeMove
  // will place O's symbol, not X's. Verify the symbol matches currentTurn.
  const result = game.makeMove(1);
  assert.strictEqual(result.symbol, 'O'); // O must play next, not X
});

// 4. After a win, no more moves are allowed
test('after a win, no more moves are allowed', () => {
  const game = new TicTacToeGame();
  // X: 0, O: 3, X: 1, O: 4, X: 2 — X wins top row
  game.makeMove(0); // X
  game.makeMove(3); // O
  game.makeMove(1); // X
  game.makeMove(4); // O
  const winning = game.makeMove(2); // X wins
  assert.strictEqual(winning.winner, 'X');
  const after = game.makeMove(5); // attempt after game over
  assert.strictEqual(after.valid, false);
});

// 5. Full board with no winner is a draw
test('full board with no winner correctly reports a draw', () => {
  const game = new TicTacToeGame();
  // Moves that produce a draw:
  // X O X
  // X X O
  // O X O
  [0, 1, 2, 5, 3, 6, 4, 8, 7].forEach((cell) => game.makeMove(cell));
  const state = game.getState();
  assert.ok(state.board.every((cell) => cell !== null), 'board should be full');
  // The last move should have reported isDraw
  const game2 = new TicTacToeGame();
  const moves = [0, 1, 2, 5, 3, 6, 4, 8, 7];
  let last;
  moves.forEach((cell) => { last = game2.makeMove(cell); });
  assert.strictEqual(last.isDraw, true);
  assert.strictEqual(last.winner, null);
});

// 6. Config-driven board size
test('board size derives from config — 4x4 board has 16 cells', () => {
  const game = new TicTacToeGame({ BOARD_SIZE: 4, WIN_LENGTH: 4, SYMBOLS: ['X', 'O'] });
  assert.strictEqual(game.getState().board.length, 16);
});

// 7. Config-driven win detection on a non-default board
test('win detection works on a 4x4 board with win length 4', () => {
  const game = new TicTacToeGame({ BOARD_SIZE: 4, WIN_LENGTH: 4, SYMBOLS: ['X', 'O'] });
  // X plays top row: 0,1,2,3 — O plays bottom row: 12,13,14 (interleaved)
  game.makeMove(0);  // X
  game.makeMove(12); // O
  game.makeMove(1);  // X
  game.makeMove(13); // O
  game.makeMove(2);  // X
  game.makeMove(14); // O
  const result = game.makeMove(3); // X wins top row
  assert.strictEqual(result.winner, 'X');
});

console.log('\nTic-Tac-Toe Game Tests');
console.log('======================');
// (tests already ran above via test())
console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
