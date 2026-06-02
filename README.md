# Tic-Tac-Toe

A real-time multiplayer tic-tac-toe game playable in the browser.

**Live:** [https://tic-tac-toe-dn48.onrender.com](https://tic-tac-toe-dn48.onrender.com)

## How to Play

1. Open the game and click **Find Game** — the server puts you in a matchmaking queue.
2. When a second player joins, both are paired and assigned X or O at random. X always goes first.
3. Take turns clicking empty cells. The first to get three in a row wins; fill the board with no winner and it's a draw.
4. Click **Play Again** after a match to rejoin the queue.

## Tech Stack

- **Node.js** — runtime
- **Express** — serves the static frontend
- **Socket.io** — real-time bidirectional communication over WebSockets
- **HTML / CSS / JavaScript** — frontend, no frameworks

## Run Locally

```bash
git clone <repo-url>
cd tic-tac-toe
npm install
node server.js
```

Then open [http://localhost:3000](http://localhost:3000) in two browser tabs to play against yourself.

## How It Works

The server maintains a matchmaking queue and a map of active games. When two players connect and both emit `find-game`, the server pairs them into a Socket.io room and assigns symbols.

From there, all game state lives on the server (`game.js`). A player's click emits `make-move` with the cell index; the server validates the move, updates the board, and broadcasts `move-made` to both players in the room. If the move ends the game, a `game-over` event follows with the result. Disconnections are detected via Socket.io's `disconnect` event and the opponent is notified immediately.

The client holds no authoritative state — it only reflects what the server sends.
