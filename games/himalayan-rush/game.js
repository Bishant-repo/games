/**
 * GAME 01: HIMALAYAN RUSH (Flagship Endless Runner)
 * Multi-layer parallax Himalayan runner with ravines, suspension bridges,
 * rolling boulders, slide beams, dynamic weather (Clear, Fog, Rain, Snowstorm,
 * Avalanche), altitude zones, and locally saved unlockable runners & trails.
 */
(function () {
  'use strict';

  const SKINS = [
    { id: 'sherpa', name: 'Sherpa Runner', cost: 0, jacket: '#FF5C1A', scarf: '#E5B55C', hat: '#C93135' },
    { id: 'guide', name: 'Trail Guide', cost: 40, jacket: '#24B8A8', scarf: '#FFF3C4', hat: '#1E3A5F' },
    { id: 'leopard', name: 'Snow Leopard', cost: 90, jacket: '#DDE5EE', scarf: '#FF5C1A', hat: '#4B5868' },
    { id: 'royal', name: 'Royal Herder', cost: 160, jacket: '#E5B55C', scarf: '#D92E38', hat: '#2C1810' }
  ];

  const TRAILS = [
    { id: 'khumbu', name: 'Khumbu Dawn', cost: 0, skyTop: '#101829', skyMid: '#2D273A', skyBot: '#D4682E', farCol: '#1E2438', nearCol: '#161B26' },
    { id: 'annapurna', name: 'Annapurna Dusk', cost: 60, skyTop: '#171124', skyMid: '#46263A', skyBot: '#E88B44', farCol: '#291F33', nearCol: '#181421' },
    { id: 'langtang', name: 'Langtang Glacier', cost: 120, skyTop: '#0B1826', skyMid: '#1D3B54', skyBot: '#7BB5D3', farCol: '#1C3447', nearCol: '#11212E' }
  ];

  const WEATHERS = ['CLEAR', 'FOG', 'RAIN', 'SNOW', 'AVALANCHE'];

  window.NepaliGameLoader.registerGame('himalayan-rush', function (api) {
    const W = 960;
    const H = 540;
    const GROUND_Y = 432;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(canvas);

    // Persistent unlock data
    let meta = window.NepaliStorage.get('himalayan_rush_meta', {
      coins: 0,
      unlockedSkins: ['sherpa'],
      unlockedTrails: ['khumbu'],
      skin: 'sherpa',
      trail: 'khumbu',
      bestDistance: 0
    });

    function saveMeta() {
      window.NepaliStorage.set('himalayan_rush_meta', meta);
    }

    function renderMenuShop() {
      const box = api.menuOptionsEl;
      if (!box) return;
      box.innerHTML = `
        <div style="text-align:left;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.75rem;color:var(--accent-gold);margin-bottom:8px;">
            <span>BANK: ${meta.coins} COINS</span>
            <span>BEST: ${Math.floor(meta.bestDistance)}m</span>
          </div>
          <div style="font-size:0.74rem;color:var(--text-muted);margin-bottom:5px;">RUNNER</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;" id="hr-skins"></div>
          <div style="font-size:0.74rem;color:var(--text-muted);margin-bottom:5px;">MOUNTAIN TRAIL</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;" id="hr-trails"></div>
        </div>
      `;
      const sEl = box.querySelector('#hr-skins');
      SKINS.forEach((s) => {
        const owned = meta.unlockedSkins.includes(s.id);
        const active = meta.skin === s.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm ' + (active ? 'btn-primary' : 'btn-secondary');
        btn.textContent = owned ? s.name : `${s.name} (${s.cost}c)`;
        btn.onclick = () => {
          if (owned) {
            meta.skin = s.id;
            saveMeta();
            renderMenuShop();
          } else if (meta.coins >= s.cost) {
            meta.coins -= s.cost;
            meta.unlockedSkins.push(s.id);
            meta.skin = s.id;
            saveMeta();
            window.NepaliAudio.sfx.coin();
            renderMenuShop();
          } else {
            window.NepaliAudio.sfx.hit();
          }
        };
        sEl.appendChild(btn);
      });
      const tEl = box.querySelector('#hr-trails');
      TRAILS.forEach((t) => {
        const owned = meta.unlockedTrails.includes(t.id);
        const active = meta.trail === t.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-sm ' + (active ? 'btn-primary' : 'btn-secondary');
        btn.textContent = owned ? t.name : `${t.name} (${t.cost}c)`;
        btn.onclick = () => {
          if (owned) {
            meta.trail = t.id;
            saveMeta();
            renderMenuShop();
          } else if (meta.coins >= t.cost) {
            meta.coins -= t.cost;
            meta.unlockedTrails.push(t.id);
            meta.trail = t.id;
            saveMeta();
            window.NepaliAudio.sfx.coin();
            renderMenuShop();
          } else {
            window.NepaliAudio.sfx.hit();
          }
        };
        tEl.appendChild(btn);
      });
    }
    renderMenuShop();

    // Game State
    let rafId = 0;
    let lastTs = 0;
    let running = false;
    let paused = false;

    let speed = 340;
    let distance = 0;
    let runCoins = 0;
    let score = 0;
    let weather = 'CLEAR';
    let weatherTimer = 14;
    let avalancheWarn = 0;
    let screenShake = 0;

    let player = {};
    let obstacles = [];
    let gaps = [];
    let coins = [];
    let particles = [];
    let spawnTimer = 1.2;
    let coinTimer = 0.8;
    let bgScroll = 0;
    let keys = { down: false };

    function resetState() {
      speed = 350;
      distance = 0;
      runCoins = 0;
      score = 0;
      weather = 'CLEAR';
      weatherTimer = 13;
      avalancheWarn = 0;
      screenShake = 0;
      bgScroll = 0;
      obstacles = [];
      gaps = [];
      coins = [];
      particles = [];
      spawnTimer = 1.1;
      coinTimer = 0.6;
      player = {
        x: 175,
        y: GROUND_Y,
        vy: 0,
        w: 36,
        h: 58,
        grounded: true,
        jumpsLeft: 2,
        sliding: false,
        slideTimer: 0,
        runPhase: 0,
        shield: 0,
        scarfWave: 0
      };
      api.setScore(0);
      api.setHudExtra('Altitude', '2,800m · CLEAR');
    }

    function doJump() {
      if (!running || paused) return;
      if (player.jumpsLeft > 0) {
        player.vy = player.jumpsLeft === 2 ? -635 : -545;
        player.grounded = false;
        player.sliding = false;
        player.jumpsLeft--;
        window.NepaliAudio.sfx.jump();
        for (let i = 0; i < 8; i++) {
          particles.push({
            x: player.x + 14,
            y: player.y,
            vx: -60 - Math.random() * 90,
            vy: -30 - Math.random() * 70,
            life: 0.35 + Math.random() * 0.2,
            r: 3 + Math.random() * 3,
            col: '#F4EAE0'
          });
        }
      }
    }

    function doSlide(active) {
      if (!running || paused) return;
      if (active) {
        if (!player.grounded) {
          player.vy = Math.max(player.vy, 520); // fast-fall
        } else if (!player.sliding) {
          player.sliding = true;
          player.slideTimer = 0.62;
          window.NepaliAudio.sfx.slide();
        }
      } else {
        player.sliding = false;
      }
    }

    // Input listeners
    const onKeyDown = (e) => {
      if (!running || paused) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        doJump();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        keys.down = true;
        doSlide(true);
      }
    };
    const onKeyUp = (e) => {
      if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        keys.down = false;
        player.sliding = false;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Canvas Swipe / Tap Controls for Mobile
    let touchStartY = 0;
    const onPointerDown = (e) => {
      if (!running || paused) return;
      touchStartY = e.clientY;
    };
    const onPointerUp = (e) => {
      if (!running || paused) return;
      const dy = e.clientY - touchStartY;
      if (dy > 34) doSlide(true);
      else doJump();
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    api.setTouchControls([
      { label: 'SLIDE', side: 'left', onDown: () => doSlide(true), onUp: () => doSlide(false) },
      { label: 'JUMP', side: 'right', accent: true, onDown: () => doJump() }
    ]);

    function spawnHazard() {
      const r = Math.random();
      if (weather === 'AVALANCHE' && r < 0.45) {
        // Rolling boulder from upper right
        obstacles.push({
          type: 'boulder',
          x: W + 60,
          y: GROUND_Y - 26,
          r: 25,
          rot: 0,
          extraSpeed: 135
        });
      } else if (r < 0.28) {
        // Ravine with broken suspension bridge gap
        const gw = 118 + Math.min(80, distance * 0.04);
        gaps.push({ x: W + 40, w: gw, isBridge: Math.random() < 0.65 });
      } else if (r < 0.56) {
        // Low timber prayer-gate beam (must slide under!)
        obstacles.push({
          type: 'beam',
          x: W + 40,
          y: GROUND_Y - 76,
          w: 66,
          h: 36
        });
      } else if (r < 0.8) {
        // Jagged alpine rock / ice spike
        obstacles.push({
          type: 'rock',
          x: W + 40,
          y: GROUND_Y,
          w: 44,
          h: 48
        });
      } else {
        // Rolling boulder
        obstacles.push({
          type: 'boulder',
          x: W + 50,
          y: GROUND_Y - 24,
          r: 24,
          rot: 0,
          extraSpeed: 95
        });
      }
    }

    function spawnCoinArc() {
      const baseX = W + 60;
      const pattern = Math.random();
      if (pattern < 0.5) {
        // Jump arc
        for (let i = 0; i < 5; i++) {
          coins.push({
            x: baseX + i * 38,
            y: GROUND_Y - 46 - Math.sin((i / 4) * Math.PI) * 85,
            r: 11,
            type: 'coin',
            collected: false
          });
        }
      } else {
        // Low line or yak-bell shield booster
        const isShield = Math.random() < 0.14;
        if (isShield) {
          coins.push({ x: baseX, y: GROUND_Y - 82, r: 15, type: 'bell', collected: false });
        } else {
          for (let i = 0; i < 4; i++) {
            coins.push({ x: baseX + i * 36, y: GROUND_Y - 24, r: 11, type: 'coin', collected: false });
          }
        }
      }
    }

    function getAltitudeZone(dist) {
      const alt = Math.floor(2800 + dist * 4.5);
      let zone = 'Lukla Pines';
      if (alt >= 6200) zone = 'Summit Storm';
      else if (alt >= 4800) zone = 'Khumbu Glacier';
      else if (alt >= 3600) zone = 'Namche Ridge';
      return { alt, zone };
    }

    function update(dt) {
      speed = Math.min(720, 350 + distance * 0.24);
      const dx = speed * dt;
      distance += dx * 0.045;
      bgScroll += dx;

      // Weather progression
      weatherTimer -= dt;
      if (weatherTimer <= 0) {
        const nextIdx = (WEATHERS.indexOf(weather) + 1 + Math.floor(Math.random() * 2)) % WEATHERS.length;
        weather = WEATHERS[nextIdx];
        weatherTimer = weather === 'AVALANCHE' ? 9 : 14;
        if (weather === 'AVALANCHE') {
          avalancheWarn = 2.6;
          screenShake = 0.5;
          window.NepaliAudio.sfx.hit();
        }
      }
      if (avalancheWarn > 0) avalancheWarn -= dt;
      if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 1.4);

      // Player physics
      player.runPhase += dt * (speed / 30);
      player.scarfWave += dt * 11;
      if (player.shield > 0) player.shield = Math.max(0, player.shield - dt);

      if (player.sliding) {
        player.slideTimer -= dt;
        if (player.slideTimer <= 0 && !keys.down) player.sliding = false;
      }

      const overGap = gaps.some((g) => player.x + 12 > g.x && player.x - 10 < g.x + g.w);

      player.vy += 1720 * dt;
      player.y += player.vy * dt;

      if (!overGap && player.y >= GROUND_Y) {
        player.y = GROUND_Y;
        player.vy = 0;
        player.grounded = true;
        player.jumpsLeft = 2;
      } else if (overGap && player.y >= GROUND_Y) {
        player.grounded = false;
      }

      if (player.y > H + 70) {
        endRun('Fell into a Himalayan ravine!');
        return;
      }

      // Spawners
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnHazard();
        spawnTimer = Math.max(0.72, 1.55 - (speed - 350) / 700) + Math.random() * 0.45;
      }
      coinTimer -= dt;
      if (coinTimer <= 0) {
        spawnCoinArc();
        coinTimer = 1.6 + Math.random() * 1.1;
      }

      // Player hitbox
      const pH = player.sliding ? 28 : 54;
      const px1 = player.x - 13;
      const py1 = player.y - pH;
      const px2 = player.x + 15;
      const py2 = player.y - 2;

      // Update gaps
      for (let i = gaps.length - 1; i >= 0; i--) {
        gaps[i].x -= dx;
        if (gaps[i].x + gaps[i].w < -60) gaps.splice(i, 1);
      }

      // Update obstacles & collision
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const o = obstacles[i];
        o.x -= dx + (o.extraSpeed || 0) * dt;
        if (o.type === 'boulder') o.rot -= dt * 8;

        let hit = false;
        if (o.type === 'boulder') {
          const cx = Math.max(px1, Math.min(o.x, px2));
          const cy = Math.max(py1, Math.min(o.y, py2));
          const dist2 = (o.x - cx) ** 2 + (o.y - cy) ** 2;
          hit = dist2 < (o.r - 4) ** 2;
        } else if (o.type === 'beam') {
          hit = px2 > o.x + 4 && px1 < o.x + o.w - 4 && py2 > o.y + 4 && py1 < o.y + o.h - 2;
        } else if (o.type === 'rock') {
          hit = px2 > o.x + 7 && px1 < o.x + o.w - 7 && py2 > o.y - o.h + 8 && py1 < o.y;
        }

        if (hit) {
          if (player.shield > 0) {
            player.shield = 0;
            obstacles.splice(i, 1);
            screenShake = 0.35;
            window.NepaliAudio.sfx.windCut();
            continue;
          }
          window.NepaliAudio.sfx.hit();
          endRun(o.type === 'boulder' ? 'Struck by a tumbling boulder!' : 'Blocked on the mountain ridge!');
          return;
        }
        if (o.x < -120) obstacles.splice(i, 1);
      }

      // Update coins
      for (let i = coins.length - 1; i >= 0; i--) {
        const c = coins[i];
        c.x -= dx;
        if (!c.collected) {
          const cx = Math.max(px1, Math.min(c.x, px2));
          const cy = Math.max(py1, Math.min(c.y, py2));
          if ((c.x - cx) ** 2 + (c.y - cy) ** 2 < (c.r + 6) ** 2) {
            c.collected = true;
            if (c.type === 'bell') {
              player.shield = 8;
              window.NepaliAudio.sfx.lampLight();
            } else {
              runCoins++;
              window.NepaliAudio.sfx.coin();
            }
            for (let k = 0; k < 6; k++) {
              particles.push({
                x: c.x,
                y: c.y,
                vx: (Math.random() - 0.5) * 140,
                vy: -40 - Math.random() * 100,
                life: 0.4,
                r: 3,
                col: c.type === 'bell' ? '#3EA8FF' : '#FFD36E'
              });
            }
          }
        }
        if (c.x < -40 || c.collected) coins.splice(i, 1);
      }

      // Weather particles
      if (weather === 'SNOW' || weather === 'AVALANCHE') {
        for (let k = 0; k < (weather === 'AVALANCHE' ? 4 : 2); k++) {
          particles.push({
            x: W + Math.random() * 40,
            y: Math.random() * H * 0.85,
            vx: -260 - Math.random() * 180,
            vy: 90 + Math.random() * 90,
            life: 2.2,
            r: 2 + Math.random() * 2.5,
            col: 'rgba(255,255,255,0.85)'
          });
        }
      } else if (weather === 'RAIN') {
        for (let k = 0; k < 3; k++) {
          particles.push({
            x: Math.random() * (W + 120),
            y: -10,
            vx: -220,
            vy: 620,
            life: 0.9,
            r: 1.5,
            rain: true,
            col: 'rgba(170,210,255,0.65)'
          });
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) particles.splice(i, 1);
      }

      score = Math.floor(distance * 2 + runCoins * 15);
      api.setScore(score);
      const { alt } = getAltitudeZone(distance);
      api.setHudExtra('Altitude', `${alt.toLocaleString()}m · ${weather}`);
    }

    function endRun(reason) {
      running = false;
      meta.coins += runCoins;
      if (distance > meta.bestDistance) meta.bestDistance = distance;
      saveMeta();
      renderMenuShop();
      const { alt, zone } = getAltitudeZone(distance);
      api.finishGame({
        score,
        won: distance >= 500,
        title: distance >= 500 ? 'Himalayan Milestone!' : 'Trail Run Ended',
        subtitle: reason,
        summary: `Distance: <strong>${Math.floor(distance)}m</strong> · Peak Altitude: <strong>${alt.toLocaleString()}m (${zone})</strong> · Coins Banked: <strong>+${runCoins}</strong>`,
        metrics: { distance: Math.floor(distance), coins: runCoins }
      });
    }

    function drawMountainLayer(scrollFactor, baseY, amp, peaks, fill, snow) {
      const offset = (bgScroll * scrollFactor) % W;
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let pass = 0; pass < 2; pass++) {
        const startX = -offset + pass * W;
        for (let i = 0; i <= peaks; i++) {
          const x = startX + (i / peaks) * W;
          const peakH = Math.abs(Math.sin(i * 1.9 + peaks)) * amp + amp * 0.25;
          const y = baseY - (i % 2 === 0 ? peakH : peakH * 0.35);
          ctx.lineTo(x, y);
        }
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      if (snow) {
        ctx.fillStyle = 'rgba(255, 246, 236, 0.22)';
        for (let pass = 0; pass < 2; pass++) {
          const startX = -offset + pass * W;
          for (let i = 0; i < peaks; i += 2) {
            const x = startX + (i / peaks) * W;
            const peakH = Math.abs(Math.sin(i * 1.9 + peaks)) * amp + amp * 0.25;
            const y = baseY - peakH;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - 26, y + 40);
            ctx.lineTo(x + 28, y + 36);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    }

    function render() {
      const trail = TRAILS.find((t) => t.id === meta.trail) || TRAILS[0];
      const skin = SKINS.find((s) => s.id === meta.skin) || SKINS[0];

      ctx.save();
      if (screenShake > 0) {
        ctx.translate((Math.random() - 0.5) * 10 * screenShake, (Math.random() - 0.5) * 8 * screenShake);
      }

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, trail.skyTop);
      sky.addColorStop(0.55, trail.skyMid);
      sky.addColorStop(1, trail.skyBot);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Sun / Moon glow
      ctx.fillStyle = 'rgba(255, 224, 165, 0.85)';
      ctx.beginPath();
      ctx.arc(740, 122, 34, 0, Math.PI * 2);
      ctx.fill();

      // Parallax Mountains (3 distant layers)
      drawMountainLayer(0.08, 360, 195, 6, trail.farCol, true);
      drawMountainLayer(0.18, 395, 130, 8, trail.nearCol, true);

      // Parallax Pine Forest Silhouette
      const pineOffset = (bgScroll * 0.42) % 120;
      ctx.fillStyle = '#0D131B';
      for (let x = -pineOffset - 60; x < W + 80; x += 48) {
        const h = 42 + ((Math.abs(Math.floor(x / 48)) * 17) % 34);
        ctx.beginPath();
        ctx.moveTo(x, GROUND_Y);
        ctx.lineTo(x + 14, GROUND_Y - h);
        ctx.lineTo(x + 28, GROUND_Y);
        ctx.closePath();
        ctx.fill();
      }

      // Prayer flags strung high in foreground parallax
      const flagOffset = (bgScroll * 0.6) % 340;
      const flagCols = ['#2D6CDF', '#F5F5F5', '#D9383A', '#26A65B', '#F2C94C'];
      for (let x = -flagOffset; x < W + 340; x += 340) {
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, 128);
        ctx.quadraticCurveTo(x + 170, 178, x + 340, 128);
        ctx.stroke();
        for (let f = 1; f < 10; f++) {
          const t = f / 10;
          const fx = x + t * 340;
          const fy = 128 + 4 * t * (1 - t) * 50;
          ctx.fillStyle = flagCols[f % flagCols.length];
          ctx.fillRect(fx, fy, 14, 11);
        }
      }

      // Ground segments (leaving ravines open)
      ctx.fillStyle = '#1E242E';
      ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
      ctx.fillStyle = '#E8EEF5';
      ctx.fillRect(0, GROUND_Y, W, 8);

      // Draw ravines & broken suspension bridges
      gaps.forEach((g) => {
        ctx.fillStyle = '#07090D';
        ctx.fillRect(g.x, GROUND_Y - 1, g.w, H - GROUND_Y + 4);
        // Cliff edges
        ctx.fillStyle = '#2B3240';
        ctx.fillRect(g.x - 6, GROUND_Y, 6, H - GROUND_Y);
        ctx.fillRect(g.x + g.w, GROUND_Y, 6, H - GROUND_Y);
        if (g.isBridge) {
          // Broken dangling rope rails
          ctx.strokeStyle = '#9E7342';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(g.x, GROUND_Y - 22);
          ctx.quadraticCurveTo(g.x + g.w * 0.3, GROUND_Y + 34, g.x + g.w * 0.42, GROUND_Y + 55);
          ctx.moveTo(g.x + g.w, GROUND_Y - 22);
          ctx.quadraticCurveTo(g.x + g.w * 0.72, GROUND_Y + 30, g.x + g.w * 0.62, GROUND_Y + 48);
          ctx.stroke();
        }
      });

      // Draw Coins & Yak Bells
      coins.forEach((c) => {
        if (c.type === 'bell') {
          ctx.fillStyle = '#3EA8FF';
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFF';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          ctx.fillStyle = '#E5B55C';
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFF4C2';
          ctx.beginPath();
          ctx.arc(c.x - 3, c.y - 3, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Draw Obstacles
      obstacles.forEach((o) => {
        if (o.type === 'rock') {
          ctx.fillStyle = '#4A5568';
          ctx.beginPath();
          ctx.moveTo(o.x, o.y);
          ctx.lineTo(o.x + o.w * 0.45, o.y - o.h);
          ctx.lineTo(o.x + o.w, o.y);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#DCE5F0';
          ctx.beginPath();
          ctx.moveTo(o.x + o.w * 0.45, o.y - o.h);
          ctx.lineTo(o.x + o.w * 0.28, o.y - o.h * 0.6);
          ctx.lineTo(o.x + o.w * 0.62, o.y - o.h * 0.58);
          ctx.closePath();
          ctx.fill();
        } else if (o.type === 'beam') {
          // Carved wooden archway beam to slide under
          ctx.fillStyle = '#5C3218';
          ctx.fillRect(o.x, o.y, o.w, o.h);
          ctx.fillStyle = '#FF5C1A';
          ctx.fillRect(o.x, o.y + o.h - 6, o.w, 6);
          ctx.fillStyle = '#3A1E0D';
          ctx.fillRect(o.x + 6, o.y - 120, 8, 120);
          ctx.fillRect(o.x + o.w - 14, o.y - 120, 8, 120);
        } else if (o.type === 'boulder') {
          ctx.save();
          ctx.translate(o.x, o.y);
          ctx.rotate(o.rot);
          ctx.fillStyle = '#6B7280';
          ctx.beginPath();
          ctx.arc(0, 0, o.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#3F4652';
          ctx.beginPath();
          ctx.arc(-6, -5, o.r * 0.35, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#CBD5E1';
          ctx.beginPath();
          ctx.arc(7, 6, o.r * 0.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // Draw Player Runner
      ctx.save();
      ctx.translate(player.x, player.y);
      if (player.shield > 0) {
        ctx.strokeStyle = 'rgba(62, 168, 255, 0.8)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -28, 36, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (player.sliding) {
        // Low agile slide pose
        ctx.fillStyle = skin.jacket;
        ctx.fillRect(-20, -24, 38, 18);
        ctx.fillStyle = '#F2C59F';
        ctx.beginPath();
        ctx.arc(14, -22, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = skin.hat;
        ctx.fillRect(6, -32, 16, 7);
      } else {
        const legSwing = player.grounded ? Math.sin(player.runPhase) * 12 : 8;
        // Flowing scarf
        ctx.strokeStyle = skin.scarf;
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-2, -38);
        ctx.quadraticCurveTo(-20, -40 + Math.sin(player.scarfWave) * 7, -36, -32 + Math.cos(player.scarfWave) * 6);
        ctx.stroke();
        // Legs
        ctx.strokeStyle = '#1E2532';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(0, -20);
        ctx.lineTo(legSwing, -2);
        ctx.moveTo(0, -20);
        ctx.lineTo(-legSwing, -2);
        ctx.stroke();
        // Backpack
        ctx.fillStyle = '#3B281E';
        ctx.fillRect(-16, -42, 10, 20);
        // Jacket torso
        ctx.fillStyle = skin.jacket;
        ctx.beginPath();
        ctx.roundRect(-8, -44, 18, 26, 5);
        ctx.fill();
        // Head & Nepali cap
        ctx.fillStyle = '#F2C59F';
        ctx.beginPath();
        ctx.arc(2, -52, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = skin.hat;
        ctx.beginPath();
        ctx.arc(2, -55, 9.5, Math.PI, 0);
        ctx.fill();
      }
      ctx.restore();

      // Particles (dust, coins, rain, snow)
      particles.forEach((pt) => {
        ctx.fillStyle = pt.col;
        if (pt.rain) {
          ctx.strokeStyle = pt.col;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.x - 6, pt.y + 16);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Fog Overlay
      if (weather === 'FOG') {
        ctx.fillStyle = 'rgba(210, 224, 240, 0.24)';
        ctx.fillRect(0, 0, W, H);
      }

      // On-canvas HUD Strip (Distance, Coins, Weather Warning)
      ctx.fillStyle = 'rgba(11, 12, 14, 0.65)';
      ctx.beginPath();
      ctx.roundRect(16, 16, 250, 34, 8);
      ctx.fill();
      ctx.fillStyle = '#F7F8FA';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`${Math.floor(distance)}m  |  COINS: ${runCoins}  |  ${weather}`, 28, 38);

      if (avalancheWarn > 0) {
        ctx.fillStyle = 'rgba(239, 71, 86, 0.9)';
        ctx.beginPath();
        ctx.roundRect(W / 2 - 145, 22, 290, 36, 8);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('AVALANCHE WARNING — WATCH BOULDERS!', W / 2, 45);
        ctx.textAlign = 'left';
      }

      ctx.restore();
    }

    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
      lastTs = ts;
      if (!paused) {
        update(dt);
        render();
      }
      if (running) rafId = requestAnimationFrame(loop);
    }

    resetState();
    render();

    return {
      start() {
        resetState();
        running = true;
        paused = false;
        lastTs = performance.now();
        rafId = requestAnimationFrame(loop);
      },
      pause() {
        paused = true;
      },
      resume() {
        if (!running) return;
        paused = false;
        lastTs = performance.now();
      },
      restart() {
        cancelAnimationFrame(rafId);
        this.start();
      },
      destroy() {
        running = false;
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointerup', onPointerUp);
      }
    };
  });
})();
