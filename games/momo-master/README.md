# Game 07: Momo Master

- **Category**: Kathmandu & City
- **Genre**: Cooking Time-Management
- **Difficulty**: Medium
- **Engine**: HTML5 Canvas 2D / Interactive DOM + Web Audio API

## Overview
Run the busiest momo corner in town! Knead and roll wrappers, spoon Veg, Chicken, or Buff-style fillings, fold dumplings, choose Steamed, Fried, or spicy Jhol broth, and plate orders before customer patience runs out. Spend tips on kitchen upgrades between shifts.

## Controls
- **Desktop**: Click kitchen stations or use Keys 1-7 to prep, cook, and serve orders
- **Mobile**: Tap stations in sequence: Dough -> Filling -> Cooker -> Customer Ticket

## Architecture
- `index.html` — Standalone direct-refresh route for Cloudflare Pages (`/games/momo-master/`).
- `game.js` — Lazy-loaded game module registering with `window.NepaliGameLoader.registerGame('momo-master', factory)`.
