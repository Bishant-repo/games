# Game 15: Dandi Biyo Legends

- **Category**: Traditional Games
- **Genre**: Traditional Sports Arcade
- **Difficulty**: Easy
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Play Nepal's iconic rural pastime in a scenic terraced hill stadium. Aim into the wind, nail the Ground-Flick timing gauge to pop the wooden biyo skyward, then strike it cleanly with your dandi stick for maximum launch angle, carry distance, target ring bonuses, and local records.

## Controls
- **Desktop**: Left / Right to adjust aim & wind compensation · Space / Click to Flick and Strike on the timing meter
- **Mobile**: Aim buttons + large Strike / Flick tap button

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/dandi-biyo/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('dandi-biyo', factory)`.
