# Game 02: Everest: Summit Quest

- **Category**: Himalayan Adventure
- **Genre**: Survival Climbing
- **Difficulty**: Hard
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
A strategic high-altitude climbing adventure across five iconic expedition camps. Choose safer ridges or steep icefall shortcuts, monitor oxygen, stamina, and core warmth against shifting mountain weather, and make smart camp decisions to reach the summit at dawn. (Arcade fictional experience.)

## Controls
- **Desktop**: Click action panels or press 1-5 hotkeys (Climb, Safe Route, Rest, Eat, Oxygen) · P to Pause
- **Mobile**: Tap route and supply action cards directly on screen

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/everest-summit/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('everest-summit', factory)`.
