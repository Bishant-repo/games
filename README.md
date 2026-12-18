# NEPALI ARCADE

**PLAY NEPAL. EXPLORE BEYOND.**

A production-quality, static-first HTML5 gaming universe featuring **15 independently playable original browser games** inspired by Nepal's Himalayan peaks, Kathmandu streets, vibrant festivals, and timeless traditional board & hillside games.

Built for **$0/month hosting on Cloudflare Pages Free Plan** with **zero paid APIs, zero backend servers, zero external CDN dependencies**, and 100% locally hosted assets.

---

## Included 15 Original Games

### Category A — Himalayan Adventure
1. **Himalayan Rush** (`/games/himalayan-rush/`) — Flagship parallax 2D endless runner with ravines, suspension bridges, boulders, slide beams, dynamic weather (Clear, Fog, Rain, Snowstorm, Avalanche), altitude progression, and unlockable runners & trails.
2. **Everest: Summit Quest** (`/games/everest-summit/`) — Strategic 2D high-altitude climbing survival adventure across 6 camps from Base Camp (5,364m) to 8,849m.
3. **Trishuli Rapids** (`/games/trishuli-rapids/`) — Whitewater rafting arcade powered by locally bundled **Phaser 3 Arcade Physics** with currents, whirlpools, boulders, and Class I–V rapids.
4. **Trekking Trails Nepal** (`/games/trekking-trails/`) — Top-down 2D Annapurna exploration and landmark photography adventure across 3 mountain zones.

### Category B — Kathmandu & City
5. **Kathmandu Traffic** (`/games/kathmandu-traffic/`) — Arcade city driving & passenger delivery with fuel management, multi-lane traffic, and 4 unlockable Nepali vehicles.
6. **Kathmandu Explorer** (`/games/kathmandu-explorer/`) — Heritage hidden-object adventure & rotating Mandala Lock puzzles inspired by Durbar, Patan, and Bhaktapur courtyards.
7. **Momo Master** (`/games/momo-master/`) — Cooking & time-management arcade featuring Veg, Chicken, and Buff momos across Steamer, Fryer, and Jhol stations + kitchen upgrades.
8. **Bazaar Boss** (`/games/bazaar-boss/`) — Approachable Asan Bazaar business simulation with wholesale restocking, market demand events, interactive customer haggling, and stall upgrades.

### Category C — Culture & Festivals
9. **Dashain Kite Battle** (`/games/dashain-kite/`) — Physics-based rooftop kite flying & stylized Changa Chet string-tension duels with live wind gusts and unlockable kite designs.
10. **Tihar Lights** (`/games/tihar-lights/`) — 6-level radial Rangoli symmetry & clay *diyo* oil lamp illumination puzzle.
11. **Madal Rhythm** (`/games/madal-rhythm/`) — 4-lane Web Audio API percussion rhythm game synced to 3 original Nepali folk-inspired Madal + Bansuri compositions.
12. **Lakhe Guardian** (`/games/lakhe-guardian/`) — 2D festival rooftop action platformer with double-jump and spin-dash across 3 night stages.

### Category D — Traditional Games
13. **Carrom Nepal** (`/games/carrom-nepal/`) — Authentic 2D elastic-collision Carrom board with 3 AI levels and 2-Player Local pass-and-play.
14. **Bagh-Chal Arena** (`/games/bagh-chal/`) — Traditional 5×5 Nepali strategy game with exact diagonal rules, Minimax + Alpha-Beta Pruning AI (3 difficulties), 2-Player mode, Move History, Undo, and built-in rules guide.
15. **Dandi Biyo Legends** (`/games/dandi-biyo/`) — Traditional Nepali hillside sports arcade with wind aim, dual timing gauges (Flick & Strike), projectile bounce/roll physics, and target bonuses.

---

## Local Development

No build step or server runtime is required. Serve the `nepali-arcade/` folder with any static HTTP server:

```bash
cd nepali-arcade
python3 -m http.server 8788
```

Then open `http://localhost:8788/` in your browser. Every route (`/`, `/games/`, `/category/<slug>/`, `/games/<slug>/`, `/profile/`, `/achievements/`, `/about/`, `/privacy/`, `/terms/`) works directly on page refresh.

---

## Project Architecture

