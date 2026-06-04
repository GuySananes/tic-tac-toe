# Roadmap

This file defines the planned direction of the project. Claude Code must read this
before designing any feature to ensure implementation choices don't conflict with
upcoming work.

---

## Planned Features

### 1. Configurable Board Size
**Status:** Config structure in place, game engine needs dynamic win-line generation  
**Goal:** Support any NxN board with configurable win length (e.g. 5-in-a-row on 10x10, or 5-in-a-row on 100x100)  
**Constraint:** Only `config.js` should change to resize the board — no other file

### 2. User Sign-Up / Sign-In
**Status:** Not started  
**Goal:** Players create accounts, have persistent usernames, and are identified across sessions  
**Planned approach:** JWT-based auth, user stored in a lightweight DB (SQLite or similar)  
**Constraint:** Auth layer sits between socket connection and matchmaking — game logic untouched

### 3. Persistent Score Tracking
**Status:** Not started  
**Depends on:** User auth (feature 2)  
**Goal:** Win/loss/draw record per user, visible on a profile or leaderboard

### 4. Spectator Mode
**Status:** Not started  
**Goal:** A third party can watch an active game in real-time without playing  
**Planned approach:** Add `spectators` set to each active game entry; broadcast moves to them  
**Constraint:** Zero changes to `game.js` — purely a `matchmaking.js` + `server.js` concern

### 5. Game History & Replay
**Status:** Not started  
**Goal:** After a game ends, players can step through the move history  
**Planned approach:** Record `{ index, symbol, timestamp }` per move in `matchmaking.js`  
**Constraint:** Zero changes to `game.js`

### 6. Private Rooms
**Status:** Not started  
**Goal:** Player can generate a shareable link to play against a specific friend  
**Planned approach:** Room code generated on demand; skip the matchmaking queue

### 7. Rematch
**Status:** Not started  
**Goal:** After game-over, both players can accept a rematch in the same room  
**Planned approach:** Keep room open after `game-over`; allow a new `TicTacToeGame` instance to be created in-place

---

## Design Constraints to Respect

- The client must never hold authoritative game state — this must hold even as features grow
- `game.js` must remain a pure, framework-free class with no socket/network knowledge
- All game parameters must remain in `config.js` — never scattered across files
- New modules (auth, db, history) should be added as separate files, not merged into existing ones
