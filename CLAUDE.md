# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running

Vanilla JS + Canvas Tetris with no dependencies, `package.json`, build step, linter or tests. Verify changes by playing in a browser.

```powershell
start index.html              # open directly
python -m http.server 8000    # or serve at http://localhost:8000
```

## Language

Always respond to the user in Spanish.

UI strings (`PAUSA`, `Puntuación`, `Reiniciar`), `<html lang="es">` and `README.md` are in Spanish; panel labels (`SCORE`, `LINES`, `LEVEL`, `NEXT`) and code identifiers are in English. Follow the same split.

## Architecture

Game logic is in `game.js`; local records (storage in `localStorage['tetris.records']` and table rendering) are in `records.js`. Both are classic scripts (no modules), `records.js` first. Loading shows `#start-screen`; `init()` runs only when "Jugar" is clicked (`started` is `false` until then, and there is no `board`/`current` yet). State lives in top-level `let` variables, and `init()` is also the restart handler, so any new state must be reset there.

- **Color index is the piece identity.** A piece's type (1–8) indexes both `PIECES` and `COLORS`, and the same number fills the shape matrix cells and, after `merge()`, the `board` cells (`0` = empty). Type 8 is the "tuerca" (3×3, empty center), picked by `randomPiece()` with probability `NUT_CHANCE`; otherwise one of the 7 classics (hardcoded `7`). Adding a piece means updating both arrays and `randomPiece()`.
- **Lock chain:** `lockPiece()` → `merge()` → `clearLines()` → `spawn()` → possibly `endGame()`. It is reached from three places: gravity in `loop()`, `softDrop()` and `hardDrop()`.
- **Two update paths:** `loop()` (`requestAnimationFrame`) handles gravity and drawing; the `keydown` listener mutates state directly. Pause and game over work by cancelling `animId`, so check what happens when they are triggered from *inside* `loop()`, which schedules the next frame after the lock chain returns.
- **HUD is not redrawn by the loop.** Score, lines and level appear only when `updateHUD()` is called.
- **Overlay is shared** between pause and game over (`#overlay`, toggled with the `hidden` class). `#gameover-records` inside it is shown by `endGame()` and hidden by `init()`.
- **Pending record:** a top-5 score waits in `pendingRecord` until saved; `init()` and `pagehide` save it first, so restarting or reloading never drops it.

## Keeping files in sync

- `COLS × BLOCK` by `ROWS × BLOCK` must match `width`/`height` of `<canvas id="board">` in `index.html`.
- `drawNext()` uses its own cell size (`NB = 30`) and a 4×4 grid, matching the 120×120 `#next-canvas`.
- Controls are listed in the `keydown` listener, the panel in `index.html` and the table in `README.md`. Scoring, speed formula and tunable constants are also documented in `README.md`.
