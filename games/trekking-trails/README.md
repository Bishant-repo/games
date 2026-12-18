# Game 04: Trekking Trails Nepal

- **Category**: Himalayan Adventure
- **Genre**: Exploration Adventure
- **Difficulty**: Easy
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Explore three handcrafted Himalayan regions—Rhododendron Forest, Ghandruk Stone Village, and Poon Hill Dawn Ridge. Cross suspension bridges, avoid rockslide hazards, discover hidden cultural relics, and fill your Trekker's Field Journal.

## Controls
- **Desktop**: WASD / Arrow Keys to explore · Space / E to Photograph Landmark or Collect Relic
- **Mobile**: Virtual D-Pad buttons + Capture / Inspect button

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/trekking-trails/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('trekking-trails', factory)`.
