# Game 01: Himalayan Rush

- **Category**: Himalayan Adventure
- **Genre**: Endless Runner
- **Difficulty**: Medium
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Sprint across breathtaking multi-layered Himalayan ridges as speed rises and altitude shifts from pine valleys to high glacier storms. Leap ravines, slide beneath timber beams, dodge falling boulders, survive avalanche waves, and unlock new Nepali runners and mountain trails.

## Controls
- **Desktop**: Space / Up / W to Jump (double-tap for agile hop) · Down / S to Slide · P to Pause
- **Mobile**: Tap upper screen or Jump button to leap · Swipe down or Slide button to duck

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/himalayan-rush/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('himalayan-rush', factory)`.
