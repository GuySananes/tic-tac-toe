# Health Check

Run a full health check of the codebase:

1. Run `npm test` and report results
2. Check `game.js` — are there any hardcoded board dimensions (literal `3`, `9`, `8`)? 
   If yes, flag them as violations of the extensibility rules in CLAUDE.md
3. Check `server.js` — does the bounds check (`index > N`) derive from config or is it hardcoded?
4. Check `matchmaking.js` — does it contain any game rule logic it shouldn't?
5. Check `config.js` exists and has `BOARD_SIZE`, `WIN_LENGTH`, and `SYMBOLS`
6. Report a summary: what's healthy, what needs attention
