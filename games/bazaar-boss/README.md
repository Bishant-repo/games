# Game 08: Bazaar Boss

- **Category**: Kathmandu & City
- **Genre**: Business Simulation
- **Difficulty**: Medium
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Build a thriving Kathmandu marketplace business over escalating market days. Buy Ilam Tea, Spices, Pashmina Shawls, and Singing Bowls from wholesalers, react to Tourist Season or Festival Demand spikes, negotiate prices with live customer mood meters, and upgrade your shops.

## Controls
- **Desktop**: Click to restock inventory, set prices, haggle offers, and unlock shop upgrades
- **Mobile**: Touch-friendly shop tabs, slider pricing, and quick negotiation buttons

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/bazaar-boss/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('bazaar-boss', factory)`.
