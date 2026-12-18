# Game 10: Tihar Lights

- **Category**: Culture & Festivals
- **Genre**: Creative Decoration Puzzle
- **Difficulty**: Easy
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Celebrate the Festival of Lights across six warm handcrafted puzzle levels. Match symmetrical marigold, crimson, gold, and turquoise petals to complete intricate rangoli mandalas, then rotate light-paths to illuminate every brass oil lamp around the courtyard.

## Controls
- **Desktop**: Click palette colors & Rangoli petals · Click lamp tiles to ignite and rotate light paths
- **Mobile**: Tap petal swatches and courtyard tiles directly

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/tihar-lights/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('tihar-lights', factory)`.
