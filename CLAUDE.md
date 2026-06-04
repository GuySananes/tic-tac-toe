# Tic-Tac-Toe — Claude Code Instructions

## Project Overview
Real-time multiplayer board game. Two players connect via browser, are matched automatically,
and play on a shared board. All game state lives on the server; the client only renders what
the server sends.

**Live:** https://tic-tac-toe-dn48.onrender.com  
**Stack:** Node.js, Express, Socket.io, vanilla HTML/CSS/JS (no frontend framework)

---

## Architecture — Read This First

The codebase has a strict separation of concerns. Respect it:

| File | Responsibility | What it must NOT do |
|---|---|---|
| `game.js` | Board state, move validation, win/draw detection | Know about sockets, rooms, or players |
| `matchmaking.js` | Queue, pairing, room lifecycle | Contain any game rule logic |
| `server.js` | Socket events, turn enforcement, routing | Directly mutate board state |
| `config.js` | All game parameters (board size, win length) | Contain logic |
| `public/` | Rendering, UI events, socket client | Hold any authoritative state |

**The client holds zero authoritative state.** It only reflects what the server emits.  
**Never duplicate game logic in the client.**

---

## Extensibility Rules — Critical

This project is designed to evolve. The game engine, board size, win condition, and rules
are treated as configurable — not hardcoded.

### You MUST:
- Read `config.js` for all game parameters before writing any logic
- Use `config.BOARD_SIZE` everywhere — never write the literal `3`, `9`, or `8` as a board dimension
- Generate `WINNING_LINES` dynamically from config — never hardcode them
- Keep `TicTacToeGame` accepting a config object in its constructor
- Keep all rule logic inside `game.js` only

### You MUST NOT:
- Hardcode board dimensions anywhere outside `config.js`
- Add game rule logic to `server.js` or `matchmaking.js`
- Hardcode the number `9` (board length) or `8` (max index) — derive from config
- Assume the win condition is always "3 in a row" — it comes from `config.WIN_LENGTH`

---

## Key Invariants — Never Break These

1. `game.js` exports a class, not a singleton — each match gets its own instance
2. `makeMove()` returns `{ valid, symbol, winner, isDraw, board }` — always all five fields
3. `getState()` returns `{ board, currentTurn }` — shape must not change
4. Turn enforcement happens in `server.js` (`entry.players[entry.game.currentTurn].id !== socket.id`)
5. `matchmaking.js` handles all room and queue lifecycle — server.js never touches `activeGames` directly except to delete after game-over

---

## Running the Project

```bash
npm install
node server.js         # starts on port 3000
npm test               # runs game.test.js
```

Open two browser tabs at http://localhost:3000 to play against yourself.

---

## Roadmap (Planned Features)

See `docs/roadmap.md` for the full list. Current planned directions:
- Configurable board size (e.g. 10x10, 100x100) with configurable win length
- User sign-up / sign-in with persistent profiles
- Spectator mode
- Game history / replay

When implementing any feature, check `docs/roadmap.md` first to ensure the approach
aligns with the planned architecture.

---

## Testing

Tests live in `game.test.js` and run with `node game.test.js` (custom runner, no framework).  
`npm test` must be kept working — update `package.json` scripts if the test command changes.

**After any change to `game.js`:** run the tests before considering the task done.  
**When adding new game behavior:** add a corresponding test case.

---

## Skills

| Skill | Location | When to use |
|---|---|---|
| Extensibility Check | `.claude/skills/extensibility-check/SKILL.md` | Before writing or modifying any code in `game.js`, `server.js`, or `matchmaking.js` |
| Merge to Main | `.claude/skills/merge-to-main/SKILL.md` | When the user asks to merge, ship, or push to main |

---

## What to Check Before Starting Any Task

1. Read `config.js` — understand current board dimensions and win length
2. Read `docs/feature-index.md` — find the relevant files for the feature area
3. Read `docs/architecture.md` — check if the planned approach fits the design
4. Run `npm test` — confirm baseline is green before making changes
