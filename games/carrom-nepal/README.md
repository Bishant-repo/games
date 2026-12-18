# Game 13: Carrom Nepal

- **Category**: Traditional Games
- **Genre**: Physics Board Game
- **Difficulty**: Medium
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Authentic 2D physics Carrom on a polished wooden board. Slide your striker along the baseline, pull back to aim and dial power, experience realistic coin collisions and wall rebounds, cover the Queen, and compete across Beginner, Intermediate, Advanced AI or 2-Player Local mode.

## Controls
- **Desktop**: Use slider or Left/Right to position striker · Drag back from striker to aim & shoot (or Space)
- **Mobile**: Drag baseline slider to position · Pull back directly on the board to aim & release

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/carrom-nepal/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('carrom-nepal', factory)`.
