# Game 11: Madal Rhythm

- **Category**: Culture & Festivals
- **Genre**: Music Rhythm Arcade
- **Difficulty**: Hard
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Lock into three original Web Audio rhythmic tracks—Resham Pulse, Himalayan Folk Beat, and Jhyaure Storm. Hit Dhin, Tang, Kha, and Na beats on the glowing strike line for Perfect timing ratings, massive combos, and authentic Bansuri + Madal harmonies.

## Controls
- **Desktop**: D, F, J, K keys (or Left, Down, Up, Right arrows) for the 4 Madal lanes
- **Mobile**: 4 large responsive drum strike pads at the bottom of the stage

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/madal-rhythm/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('madal-rhythm', factory)`.
