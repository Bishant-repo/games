/**
 * GAME 13: CARROM NEPAL
 * Realistic 2D elastic-collision physics Carrom board.
 * Features accurate corner pockets, baselines, Red Queen + 9 White + 9 Black coins,
 * striker positioning slider + drag-to-aim power release (mouse & touch),
 * Beginner / Intermediate / Advanced AI, and 2-Player Local mode.
 */
(function () {
  'use strict';

  window.NepaliGameLoader.registerGame('carrom-nepal', function (api) {
    let config = { mode: 'ai', difficulty: 'medium' };

    function renderMenuOptions() {
      if (!api.menuOptionsEl) return;
      api.menuOptionsEl.innerHTML = `
        <div style="text-align:left;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;margin-bottom:10px;display:grid;gap:8px;">
          <div style="display:flex;gap:6px;align-items:center;">
            <span style="font-size:0.75rem;color:var(--text-muted);min-width:68px;">MODE:</span>
            <button type="button" class="btn btn-sm ${config.mode === 'ai' ? 'btn-primary' : 'btn-secondary'}" data-m="ai">vs AI</button>
            <button type="button" class="btn btn-sm ${config.mode === '2p' ? 'btn-primary' : 'btn-secondary'}" data-m="2p">2P Local</button>
          </div>
          ${config.mode === 'ai' ? `
          <div style="display:flex;gap:6px;align-items:center;">
            <span style="font-size:0.75rem;color:var(--text-muted);min-width:68px;">AI LEVEL:</span>
            <button type="button" class="btn btn-sm ${config.difficulty === 'easy' ? 'btn-primary' : 'btn-secondary'}" data-d="easy">Beginner</button>
            <button type="button" class="btn btn-sm ${config.difficulty === 'medium' ? 'btn-primary' : 'btn-secondary'}" data-d="medium">Intermediate</button>
            <button type="button" class="btn btn-sm ${config.difficulty === 'hard' ? 'btn-primary' : 'btn-secondary'}" data-d="hard">Advanced</button>
          </div>` : ''}
        </div>
      `;
      api.menuOptionsEl.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { config.mode = b.dataset.m; renderMenuOptions(); }; });
      api.menuOptionsEl.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { config.difficulty = b.dataset.d; renderMenuOptions(); }; });
    }
    renderMenuOptions();

    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:grid;grid-template-columns:1.25fr 0.75fr;gap:12px;padding:10px;background:#0D0E12;align-items:center;';
    const canvas = document.createElement('canvas');
    const SIZE = 520;
    const MARGIN = 40;
    canvas.width = SIZE;
    canvas.height = SIZE;
    canvas.style.cssText = 'width:100%;max-height:100%;aspect-ratio:1/1;cursor:crosshair;touch-action:none;';
    const side = document.createElement('div');
    side.style.cssText = 'display:flex;flex-direction:column;gap:10px;height:100%;justify-content:center;';
    wrap.appendChild(canvas);
    wrap.appendChild(side);
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(wrap);
    const ctx = canvas.getContext('2d');

    const POCKETS = [
      { x: MARGIN + 18, y: MARGIN + 18, r: 22 },
      { x: SIZE - MARGIN - 18, y: MARGIN + 18, r: 22 },
      { x: MARGIN + 18, y: SIZE - MARGIN - 18, r: 22 },
      { x: SIZE - MARGIN - 18, y: SIZE - MARGIN - 18, r: 22 }
    ];

    let pieces = [];
    let striker = null;
    let turn = 1; // 1 = Bottom Player (White), 2 = Top Player/AI (Black)
    let phase = 'aim'; // aim | moving | ai-wait
    let scores = { 1: 0, 2: 0 };
    let pocketedTotal = 0;
    let pocketedThisTurn = [];
    let strikerPocketed = false;
    let dragging = false;
    let dragPt = null;
    let strikerSlider = 0.5;
    let statusMsg = 'Slide striker, then pull back from the orange striker to aim and shoot!';
    let rafId = 0, running = false, paused = false, aiTimer = 0;

    function baselineY(player) {
      return player === 1 ? SIZE - MARGIN - 64 : MARGIN + 64;
    }

    function placeStriker() {
      const minX = MARGIN + 78;
      const maxX = SIZE - MARGIN - 78;
      striker = {
        x: minX + (maxX - minX) * strikerSlider,
        y: baselineY(turn),
        vx: 0, vy: 0, r: 16, mass: 2.3, type: 'striker'
      };
    }

    function setupBoard() {
      pieces = [];
      const cx = SIZE / 2, cy = SIZE / 2;
      // Red Queen
      pieces.push({ x: cx, y: cy, vx: 0, vy: 0, r: 12, mass: 1, type: 'queen' });
      // Inner 6 ring (alternating white/black)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        pieces.push({ x: cx + Math.cos(a) * 26, y: cy + Math.sin(a) * 26, vx: 0, vy: 0, r: 12, mass: 1, type: i % 2 === 0 ? 'white' : 'black' });
      }
      // Outer 12 ring (6 white, 6 black)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.12;
        pieces.push({ x: cx + Math.cos(a) * 52, y: cy + Math.sin(a) * 52, vx: 0, vy: 0, r: 12, mass: 1, type: i % 2 === 0 ? 'white' : 'black' });
      }
      turn = 1;
      phase = 'aim';
      scores = { 1: 0, 2: 0 };
      pocketedTotal = 0;
      strikerSlider = 0.5;
      placeStriker();
      statusMsg = 'Player 1 (White): Position striker & drag backward to strike!';
      api.setScore(0);
      renderSide();
    }

    function shootStriker(vx, vy) {
      striker.vx = vx;
      striker.vy = vy;
      pocketedThisTurn = [];
      strikerPocketed = false;
      phase = 'moving';
      window.NepaliAudio.sfx.woodClack(1.0);
    }

    function triggerAI() {
      if (!running || paused) return;
      phase = 'ai-wait';
      statusMsg = 'AI Opponent lining up shot...';
      renderSide();
      aiTimer = setTimeout(() => {
        if (!running || paused) return;
        const targets = pieces.filter((p) => p.type === 'black' || p.type === 'queen');
        const pool = targets.length ? targets : pieces;
        if (!pool.length) return;
        const target = pool[Math.floor(Math.random() * pool.length)];
        strikerSlider = Math.max(0.15, Math.min(0.85, (target.x - (MARGIN + 78)) / (SIZE - (MARGIN + 78) * 2)));
        placeStriker();
        const jitter = config.difficulty === 'easy' ? 0.24 : config.difficulty === 'medium' ? 0.1 : 0.03;
        const ang = Math.atan2(target.y - striker.y, target.x - striker.x) + (Math.random() - 0.5) * jitter;
        const power = 11.5 + Math.random() * 4.5;
        shootStriker(Math.cos(ang) * power, Math.sin(ang) * power);
      }, 620);
    }

    function resolveTurnEnd() {
      let ownType = turn === 1 ? 'white' : 'black';
      let scoredOwn = false;
      pocketedThisTurn.forEach((p) => {
        if (p.type === 'queen') { scores[turn] += 50; scoredOwn = true; }
        else if (p.type === ownType) { scores[turn] += 20; scoredOwn = true; }
        else { scores[turn === 1 ? 2 : 1] += 20; }
      });

      if (strikerPocketed) {
        scores[turn] = Math.max(0, scores[turn] - 10);
        scoredOwn = false;
        statusMsg = `Foul! Striker pocketed (-10 pts). Turn passes.`;
      } else if (scoredOwn) {
        statusMsg = `Nice shot! Player ${turn} keeps the turn!`;
      } else {
        statusMsg = `Turn passes to ${turn === 1 ? (config.mode === 'ai' ? 'AI (Black)' : 'Player 2 (Black)') : 'Player 1 (White)'}.`;
      }

      api.setScore(scores[1] * 10);

      const whitesLeft = pieces.filter((p) => p.type === 'white').length;
      const blacksLeft = pieces.filter((p) => p.type === 'black').length;
      if (whitesLeft === 0 || blacksLeft === 0 || pieces.length === 0) {
        running = false;
        const p1Won = scores[1] >= scores[2];
        api.finishGame({
          score: scores[1] * 10 + (p1Won ? 250 : 0),
          won: config.mode === '2p' ? true : p1Won,
          title: p1Won ? 'Carrom Board Cleared — Victory!' : 'AI Wins the Board!',
          subtitle: `Final Score — White: ${scores[1]} vs Black: ${scores[2]}`,
          summary: `Coins Pocketed: <strong>${pocketedTotal}</strong>`,
          metrics: { pocketed: pocketedTotal }
        });
        return;
      }

      if (!scoredOwn) turn = turn === 1 ? 2 : 1;
      strikerSlider = 0.5;
      placeStriker();
      phase = 'aim';
      renderSide();

      if (config.mode === 'ai' && turn === 2) {
        triggerAI();
      }
    }

    function stepPhysics() {
      const all = strikerPocketed ? pieces : [...pieces, striker];
      const friction = 0.982;
      const minX = MARGIN + 4, maxX = SIZE - MARGIN - 4;
      const minY = MARGIN + 4, maxY = SIZE - MARGIN - 4;

      // Integrate motion & wall collisions
      for (const b of all) {
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= friction;
        b.vy *= friction;
        if (Math.hypot(b.vx, b.vy) < 0.08) { b.vx = 0; b.vy = 0; }

        if (b.x - b.r < minX) { b.x = minX + b.r; b.vx = Math.abs(b.vx) * 0.82; window.NepaliAudio.sfx.woodClack(0.35); }
        if (b.x + b.r > maxX) { b.x = maxX - b.r; b.vx = -Math.abs(b.vx) * 0.82; window.NepaliAudio.sfx.woodClack(0.35); }
        if (b.y - b.r < minY) { b.y = minY + b.r; b.vy = Math.abs(b.vy) * 0.82; window.NepaliAudio.sfx.woodClack(0.35); }
        if (b.y + b.r > maxY) { b.y = maxY - b.r; b.vy = -Math.abs(b.vy) * 0.82; window.NepaliAudio.sfx.woodClack(0.35); }
      }

      // Elastic circle-circle collisions
      for (let i = 0; i < all.length; i++) {
        for (let j = i + 1; j < all.length; j++) {
          const a = all[i], b = all[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.r + b.r;
          if (dist > 0 && dist < minDist) {
            const nx = dx / dist, ny = dy / dist;
            const overlap = (minDist - dist) / 2;
            a.x -= nx * overlap; a.y -= ny * overlap;
            b.x += nx * overlap; b.y += ny * overlap;

            const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
            const velNorm = rvx * nx + rvy * ny;
            if (velNorm < 0) {
              const e = 0.88;
              const imp = (-(1 + e) * velNorm) / (1 / a.mass + 1 / b.mass);
              a.vx -= (imp / a.mass) * nx;
              a.vy -= (imp / a.mass) * ny;
              b.vx += (imp / b.mass) * nx;
              b.vy += (imp / b.mass) * ny;
              if (Math.abs(velNorm) > 1.2) window.NepaliAudio.sfx.woodClack(Math.min(1, Math.abs(velNorm) / 10));
            }
          }
        }
      }

      // Pocket detection
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        if (POCKETS.some((pk) => Math.hypot(p.x - pk.x, p.y - pk.y) < pk.r - 2)) {
          pocketedThisTurn.push(p);
          pocketedTotal++;
          pieces.splice(i, 1);
          window.NepaliAudio.sfx.pocket();
        }
      }
      if (!strikerPocketed && POCKETS.some((pk) => Math.hypot(striker.x - pk.x, striker.y - pk.y) < pk.r - 1)) {
        strikerPocketed = true;
        striker.vx = 0; striker.vy = 0;
        window.NepaliAudio.sfx.hit();
      }

      // Check if all stopped
      const moving = all.some((b) => Math.hypot(b.vx, b.vy) > 0.08);
      if (!moving) resolveTurnEnd();
    }

    function getCanvasPt(e) {
      const r = canvas.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * SIZE, y: ((e.clientY - r.top) / r.height) * SIZE };
    }

    const onDown = (e) => {
      if (!running || paused || phase !== 'aim') return;
      if (config.mode === 'ai' && turn === 2) return;
      const pt = getCanvasPt(e);
      if (Math.hypot(pt.x - striker.x, pt.y - striker.y) < 42) {
        dragging = true;
        dragPt = pt;
      }
    };
    const onMove = (e) => {
      if (!dragging) return;
      dragPt = getCanvasPt(e);
    };
    const onUp = () => {
      if (!dragging || !dragPt) return;
      dragging = false;
      const dx = striker.x - dragPt.x;
      const dy = striker.y - dragPt.y;
      const mag = Math.min(140, Math.hypot(dx, dy));
      if (mag > 12) {
        const ang = Math.atan2(dy, dx);
        const speed = (mag / 140) * 16.5;
        shootStriker(Math.cos(ang) * speed, Math.sin(ang) * speed);
      }
      dragPt = null;
    };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    function renderBoard() {
      // Wooden Frame
      ctx.fillStyle = '#381C0E';
      ctx.fillRect(0, 0, SIZE, SIZE);
      // Playing Surface
      ctx.fillStyle = '#E8CB9B';
      ctx.fillRect(MARGIN, MARGIN, SIZE - MARGIN * 2, SIZE - MARGIN * 2);
      ctx.strokeStyle = '#6E3F20';
      ctx.lineWidth = 3;
      ctx.strokeRect(MARGIN, MARGIN, SIZE - MARGIN * 2, SIZE - MARGIN * 2);

      // Center Rose & Baselines
      ctx.strokeStyle = '#4A2C1A';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(SIZE / 2, SIZE / 2, 62, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#C93135';
      ctx.beginPath(); ctx.arc(SIZE / 2, SIZE / 2, 16, 0, Math.PI * 2); ctx.stroke();

      [MARGIN + 64, SIZE - MARGIN - 64].forEach((by) => {
        ctx.strokeStyle = '#4A2C1A';
        ctx.strokeRect(MARGIN + 78, by - 9, SIZE - (MARGIN + 78) * 2, 18);
        ctx.fillStyle = '#C93135';
        ctx.beginPath(); ctx.arc(MARGIN + 78, by, 9, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(SIZE - MARGIN - 78, by, 9, 0, Math.PI * 2); ctx.fill();
      });

      // Corner Pockets
      POCKETS.forEach((pk) => {
        ctx.fillStyle = '#140C08';
        ctx.beginPath(); ctx.arc(pk.x, pk.y, pk.r, 0, Math.PI * 2); ctx.fill();
      });

      // Coins
      pieces.forEach((p) => {
        ctx.fillStyle = p.type === 'queen' ? '#D92B4B' : p.type === 'white' ? '#FAF4E8' : '#22242B';
        ctx.strokeStyle = p.type === 'white' ? '#A38B67' : '#0B0C0E';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = p.type === 'queen' ? '#FFD36E' : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2); ctx.stroke();
      });

      // Striker & Aiming Guide
      if (striker && !strikerPocketed) {
        if (dragging && dragPt) {
          const dx = striker.x - dragPt.x;
          const dy = striker.y - dragPt.y;
          ctx.strokeStyle = '#FF5C1A';
          ctx.lineWidth = 3;
          ctx.setLineDash([7, 6]);
          ctx.beginPath();
          ctx.moveTo(striker.x, striker.y);
          ctx.lineTo(striker.x + dx * 2.2, striker.y + dy * 2.2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = '#FF7B29';
        ctx.strokeStyle = '#FFF4D8';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(striker.x, striker.y, striker.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }

    function renderSide() {
      api.setHudExtra('Carrom', `W: ${scores[1]} · B: ${scores[2]} · Turn P${turn}`);
      side.innerHTML = `
        <div class="sim-panel">
          <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-gold);">TURN: ${turn === 1 ? 'PLAYER 1 (WHITE)' : config.mode === 'ai' ? 'AI (BLACK)' : 'PLAYER 2 (BLACK)'}</div>
          <p style="font-size:0.82rem;color:var(--text-secondary);margin:6px 0 12px;">${statusMsg}</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-family:var(--font-mono);font-size:0.8rem;margin-bottom:12px;">
            <div style="background:#0B0C10;padding:8px;border-radius:6px;">White (P1)<br><strong style="font-size:1.1rem;color:#FFF;">${scores[1]}</strong></div>
            <div style="background:#0B0C10;padding:8px;border-radius:6px;">Black (${config.mode === 'ai' ? 'AI' : 'P2'})<br><strong style="font-size:1.1rem;color:#FF5C1A;">${scores[2]}</strong></div>
          </div>
          <label style="display:block;font-size:0.74rem;color:var(--text-muted);margin-bottom:4px;">SLIDE STRIKER POSITION</label>
          <input type="range" id="cn-slider" min="0" max="100" value="${Math.round(strikerSlider * 100)}" style="width:100%;accent-color:#FF5C1A;">
        </div>
        <div class="sim-panel" style="font-size:0.78rem;color:var(--text-secondary);">
          <strong>How to Shoot:</strong><br>
          1. Use the slider above to place the orange striker.<br>
          2. Touch/click the striker and drag <em>backward</em> to aim &amp; set power, then release!
        </div>
      `;
      const sl = side.querySelector('#cn-slider');
      sl.oninput = () => {
        if (phase !== 'aim' || (config.mode === 'ai' && turn === 2)) return;
        strikerSlider = Number(sl.value) / 100;
        placeStriker();
      };
    }

    function loop() {
      if (!running) return;
      if (!paused) {
        if (phase === 'moving') stepPhysics();
        renderBoard();
      }
      if (running) rafId = requestAnimationFrame(loop);
    }

    setupBoard();
    renderBoard();

    return {
      start() { clearTimeout(aiTimer); setupBoard(); running = true; paused = false; rafId = requestAnimationFrame(loop); },
      pause() { paused = true; clearTimeout(aiTimer); },
      resume() { paused = false; if (config.mode === 'ai' && turn === 2 && phase === 'ai-wait') triggerAI(); },
      restart() { cancelAnimationFrame(rafId); this.start(); },
      destroy() {
        running = false;
        clearTimeout(aiTimer);
        cancelAnimationFrame(rafId);
        canvas.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      }
    };
  });
})();
