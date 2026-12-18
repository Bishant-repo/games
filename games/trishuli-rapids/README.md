# Game 03: Trishuli Rapids

- **Category**: Himalayan Adventure
- **Genre**: River Rafting Arcade
- **Difficulty**: Medium
- **Engine**: Locally bundled Phaser 3 (Arcade Physics)

## Overview
Powered by locally bundled Phaser 3 physics! Pilot an expedition raft down Nepal's legendary Trishuli gorge. Fight cross-currents, weave through narrow canyon gates, escape pulling whirlpools, and collect floating prayer tokens as the river escalates from Class I to Class V.

## Controls
- **Desktop**: Arrow Keys / WASD to paddle & steer · Space for Paddle Surge
- **Mobile**: On-screen Left / Right / Surge paddle buttons or touch-drag

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/trishuli-rapids/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('trishuli-rapids', factory)`.
