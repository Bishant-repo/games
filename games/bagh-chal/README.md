# Game 14: Bagh-Chal Arena

- **Category**: Traditional Games
- **Genre**: Traditional Strategy
- **Difficulty**: Hard
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Faithful digital implementation of traditional Nepali Bagh-Chal with exact 5x5 orthogonal and diagonal intersections, legal move validation, tiger jump-captures, move history, undo, interactive rules tutorial, 2-Player mode, and a Minimax Alpha-Beta AI opponent with 3 skill levels.

## Controls
- **Desktop**: Click board intersections to place goats or move pieces · U to Undo · R for Rules
- **Mobile**: Tap board intersections directly to place or move pieces

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/bagh-chal/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('bagh-chal', factory)`.
