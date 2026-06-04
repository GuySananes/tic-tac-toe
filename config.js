/**
 * Game configuration — the single source of truth for all game parameters.
 *
 * IMPORTANT FOR CLAUDE CODE:
 * All game logic must read from this file. Never hardcode board dimensions,
 * win length, or player symbols anywhere else in the codebase.
 */

module.exports = {
  // Board is BOARD_SIZE x BOARD_SIZE cells
  BOARD_SIZE: 3,

  // Number of consecutive marks needed to win (in a row, column, or diagonal)
  WIN_LENGTH: 3,

  // Player symbols — order determines who goes first
  SYMBOLS: ['X', 'O'],
};
