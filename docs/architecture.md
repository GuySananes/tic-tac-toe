# Architecture

## System Overview

```
Browser (Client)
    │  WebSocket (Socket.io)
    ▼
server.js  ──────────►  matchmaking.js
    │                        │
    │                    (creates)
    ▼                        ▼
  turn enforcement       game.js (TicTacToeGame instance per room)
```

All game state is authoritative on the server. The client renders only what the server emits.

---

## File Responsibilities

### `config.js`
The single source of truth for all game parameters:
- `BOARD_SIZE` — the N in an NxN board
- `WIN_LENGTH` — consecutive marks needed to win
- `SYMBOLS` — player symbols; first symbol goes first

**No other file may hardcode these values.**

### `game.js` — TicTacToeGame class
Pure game logic. No knowledge of sockets, rooms, or network.

Responsibilities:
- Maintain board state as a flat array of length `BOARD_SIZE²`
- Validate moves (bounds, occupied cell, game-over guard)
- Detect win conditions by generating winning lines from config
- Detect draw (board full, no winner)
- Track whose turn it is

**Winning lines must be generated dynamically** from `BOARD_SIZE` and `WIN_LENGTH`.
Never hardcode `WINNING_LINES` as a static array.

The class accepts a config object in the constructor:
```js
const game = new TicTacToeGame(config); // or new TicTacToeGame() for defaults
```

`makeMove(cellIndex)` always returns:
```js
{ valid: boolean, symbol: string, winner: string|null, isDraw: boolean, board: array }
```

`getState()` always returns:
```js
{ board: array, currentTurn: string }
```
**These return shapes must never change** — server.js and tests depend on them.

### `matchmaking.js`
Manages the player queue and room lifecycle.

Responsibilities:
- Maintain a waiting queue of sockets
- Pair two players into a UUID room
- Assign symbols randomly from config
- Track `activeGames` (roomId → { game, players })
- Track `socketRooms` (socketId → roomId)
- Handle disconnections: notify opponent, clean up maps

Contains **zero game rule logic**. It creates a `TicTacToeGame` instance but never
calls `makeMove` or inspects the board.

### `server.js`
Thin Socket.io event router.

Responsibilities:
- Serve static frontend
- Listen for `find-game`, `make-move`, `disconnect` events
- Enforce turn ownership (reject moves from the wrong player)
- Emit `game-start`, `move-made`, `game-over`, `opponent-left`, `waiting`
- Clean up room maps after game-over

Contains **zero game rule logic**. It calls `game.makeMove()` and reads the result —
it never inspects the board directly.

### `public/`
Static frontend. Vanilla HTML/CSS/JS, no framework.

Responsibilities:
- Render the board from server-emitted state
- Send `find-game` and `make-move` events
- Display game status (waiting, your turn, win/draw/loss)

**Must never hold authoritative game state.** All board rendering must be driven
by the `board` array received from the server, not locally tracked clicks.

---

## Data Flow: A Single Move

1. Player clicks a cell → client emits `make-move` with cell index
2. `server.js` receives event, checks it's that player's turn
3. Calls `entry.game.makeMove(index)`
4. Emits `move-made` to both players in the room
5. If `winner` or `isDraw` → emits `game-over`, cleans up room

---

## Extensibility Design

### Changing Board Size
Only `config.js` changes. `BOARD_SIZE: 10` produces a 10×10 board automatically.
The game engine generates winning lines, the server's bounds check derives from config,
and the frontend grid is rendered from the board array length.

**Nothing else should need to change for a board resize.**

### Adding Auth / User Profiles
The natural insertion point is between the socket connection and matchmaking:
- A socket should carry a `userId` before entering the queue
- `matchmaking.js` should accept `userId` alongside the socket
- A new `auth.js` module handles session validation

`game.js` and the game rule layer should remain completely untouched.

### Adding Spectators
Add a `spectators: Set` to each `activeGames` entry.
On `spectate` event, add the socket to the set and emit current `getState()`.
On `move-made` and `game-over`, also broadcast to spectators.
No changes needed to `game.js`.

### Adding Game History / Replay
Add a `moveHistory: []` to the game entry in `matchmaking.js`.
Push each `{ index, symbol, timestamp }` on every valid move.
Expose a `replay` event or REST endpoint that returns the history.
No changes needed to `game.js`.

---

## What Good Changes Look Like

| Task | Files to touch |
|---|---|
| Change board size | `config.js` only |
| Change win condition | `config.js` only |
| Fix a game rule bug | `game.js` + `game.test.js` |
| Add a socket event | `server.js` only |
| Add auth | new `auth.js` + `server.js` wiring |
| Change UI layout | `public/` only |
| Add a new game mode | `config.js` + `game.js` + `game.test.js` |

If a change requires touching more than 2 files, reconsider the approach.