```
nepali-arcade/
├── index.html                  # Homepage (Hero, Featured, Categories, Trending, Daily Challenge, Player Hub)
├── 404.html                    # Custom 404 recovery page
├── _headers                    # Cloudflare Pages security & static asset cache headers
├── _redirects                  # Legacy .html -> clean slash URL redirects
├── manifest.webmanifest        # Web app manifest
├── favicon.svg                 # Brand favicon
├── assets/
│   ├── branding/               # Brand SVG emblem
│   ├── images/                 # Hero WebP, 15 unique game artworks (WebP + SVG), 8 Nepali SVG avatars
│   └── vendor/phaser.min.js    # Locally bundled Phaser 3 (lazy-loaded only by Trishuli Rapids)
├── css/
│   ├── main.css                # Design tokens, typography, layout, hero, header/footer
│   ├── components.css          # Game cards, category cards, progression hub, modals, toasts
│   ├── games.css               # Arcade stage shell, HUD, overlays, touch controls
│   └── responsive.css          # Responsive breakpoints & prefers-reduced-motion
├── js/
│   ├── storage-manager.js      # Dual localStorage + IndexedDB persistence with safe fallback & reset
│   ├── audio-manager.js        # Procedural Web Audio API synthesizer (Madal, Bansuri, Singing Bowl, SFX)
│   ├── game-registry.js        # Single-source metadata for all 15 games & 4 categories
│   ├── achievement-system.js   # 20 unlockable local achievements + animated toast notifications
│   ├── player-system.js        # Local profile, shared XP/Level curve, Daily Challenges, local records
│   ├── game-loader.js          # Standardized Arcade Stage Shell, lazy loader, lifecycle & cleanup
│   ├── navigation.js           # Shared header, mobile drawer, instant search modal (/ or Ctrl+K), footer
│   └── app.js                  # Page hydrator for all routes
├── games/
│   ├── index.html              # All Games directory with search, category, favorites & recent filters
│   └── <game-slug>/
│       ├── index.html          # Direct-refresh game details + playable arcade stage
│       ├── game.js             # Self-contained lazy-loaded game module
│       └── README.md           # Per-game technical & gameplay documentation
├── category/<category-slug>/   # Dedicated category pages
├── profile/                    # Local profile editor, avatar picker, local leaderboard, reset data
├── achievements/               # 20 achievements gallery
├── about/                      # About Nepali Arcade
├── privacy/                    # Privacy Policy (local-only transparency)
└── terms/                      # Terms of Use
```

---

## Deploying to Cloudflare Pages (FREE Plan — $0/mo)

1. Push the `nepali-arcade/` directory to a GitHub repository.
2. In **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**, select the repository.
3. Configure build settings:
   - **Framework preset**: `None`
   - **Build command**: *(leave blank)*
   - **Build output directory**: `/` (or `nepali-arcade` if nested in a monorepo)
4. Click **Save and Deploy**.

Cloudflare Pages Free Plan automatically serves all directory `index.html` routes, `404.html`, `_headers`, and `_redirects`.
- Total file count: ~85 files (well below Cloudflare's 20,000-file limit).
- Largest single asset: `assets/vendor/phaser.min.js` (~1.2 MiB, well below Cloudflare's 25 MiB limit).
- Zero Workers, D1, R2, Durable Objects, or paid add-ons required.

---

## Storage Limitations & Privacy

Because Nepali Arcade operates 100% statically with zero backend servers:
- Player profiles, XP, unlocked cosmetics, favorites, achievements, and high scores live in browser `localStorage` and `IndexedDB`.
- Records are **local to the current browser and device**—they do not sync across devices and are not globally verified competitive leaderboards.
- Daily Challenges are seeded deterministically from the visitor's local device date (`YYYY-MM-DD`).
- Players can clear all locally saved data anytime from `/profile/`.

---

## How to Add a New Game

1. Create `/games/<new-slug>/game.js` and register it with:
   ```js
   window.NepaliGameLoader.registerGame('<new-slug>', function (api) {
     // Mount canvas or DOM inside api.mountEl
     // Update HUD via api.setScore(n) and api.setHudExtra(label, value)
     // End runs via api.finishGame({ score, won, title, subtitle, summary, metrics })
     return { start() {}, pause() {}, resume() {}, restart() {}, destroy() {} };
   });
   ```
2. Add original cover artwork to `/assets/images/games/<new-slug>.webp` (or `.svg`).
3. Register the game's metadata entry in `/js/game-registry.js`.
4. Add `/games/<new-slug>/index.html` (with `<body data-page="game" data-game-id="<new-slug>">`) and `/games/<new-slug>/README.md`.
