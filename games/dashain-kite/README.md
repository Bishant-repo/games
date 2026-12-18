# Game 09: Dashain Kite Battle

- **Category**: Culture & Festivals
- **Genre**: Physics Kite Arcade
- **Difficulty**: Medium
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Soar into golden Dashain skies! Read live wind direction and gusts, pull or release your wooden lattu spool to balance string tension, dodge swooping birds and antennae, and cross rival kite strings at superior tension to claim Changa Chet victories and unlock ornate kite designs.

## Controls
- **Desktop**: Arrow Keys / WASD to steer kite · Space (Hold) to Pull / Tighten String · Shift to Release Slack
- **Mobile**: Touch-drag sky direction + Pull / Slack buttons

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/dashain-kite/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('dashain-kite', factory)`.
