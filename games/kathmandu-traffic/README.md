# Game 05: Kathmandu Traffic

- **Category**: Kathmandu & City
- **Genre**: Arcade Driving
- **Difficulty**: Medium
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Take the wheel through vibrant stylized Kathmandu avenues lined with temples and bustling shops. Pick up waiting passengers, race against the fare clock and fuel gauge, dodge microbuses and roadblocks, chain delivery combos, and unlock iconic Nepali vehicles.

## Controls
- **Desktop**: Left / Right (A/D) to steer lanes · Up / Down (W/S) to accelerate / brake · Space to Honk boost
- **Mobile**: Left / Right / Boost / Brake touch controls

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/kathmandu-traffic/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('kathmandu-traffic', factory)`.
