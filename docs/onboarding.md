# Onboarding

## What This Project Is

A real-time multiplayer browser game. Two players visit the same URL, click "Find Game",
and are matched automatically. They play on a shared board — all state lives on the server,
the client only renders what it receives.

This project is intentionally used as a learning environment for working with Claude Code.
The codebase is simple by design, but structured for extensibility.

---

## Get Running in 2 Minutes

```bash
git clone https://github.com/GuySananes/tic-tac-toe.git
cd tic-tac-toe
npm install
node server.js
```

Open **two browser tabs** at http://localhost:3000 — both tabs simulate two separate players.

Run tests:
```bash
npm test
```

---

## Codebase at a Glance

```
tic-tac-toe/
├── config.js          ← game parameters (board size, win length) — start here
├── game.js            ← game logic (TicTacToeGame class)
├── game.test.js       ← unit tests for game.js
├── matchmaking.js     ← queue, pairing, room lifecycle
├── server.js          ← socket events, turn enforcement
├── public/            ← frontend (HTML/CSS/JS, no framework)
├── CLAUDE.md          ← Claude Code instructions (auto-loaded every session)
├── .claude/
│   ├── commands/      ← custom slash commands for this project
│   └── hooks/         ← automated hooks (e.g. run tests after edits)
└── docs/
    ├── onboarding.md      ← this file
    ├── architecture.md    ← design decisions and extensibility guidelines
    ├── feature-index.md   ← which files to touch for any given task
    └── roadmap.md         ← planned features and future direction
```

---

## The Most Important Thing to Understand

**`config.js` is the control panel.** Board size, win length, and player symbols
all come from there. The game engine reads config — nothing is hardcoded.

Changing `BOARD_SIZE: 3` to `BOARD_SIZE: 10` should produce a working 10×10 game
with no other changes needed.

---

## Key Concepts

**Server-authoritative state:** The server owns the board. The client owns nothing.
Every move goes: client click → socket event → server validates → server broadcasts result.

**One game instance per room:** `matchmaking.js` creates a new `TicTacToeGame()` per pair.
Games are independent and isolated.

**Turn enforcement in the server:** `server.js` checks that the socket sending a move
actually owns the current turn. `game.js` doesn't know about sockets — it just validates
the move itself.

---

## Before You Start a Task

1. Check `config.js` — what are the current board parameters?
2. Check `docs/feature-index.md` — which files are relevant to your task?
3. Run `npm test` — is the baseline green?
4. Read `CLAUDE.md` — any constraints that apply to your task?
