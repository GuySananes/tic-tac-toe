# Feature Index

Use this file to find the relevant files before starting any task.
For each area, the files are listed in order: read these first, then edit these.

---

## Board & Game Rules

**Read:** `config.js`, `game.js`  
**Edit:** `config.js` (parameters), `game.js` (logic), `game.test.js` (tests)  
**Never touch:** `server.js`, `matchmaking.js`, `public/`

Examples: changing board size, changing win length, adding a new win condition,
adding a time limit per move, adding a game mode with different rules.

---

## Matchmaking & Room Lifecycle

**Read:** `matchmaking.js`, `server.js`  
**Edit:** `matchmaking.js`  
**Server wiring if new events needed:** `server.js`

Examples: ranked matchmaking, private rooms, rematch logic, queue timeout,
pairing by skill level.

---

## Real-Time Events / Socket Protocol

**Read:** `server.js`, then `public/index.html` (client socket handlers)  
**Edit:** `server.js` (emit/listen), `public/` (client handlers)  
**Reference:** See event table below

Examples: adding a new event, changing event payload shape, adding spectator events.

### Socket Event Reference

| Event | Direction | Payload | Description |
|---|---|---|---|
| `find-game` | client → server | — | Player requests matchmaking |
| `waiting` | server → client | — | No opponent yet, in queue |
| `game-start` | server → client | `{ symbol, roomId }` | Match found, game begins |
| `make-move` | client → server | `cellIndex: number` | Player claims a cell |
| `move-made` | server → both | `{ index, symbol, board }` | Valid move broadcast |
| `game-over` | server → both | `{ winner, isDraw, board }` | Game ended |
| `opponent-left` | server → client | — | Opponent disconnected |

---

## Frontend / UI

**Read:** `public/index.html`, `public/style.css`  
**Edit:** `public/` only  
**Never add game logic here** — the client must only render server state

Examples: redesigning the board, adding animations, showing score history,
mobile layout, dark mode, accessibility improvements.

---

## Auth & User Accounts

**Status: Not yet implemented**  
**Planned insertion point:** Between socket connection and `addToQueue()` in `server.js`  
**New files needed:** `auth.js` (session/token validation), `db.js` or similar  
**Read first:** `docs/architecture.md` → "Adding Auth / User Profiles"

---

## Configuration

**Read:** `config.js`  
**Edit:** `config.js` only  
**Always check this file before reading game.js** — parameters like board size
and win length are defined here, not in the game engine.

Current parameters:
- `BOARD_SIZE` — width/height of the board (default: 3)
- `WIN_LENGTH` — consecutive marks to win (default: 3)
- `SYMBOLS` — player symbols, first goes first (default: `['X', 'O']`)

---

## Tests

**File:** `game.test.js`  
**Run:** `node game.test.js` or `npm test`  
**Covers:** `game.js` only — unit tests for move validation, win detection, draw detection

When to add tests:
- Any new method on `TicTacToeGame`
- Any change to win/draw detection logic
- Any new game mode or rule variant

---

## Deployment

**Platform:** Render.com  
**Start command:** `node server.js`  
**Port:** `process.env.PORT || 3000`  
**Static files:** served from `public/` via Express static middleware
