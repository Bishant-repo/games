# Game 12: Lakhe Guardian

- **Category**: Culture & Festivals
- **Genre**: 2D Action Platformer
- **Difficulty**: Hard
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
A respectful fantasy platformer inspired by the traditional Lakhe guardian of Kathmandu's Indra Jatra. Sprint and double-jump over carved pagoda roofs, spin-dash through lantern garlands, collect golden festival tokens, unlock mythic abilities, and complete three timed night stages.

## Controls
- **Desktop**: A / D or Left / Right to run · W / Up / Space to Jump & Double Jump · Shift / X to Spin-Dash
- **Mobile**: Left / Right + Jump + Dash touch pads

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/lakhe-guardian/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('lakhe-guardian', factory)`.
