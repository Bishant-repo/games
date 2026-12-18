/**
 * GAME 09: DASHAIN KITE BATTLE (Changa Chet)
 * Physics-based rooftop kite flying arcade over autumn Kathmandu skies.
 * Features live wind speed & angle, lattu string tension (Pull / Slack),
 * birds & rooftop antennae hazards, rival AI kites with stylized tension duels,
 * and unlockable Nepali kite designs.
 */
(function () {
  'use strict';

  const KITE_DESIGNS = [
    { id: 'crimson', name: 'Dashain Crimson', cost: 0, c1: '#D92E38', c2: '#E5B55C' },
    { id: 'saffron', name: 'Saffron Sunset', cost: 2, c1: '#FF5C1A', c2: '#FFF3C4' },
    { id: 'peacock', name: 'Patan Peacock', cost: 5, c1: '#24B8A8', c2: '#1D4E89' },
    { id: 'gold', name: 'Royal Gold', cost: 9, c1: '#E5B55C', c2: '#1E1A18' },
    { id: 'everest', name: 'Himalayan Ice', cost: 14, c1: '#3EA8FF', c2: '#F2F6FA' }
  ];

  window.NepaliGameLoader.registerGame('dashain-kite', function (api) {
    const W = 960;
    const H = 540;
    const ANCHOR = { x: W * 0.5, y: H - 18 };

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(canvas);

    let meta = window.NepaliStorage.get('dashain_kite_meta', { totalCuts: 0, design: 'crimson' });
    function saveMeta() { window.NepaliStorage.set('dashain_kite_meta', meta); }

    function renderDesignPicker() {
      if (!api.menuOptionsEl) return;
      api.menuOptionsEl.innerHTML = `
        <div style="text-align:left;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;margin-bottom:10px;">
          <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--accent-gold);margin-bottom:8px;">CAREER CUTS: ${meta.totalCuts} · SELECT KITE DESIGN</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;" id="dk-designs"></div>
        </div>
      `;
      const box = api.menuOptionsEl.querySelector('#dk-designs');
      KITE_DESIGNS.forEach((d) => {
        const unlocked = meta.totalCuts >= d.cost;
        const active = meta.design === d.id;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-sm ' + (active ? 'btn-primary' : 'btn-secondary');
        b.disabled = !unlocked;
        b.style.opacity = unlocked ? '1' : '0.45';
        b.textContent = unlocked ? d.name : `${d.name} (${d.cost} cuts)`;
        b.onclick = () => {
          if (!unlocked) return;
          meta.design = d.id;
          saveMeta();
          renderDesignPicker();
        };
        box.appendChild(b);
      });
    }
    renderDesignPicker();

    let rafId = 0, lastTs = 0, running = false, paused = false;
    let keys = { left: false, right: false, up: false, down: false, pull: false, slack: false };
    let pointerTarget = null;

    let player = {};
    let rivals = [];
    let birds = [];
    let particles = [];
    let wind = { angle: -0.25, speed: 65, timer: 6 };
    let score = 0;
    let cuts = 0;
    let tension = 45;
    let lineIntegrity = 100;
    let bannerMsg = '';
    let bannerTimer = 0;

    function resetState() {
      player = { x: W * 0.5, y: 230, vx: 0, vy: 0, angle: 0, tail: [] };
      rivals = [];
      birds = [];
      particles = [];
      wind = { angle: -0.2, speed: 68, timer: 5 };
      score = 0;
      cuts = 0;
      tension = 45;
      lineIntegrity = 100;
      bannerMsg = '';
      bannerTimer = 0;
      spawnRival();
      spawnRival();
      api.setScore(0);
      api.setHudExtra('Changa Chet', '0 Cuts · Tension 45%');
    }

    function spawnRival() {
      const side = Math.random() < 0.5 ? 0 : 1;
      const palette = [
        ['#3EA8FF', '#FFF'],
        ['#24C17E', '#FFD36E'],
        ['#E83E59', '#25171F'],
        ['#F5B942', '#D92E38']
      ][Math.floor(Math.random() * 4)];
      rivals.push({
        x: side ? W - 80 : 80,
        y: 120 + Math.random() * 200,
        vx: (side ? -1 : 1) * (80 + Math.random() * 55),
        vy: (Math.random() - 0.5) * 60,
        anchorX: side ? W - 40 : 40,
        c1: palette[0],
        c2: palette[1],
        tension: 42 + Math.min(38, cuts * 4) + Math.random() * 14,
        cut: false,
        aiTimer: 1 + Math.random() * 2
      });
    }

    const onKeyDown = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = true;
      if (e.code === 'Space') keys.pull = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.slack = true;
    };
    const onKeyUp = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
      if (e.code === 'Space') keys.pull = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') keys.slack = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onPointerDown = (e) => {
      if (!running || paused) return;
      const r = canvas.getBoundingClientRect();
      pointerTarget = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    const onPointerMove = (e) => {
      if (!pointerTarget || !running || paused) return;
      const r = canvas.getBoundingClientRect();
      pointerTarget = { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
    };
    const onPointerUp = () => { pointerTarget = null; };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    api.setTouchControls([
      { label: 'LEFT', side: 'left', onDown: () => { keys.left = true; }, onUp: () => { keys.left = false; } },
      { label: 'RIGHT', side: 'left', onDown: () => { keys.right = true; }, onUp: () => { keys.right = false; } },
      { label: 'SLACK', side: 'right', onDown: () => { keys.slack = true; }, onUp: () => { keys.slack = false; } },
      { label: 'PULL (TENSION)', side: 'right', accent: true, onDown: () => { keys.pull = true; }, onUp: () => { keys.pull = false; } }
    ]);

    function segmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy) {
      const ccw = (p1x, p1y, p2x, p2y, p3x, p3y) => (p3y - p1y) * (p2x - p1x) > (p2y - p1y) * (p3x - p1x);
      return ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) &&
             ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy);
    }

    function update(dt) {
      // Dynamic autumn wind
      wind.timer -= dt;
      if (wind.timer <= 0) {
        wind.angle = (Math.random() - 0.5) * 1.1;
        wind.speed = 45 + Math.random() * 85;
        wind.timer = 4.5 + Math.random() * 3.5;
      }

      // Tension mechanics (hold Space/PULL to tighten for cutting, release/SLACK to prevent snap)
      if (keys.pull) tension = Math.min(100, tension + dt * 52);
      else if (keys.slack) tension = Math.max(15, tension - dt * 55);
      else tension += (45 - tension) * dt * 1.4;

      if (tension > 94) {
        lineIntegrity -= dt * 26;
      }

      // Steering forces + Wind drift
      let fx = Math.cos(wind.angle) * wind.speed * 0.7;
      let fy = Math.sin(wind.angle) * wind.speed * 0.45 - (keys.pull ? 95 : 22);
      const steer = 460;
      if (keys.left) fx -= steer;
      if (keys.right) fx += steer;
      if (keys.up) fy -= steer;
      if (keys.down) fy += steer;

      if (pointerTarget) {
        fx += Math.max(-steer, Math.min(steer, (pointerTarget.x - player.x) * 3.2));
        fy += Math.max(-steer, Math.min(steer, (pointerTarget.y - player.y) * 3.2));
      }

      player.vx = (player.vx + fx * dt) * (1 - dt * 2.4);
      player.vy = (player.vy + fy * dt) * (1 - dt * 2.4);
      player.x = Math.max(54, Math.min(W - 54, player.x + player.vx * dt));
      player.y = Math.max(46, Math.min(H - 125, player.y + player.vy * dt));
      player.angle = Math.atan2(player.vy, player.vx) * 0.25;

      player.tail.unshift({ x: player.x, y: player.y + 22 });
      if (player.tail.length > 14) player.tail.pop();

      // Occasional gliding festival birds
      if (Math.random() < dt * 0.35 && birds.length < 3) {
        const fromL = Math.random() < 0.5;
        birds.push({ x: fromL ? -30 : W + 30, y: 70 + Math.random() * 260, vx: (fromL ? 1 : -1) * (130 + Math.random() * 70), flap: 0 });
      }
      for (let i = birds.length - 1; i >= 0; i--) {
        const b = birds[i];
        b.x += b.vx * dt;
        b.flap += dt * 12;
        if (Math.hypot(player.x - b.x, player.y - b.y) < 30) {
          lineIntegrity -= 18;
          window.NepaliAudio.sfx.hit();
          birds.splice(i, 1);
          continue;
        }
        if (b.x < -60 || b.x > W + 60) birds.splice(i, 1);
      }

      // Rival AI kites & stylized string tension clashes
      for (let i = rivals.length - 1; i >= 0; i--) {
        const r = rivals[i];
        if (r.cut) {
          r.x += (Math.cos(wind.angle) * 140 + 35) * dt;
          r.y -= 55 * dt;
          if (r.x < -80 || r.x > W + 80 || r.y < -80) {
            rivals.splice(i, 1);
            spawnRival();
          }
          continue;
        }
        r.aiTimer -= dt;
        if (r.aiTimer <= 0) {
          const targetX = player.x + (Math.random() - 0.5) * 260;
          const targetY = Math.max(70, Math.min(320, player.y + (Math.random() - 0.5) * 140));
          r.vx = (targetX - r.x) * 0.8;
          r.vy = (targetY - r.y) * 0.8;
          r.aiTimer = 1.1 + Math.random() * 1.4;
        }
        r.x = Math.max(60, Math.min(W - 60, r.x + r.vx * dt));
        r.y = Math.max(55, Math.min(H - 140, r.y + r.vy * dt));

        // Check string intersection or direct kite sweep
        const crossed = segmentsIntersect(ANCHOR.x, ANCHOR.y, player.x, player.y, r.anchorX, H - 10, r.x, r.y);
        const close = Math.hypot(player.x - r.x, player.y - r.y) < 42;
        if (crossed && close) {
          if (tension >= r.tension) {
            r.cut = true;
            cuts++;
            score += 250 + cuts * 50;
            lineIntegrity = Math.min(100, lineIntegrity + 12);
            bannerMsg = 'CHANGA CHET! +' + (250 + cuts * 50);
            bannerTimer = 1.6;
            window.NepaliAudio.sfx.windCut();
            for (let k = 0; k < 14; k++) {
              particles.push({
                x: (player.x + r.x) / 2,
                y: (player.y + r.y) / 2,
                vx: (Math.random() - 0.5) * 240,
                vy: (Math.random() - 0.5) * 240,
                life: 0.5,
                col: '#FFD36E'
              });
            }
          } else {
            lineIntegrity -= dt * 52;
            if (Math.random() < 0.25) window.NepaliAudio.sfx.woodClack(0.6);
          }
        }
      }

      if (rivals.length < Math.min(4, 2 + Math.floor(cuts / 2))) spawnRival();

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }

      if (bannerTimer > 0) bannerTimer -= dt;
      score += Math.round(dt * 12);
      api.setScore(score);
      api.setHudExtra('Changa Chet', `${cuts} Cuts · Tension ${Math.round(tension)}% · Line ${Math.max(0, Math.round(lineIntegrity))}%`);

      if (lineIntegrity <= 0) {
        running = false;
        meta.totalCuts += cuts;
        saveMeta();
        renderDesignPicker();
        api.finishGame({
          score,
          won: cuts >= 3,
          title: cuts >= 3 ? 'Rooftop Kite Champion!' : 'String Snapped!',
          subtitle: cuts >= 3 ? 'The Kathmandu sunset skies belong to you!' : 'Watch string over-tension and out-pull rivals on contact.',
          summary: `Rival Kites Cut: <strong>${cuts}</strong> · Career Cuts: <strong>${meta.totalCuts}</strong>`,
          metrics: { cuts }
        });
      }
    }

    function drawKite(x, y, ang, c1, c2, scale = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.scale(scale, scale);
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(22, 0);
      ctx.lineTo(0, 26);
      ctx.lineTo(-22, 0);
      ctx.closePath();
      ctx.fillStyle = c1;
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(22, 0);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = c2;
      ctx.fill();
      ctx.strokeStyle = '#FFF5E0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(0, 26);
      ctx.moveTo(-22, 0);
      ctx.quadraticCurveTo(0, -8, 22, 0);
      ctx.stroke();
      ctx.restore();
    }

    function render() {
      // Autumn Dashain Golden Sunset Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1B1A33');
      sky.addColorStop(0.45, '#733443');
      sky.addColorStop(0.82, '#E0773B');
      sky.addColorStop(1, '#F5B95B');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Sun & Mountain Horizon
      ctx.fillStyle = 'rgba(255, 240, 195, 0.88)';
      ctx.beginPath();
      ctx.arc(W * 0.78, 240, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#2B1B2A';
      ctx.beginPath();
      ctx.moveTo(0, H - 105);
      ctx.lineTo(140, H - 180);
      ctx.lineTo(310, H - 125);
      ctx.lineTo(480, H - 200);
      ctx.lineTo(680, H - 130);
      ctx.lineTo(840, H - 170);
      ctx.lineTo(W, H - 115);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Kathmandu Rooftops Silhouette
      ctx.fillStyle = '#140F16';
      for (let x = 0; x < W; x += 96) {
        const rh = 62 + ((x * 13) % 44);
        ctx.fillRect(x, H - rh, 88, rh);
        ctx.fillStyle = '#381D1A';
        ctx.fillRect(x - 4, H - rh, 96, 8);
        ctx.fillStyle = '#140F16';
      }

      // Rival Strings & Kites
      rivals.forEach((r) => {
        if (!r.cut) {
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(r.anchorX, H - 10);
          ctx.quadraticCurveTo((r.anchorX + r.x) / 2, (H + r.y) / 2 + 25, r.x, r.y);
          ctx.stroke();
        }
        drawKite(r.x, r.y, r.cut ? performance.now() / 180 : r.vx * 0.002, r.c1, r.c2, 0.92);
      });

      // Player String (tighter line = straighter & orange-hot!)
      const slackSag = Math.max(0, (100 - tension) * 0.8);
      ctx.strokeStyle = tension > 88 ? '#FF5C1A' : '#FFF7E6';
      ctx.lineWidth = tension > 70 ? 2.4 : 1.7;
      ctx.beginPath();
      ctx.moveTo(ANCHOR.x, ANCHOR.y);
      ctx.quadraticCurveTo((ANCHOR.x + player.x) / 2, (ANCHOR.y + player.y) / 2 + slackSag, player.x, player.y);
      ctx.stroke();

      // Player Kite Tail & Body
      const d = KITE_DESIGNS.find((k) => k.id === meta.design) || KITE_DESIGNS[0];
      ctx.strokeStyle = d.c2;
      ctx.lineWidth = 3;
      ctx.beginPath();
      player.tail.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x + Math.sin(idx + performance.now() / 140) * 4, pt.y + idx * 3);
      });
      ctx.stroke();
      drawKite(player.x, player.y, player.angle, d.c1, d.c2, 1.1);

      // Birds
      ctx.strokeStyle = '#19131C';
      ctx.lineWidth = 2.6;
      birds.forEach((b) => {
        const wY = Math.sin(b.flap) * 7;
        ctx.beginPath();
        ctx.moveTo(b.x - 14, b.y + wY);
        ctx.quadraticCurveTo(b.x - 5, b.y - 6, b.x, b.y);
        ctx.quadraticCurveTo(b.x + 5, b.y - 6, b.x + 14, b.y + wY);
        ctx.stroke();
      });

      // Spark Particles
      particles.forEach((p) => {
        ctx.fillStyle = p.col;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // Wind Compass & Tension Gauge Overlay
      ctx.fillStyle = 'rgba(11, 12, 14, 0.72)';
      ctx.beginPath();
      ctx.roundRect(16, 16, 210, 68, 8);
      ctx.fill();
      ctx.fillStyle = '#E5B55C';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`TENSION: ${Math.round(tension)}%   LINE: ${Math.max(0, Math.round(lineIntegrity))}%`, 26, 36);
      ctx.fillStyle = '#0A0B0E';
      ctx.fillRect(26, 44, 186, 10);
      ctx.fillStyle = tension > 88 ? '#EF4756' : tension > 60 ? '#FF5C1A' : '#24C17E';
      ctx.fillRect(26, 44, (186 * tension) / 100, 10);
      ctx.fillStyle = '#A7AFBE';
      ctx.fillText(`WIND: ${Math.round(wind.speed)} km/h`, 26, 72);

      if (bannerTimer > 0) {
        ctx.fillStyle = 'rgba(255, 92, 26, 0.92)';
        ctx.beginPath();
        ctx.roundRect(W / 2 - 130, 24, 260, 38, 8);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(bannerMsg, W / 2, 49);
        ctx.textAlign = 'left';
      }
    }

    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
      lastTs = ts;
      if (!paused) { update(dt); render(); }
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
      pause() { paused = true; },
      resume() { paused = false; lastTs = performance.now(); },
      restart() { cancelAnimationFrame(rafId); this.start(); },
      destroy() {
        running = false;
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      }
    };
  });
})();
