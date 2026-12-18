/**
 * GAME 10: TIHAR LIGHTS
 * Festive creative Rangoli symmetry & Diyo illumination puzzle across 6 handcrafted levels.
 * Match marigold, crimson, gold, and turquoise petals to the glowing pattern blueprint,
 * then ignite all clay oil lamps around the courtyard to illuminate the Tihar night!
 */
(function () {
  'use strict';

  const PALETTE = [
    { id: 0, name: 'Marigold', col: '#FF7A1C' },
    { id: 1, name: 'Crimson', col: '#E63956' },
    { id: 2, name: 'Temple Gold', col: '#F2C14E' },
    { id: 3, name: 'Turquoise', col: '#24B8A8' }
  ];

  // 6 progressive radial symmetry rangoli puzzles (rings x petals)
  const LEVELS = [
    { name: 'Kag Tihar Dawn', petals: 8, targetOuter: [0, 2, 0, 2, 0, 2, 0, 2], targetInner: [1, 1, 1, 1, 1, 1, 1, 1], lamps: 4 },
    { name: 'Kukur Tihar Courtyard', petals: 8, targetOuter: [1, 0, 2, 0, 1, 0, 2, 0], targetInner: [2, 3, 2, 3, 2, 3, 2, 3], lamps: 6 },
    { name: 'Gai Tihar Garlands', petals: 8, targetOuter: [0, 1, 2, 3, 0, 1, 2, 3], targetInner: [2, 0, 1, 2, 2, 0, 1, 2], lamps: 6 },
    { name: 'Laxmi Puja Mandala', petals: 12, targetOuter: [0, 2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 1], targetInner: [3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2], lamps: 8 },
    { name: 'Mha Puja Radiance', petals: 12, targetOuter: [1, 3, 0, 2, 1, 3, 0, 2, 1, 3, 0, 2], targetInner: [0, 0, 2, 0, 0, 2, 0, 0, 2, 0, 0, 2], lamps: 8 },
    { name: 'Bhai Tika Grand Festival', petals: 12, targetOuter: [2, 1, 3, 0, 2, 1, 3, 0, 2, 1, 3, 0], targetInner: [1, 2, 0, 3, 1, 2, 0, 3, 1, 2, 0, 3], lamps: 10 }
  ];

  window.NepaliGameLoader.registerGame('tihar-lights', function (api) {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:grid;grid-template-columns:1fr 245px;background:#110B10;';
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 520;
    canvas.style.cssText = 'width:100%;height:100%;object-fit:contain;cursor:pointer;';
    const side = document.createElement('div');
    side.style.cssText = 'padding:12px;border-left:1px solid var(--border-subtle);display:flex;flex-direction:column;gap:10px;background:#161016;overflow-y:auto;';
    wrap.appendChild(canvas);
    wrap.appendChild(side);
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(wrap);
    const ctx = canvas.getContext('2d');

    let lvlIdx = 0;
    let selectedColor = 0;
    let symmetryBrush = false;
    let outerCols = [];
    let innerCols = [];
    let lampsLit = [];
    let score = 0;
    let moves = 0;
    let running = false;
    let paused = false;
    let rafId = 0;

    function loadLevel(idx) {
      lvlIdx = idx;
      const lv = LEVELS[idx];
      outerCols = Array(lv.petals).fill(-1);
      innerCols = Array(lv.petals).fill(-1);
      // Pre-seed 2 guide petals so player sees the radial rhythm immediately
      outerCols[0] = lv.targetOuter[0];
      outerCols[1] = lv.targetOuter[1];
      innerCols[0] = lv.targetInner[0];
      lampsLit = Array(lv.lamps).fill(false);
      moves = 0;
      api.setHudExtra('Festival', `Lv.${idx + 1}/6 · ${lv.name}`);
      renderSide();
    }

    function checkComplete() {
      const lv = LEVELS[lvlIdx];
      const outerOk = outerCols.every((c, i) => c === lv.targetOuter[i]);
      const innerOk = innerCols.every((c, i) => c === lv.targetInner[i]);
      const lampsOk = lampsLit.every(Boolean);
      if (outerOk && innerOk && lampsOk) {
        const bonus = Math.max(120, 380 - moves * 4);
        score += bonus;
        api.setScore(score);
        window.NepaliAudio.sfx.success();
        if (lvlIdx + 1 < LEVELS.length) {
          loadLevel(lvlIdx + 1);
        } else {
          running = false;
          api.finishGame({
            score,
            won: true,
            title: 'Courtyard Illuminated for Tihar!',
            subtitle: 'Every marigold rangoli and brass oil lamp shines brightly.',
            summary: `Levels Completed: <strong>6/6</strong>`,
            metrics: { levelsCleared: 6 }
          });
        }
      }
    }

    function onCanvasClick(e) {
      if (!running || paused) return;
      const r = canvas.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * canvas.width;
      const my = ((e.clientY - r.top) / r.height) * canvas.height;
      const cx = canvas.width / 2;
      const cy = canvas.height / 2 + 12;
      const lv = LEVELS[lvlIdx];

      // Check clicking outer Diyo lamps
      for (let i = 0; i < lv.lamps; i++) {
        const a = (i / lv.lamps) * Math.PI * 2 - Math.PI / 2;
        const lx = cx + Math.cos(a) * 206;
        const ly = cy + Math.sin(a) * 195;
        if (Math.hypot(mx - lx, my - ly) < 26) {
          if (!lampsLit[i]) {
            lampsLit[i] = true;
            score += 25;
            api.setScore(score);
            window.NepaliAudio.sfx.lampLight();
            checkComplete();
          }
          return;
        }
      }

      // Check Rangoli rings
      const dist = Math.hypot(mx - cx, my - cy);
      let ang = Math.atan2(my - cy, mx - cx) + Math.PI / 2;
      if (ang < 0) ang += Math.PI * 2;
      const step = (Math.PI * 2) / lv.petals;
      const idx = Math.floor(((ang + step / 2) % (Math.PI * 2)) / step);

      if (dist >= 102 && dist <= 165) {
        moves++;
        outerCols[idx] = selectedColor;
        if (symmetryBrush) outerCols[(idx + lv.petals / 2) % lv.petals] = selectedColor;
        if (outerCols[idx] === lv.targetOuter[idx]) { score += 15; window.NepaliAudio.sfx.coin(); }
        else window.NepaliAudio.sfx.click();
        api.setScore(score);
        checkComplete();
      } else if (dist >= 42 && dist < 102) {
        moves++;
        innerCols[idx] = selectedColor;
        if (symmetryBrush) innerCols[(idx + lv.petals / 2) % lv.petals] = selectedColor;
        if (innerCols[idx] === lv.targetInner[idx]) { score += 15; window.NepaliAudio.sfx.coin(); }
        else window.NepaliAudio.sfx.click();
        api.setScore(score);
        checkComplete();
      }
    }
    canvas.addEventListener('pointerdown', onCanvasClick);

    function renderCanvas() {
      const w = canvas.width, h = canvas.height;
      const cx = w / 2, cy = h / 2 + 12;
      const lv = LEVELS[lvlIdx];
      const t = performance.now() / 1000;

      const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 380);
      bg.addColorStop(0, '#361A16');
      bg.addColorStop(0.65, '#190F17');
      bg.addColorStop(1, '#0B090E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Marigold Festoon top border
      for (let x = 22; x < w; x += 36) {
        const y = 20 + Math.sin(x * 0.03) * 10;
        ctx.fillStyle = x % 72 === 22 ? '#FF7A1C' : '#F2C14E';
        ctx.beginPath();
        ctx.arc(x, y, 10, 0, Math.PI * 2);
        ctx.fill();
      }

      // Courtyard Mandala Disc
      ctx.fillStyle = '#1B151D';
      ctx.strokeStyle = '#573B2D';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 174, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Draw Outer & Inner Rangoli Petals with subtle blueprint target dot
      const step = (Math.PI * 2) / lv.petals;
      for (let i = 0; i < lv.petals; i++) {
        const a = i * step - Math.PI / 2;
        // Outer petal
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a);
        const oc = outerCols[i];
        ctx.fillStyle = oc >= 0 ? PALETTE[oc].col : '#29202B';
        ctx.strokeStyle = oc === lv.targetOuter[i] ? '#FFE3A3' : 'rgba(255,255,255,0.22)';
        ctx.lineWidth = oc === lv.targetOuter[i] ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.ellipse(0, -132, 16, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Blueprint target indicator dot
        if (oc !== lv.targetOuter[i]) {
          ctx.fillStyle = PALETTE[lv.targetOuter[i]].col;
          ctx.beginPath();
          ctx.arc(0, -132, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        // Inner petal
        const ic = innerCols[i];
        ctx.fillStyle = ic >= 0 ? PALETTE[ic].col : '#241B26';
        ctx.strokeStyle = ic === lv.targetInner[i] ? '#FFE3A3' : 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.ellipse(0, -72, 12, 24, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (ic !== lv.targetInner[i]) {
          ctx.fillStyle = PALETTE[lv.targetInner[i]].col;
          ctx.beginPath();
          ctx.arc(0, -72, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Center Sacred Emblem
      ctx.fillStyle = '#FF5C1A';
      ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F2C14E';
      ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();

      // Perimeter Clay Diyos (click to ignite!)
      for (let i = 0; i < lv.lamps; i++) {
        const a = (i / lv.lamps) * Math.PI * 2 - Math.PI / 2;
        const lx = cx + Math.cos(a) * 206;
        const ly = cy + Math.sin(a) * 195;
        const lit = lampsLit[i];
        if (lit) {
          const glow = ctx.createRadialGradient(lx, ly - 8, 2, lx, ly - 8, 34);
          glow.addColorStop(0, 'rgba(255, 200, 70, 0.85)');
          glow.addColorStop(1, 'rgba(255, 92, 26, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath(); ctx.arc(lx, ly - 8, 34, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = lit ? '#C76728' : '#4E3A32';
        ctx.beginPath(); ctx.ellipse(lx, ly + 4, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
        if (lit) {
          const flick = Math.sin(t * 14 + i) * 2;
          ctx.fillStyle = '#FFB930';
          ctx.beginPath();
          ctx.moveTo(lx, ly - 18 + flick);
          ctx.quadraticCurveTo(lx + 8, ly - 4, lx, ly + 2);
          ctx.quadraticCurveTo(lx - 8, ly - 4, lx, ly - 18 + flick);
          ctx.fill();
        } else {
          ctx.strokeStyle = '#E5B55C';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([3, 3]);
          ctx.beginPath(); ctx.arc(lx, ly, 19, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    }

    function renderSide() {
      const lv = LEVELS[lvlIdx];
      side.innerHTML = `
        <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-gold);">TIHAR LEVEL ${lvlIdx + 1}/6</div>
        <h3 style="margin:0;font-family:var(--font-display);font-size:1.05rem;">${lv.name}</h3>
        <p style="margin:0;font-size:0.78rem;color:var(--text-secondary);">
          1. Pick a flower color below &amp; match every petal's center guide dot.<br>
          2. Tap all ${lv.lamps} outer clay diyos to ignite them!
        </p>
        <div style="display:grid;gap:7px;">
          ${PALETTE.map((p) => `
            <button type="button" class="btn btn-sm ${selectedColor === p.id ? 'btn-primary' : 'btn-secondary'}" data-col="${p.id}" style="justify-content:flex-start;">
              <span style="width:14px;height:14px;border-radius:50%;background:${p.col};display:inline-block;border:1px solid #fff;"></span>
              ${p.name}
            </button>
          `).join('')}
        </div>
        <button type="button" class="btn btn-sm ${symmetryBrush ? 'btn-primary' : 'btn-ghost'}" id="tl-sym">
          Mirror Brush: ${symmetryBrush ? 'ON' : 'OFF'}
        </button>
      `;
      side.querySelectorAll('[data-col]').forEach((b) => {
        b.onclick = () => { selectedColor = Number(b.dataset.col); renderSide(); };
      });
      side.querySelector('#tl-sym').onclick = () => { symmetryBrush = !symmetryBrush; renderSide(); };
    }

    function loop() {
      if (!running) return;
      if (!paused) renderCanvas();
      rafId = requestAnimationFrame(loop);
    }

    loadLevel(0);
    renderCanvas();

    return {
      start() { score = 0; api.setScore(0); loadLevel(0); running = true; paused = false; rafId = requestAnimationFrame(loop); },
      pause() { paused = true; },
      resume() { paused = false; },
      restart() { cancelAnimationFrame(rafId); this.start(); },
      destroy() { running = false; cancelAnimationFrame(rafId); canvas.removeEventListener('pointerdown', onCanvasClick); }
    };
  });
})();
