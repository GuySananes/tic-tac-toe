---
name: Extensibility Check
description: Use this skill before writing or modifying any code in game.js, server.js, or matchmaking.js
version: 1.0.0
---

# Skill: Extensibility Check

**Trigger:** Use this skill before writing or modifying any code in `game.js`, `server.js`, or `matchmaking.js`.

---

## What to do before touching these files

### Step 1 — Read config
Open `config.js` and note the current values of:
- `BOARD_SIZE`
- `WIN_LENGTH`
- `SYMBOLS`

These are the only source of truth for game parameters. Do not proceed until you have read this file.

### Step 2 — Check for hardcoded values in your planned code
Before writing anything, ask yourself:
- Am I about to write a literal `3`, `9`, or `8` as a board dimension? → Use `config.BOARD_SIZE` instead
- Am I about to hardcode a winning line array? → Generate it dynamically from `config.BOARD_SIZE` and `config.WIN_LENGTH`
- Am I about to write `'X'` or `'O'` as a literal? → Use `config.SYMBOLS[0]` and `config.SYMBOLS[1]`
- Am I about to write `Array(9)` or any fixed board length? → Use `Array(config.BOARD_SIZE ** 2)`

### Step 3 — Check separation of concerns
Confirm which file you are editing and that your change belongs there:

| You are editing | Your change must NOT include |
|---|---|
| `game.js` | Any socket, room, or player reference |
| `matchmaking.js` | Any game rule logic or board inspection |
| `server.js` | Any direct board mutation or win detection |

If your change doesn't fit the file you're in, stop and put it in the right file.

### Step 4 — Confirm tests will still pass
- Will any existing test in `game.test.js` break because of your change?
- If you're changing `makeMove()` or `getState()`, are the return shapes identical?
- If you're adding new behavior, is there a test for it?

---

## The rule in one sentence
If the board were resized tomorrow by only changing `config.js`, your code should still work without modification.
