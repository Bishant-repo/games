# Game 06: Kathmandu Explorer

- **Category**: Kathmandu & City
- **Genre**: Hidden-Object & Puzzle
- **Difficulty**: Easy
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Inspect richly illustrated Kathmandu Valley courtyards inspired by Durbar Square, Patan's bronze ateliers, and Bhaktapur's pottery plazas. Locate hidden handcrafted artifacts, learn their stories, and unlock the next courtyard by solving an ancient Mandala Lock puzzle.

## Controls
- **Desktop**: Mouse click to inspect & collect artifacts · H for subtle Hint shimmer
- **Mobile**: Tap directly on hidden artifacts and mandala puzzle tiles

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/kathmandu-explorer/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('kathmandu-explorer', factory)`.
