/**
 * GAME 06: KATHMANDU EXPLORER
 * Respectful 2D heritage hidden-object & Mandala Lock puzzle adventure
 * inspired by Kathmandu Durbar, Patan Artisan Square, and Bhaktapur Pottery Plaza.
 * (Stylized fictional environments inspired by traditional architecture.)
 */
(function () {
  'use strict';

  const SCENES = [
    {
      name: 'Durbar Heritage Courtyard',
      sky: ['#1D2036', '#6A383E', '#D6824B'],
      brick: '#7E3929',
      items: [
        { id: 'bowl', name: 'Singing Bowl', x: 205, y: 390, r: 22, lore: 'Hand-hammered Himalayan bronze singing bowl.' },
        { id: 'lamp', name: 'Brass Sukunda Lamp', x: 650, y: 360, r: 22, lore: 'Ceremonial Newari oil lamp lit for celebrations.' },
        { id: 'bell', name: 'Temple Courtyard Bell', x: 430, y: 175, r: 22, lore: 'Resonant bronze bell suspended beneath carved eaves.' },
        { id: 'scroll', name: 'Heritage Scroll', x: 118, y: 265, r: 22, lore: 'Illustrated calligraphy scroll stored in cedarwood.' },
        { id: 'peacock', name: 'Carved Peacock Motif', x: 755, y: 215, r: 24, lore: 'Intricate lattice woodwork inspired by valley artisans.' }
      ]
    },
    {
      name: 'Patan Artisan Square',
      sky: ['#151E30', '#3E3652', '#C98A54'],
      brick: '#703528',
      items: [
        { id: 'jug', name: 'Copper Karuwa Jug', x: 295, y: 405, r: 22, lore: 'Traditional spouted Nepali water vessel.' },
        { id: 'wheel', name: 'Prayer Wheel', x: 545, y: 295, r: 22, lore: 'Ornate copper cylinder embossed with sacred syllables.' },
        { id: 'mask', name: 'Festival Wooden Mask', x: 145, y: 215, r: 23, lore: 'Hand-painted wooden mask displayed in an artisan studio.' },
        { id: 'diyo', name: 'Clay Oil Diyo', x: 745, y: 410, r: 22, lore: 'Sun-baked clay lamp ready for evening illumination.' },
        { id: 'chime', name: 'Golden Finial', x: 425, y: 120, r: 22, lore: 'Gilded gajur spire crowning the terraced pagoda roof.' }
      ]
    },
    {
      name: 'Bhaktapur Pottery Plaza',
      sky: ['#171A2B', '#54313D', '#E0974F'],
      brick: '#883E2B',
      items: [
        { id: 'pot', name: 'Terracotta Ghaito', x: 240, y: 412, r: 23, lore: 'Hand-thrown Bhaktapur clay water pot drying in the sun.' },
        { id: 'flute', name: 'Bamboo Bansuri', x: 610, y: 390, r: 22, lore: 'Sweet mountain bamboo flute played in folk ensembles.' },
        { id: 'lantern', name: 'Courtyard Lantern', x: 185, y: 195, r: 22, lore: 'Warm hanging lantern lighting brick alleys at dusk.' },
        { id: 'key', name: 'Brass Courtyard Key', x: 470, y: 345, r: 22, lore: 'Forged artisan key to the historic woodcarving gallery.' },
        { id: 'seal', name: 'Mandala Medallion', x: 720, y: 245, r: 23, lore: 'Geometric brass medallion symbolizing valley harmony.' }
      ]
    }
  ];

  window.NepaliGameLoader.registerGame('kathmandu-explorer', function (api) {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:grid;grid-template-columns:1fr 250px;background:#0C0E13;';
    const canvas = document.createElement('canvas');
    canvas.width = 860;
    canvas.height = 500;
    canvas.style.cssText = 'width:100%;height:100%;object-fit:contain;cursor:crosshair;';
    const panel = document.createElement('div');
    panel.style.cssText = 'padding:12px;border-left:1px solid var(--border-subtle);display:flex;flex-direction:column;gap:10px;overflow-y:auto;background:#12141A;';
    wrap.appendChild(canvas);
    wrap.appendChild(panel);
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(wrap);
    const ctx = canvas.getContext('2d');

    let sceneIdx = 0;
    let foundIds = [];
    let score = 0;
    let streak = 0;
    let hintsLeft = 3;
    let hintTarget = null;
    let hintTimer = 0;
    let mode = 'search'; // 'search' | 'mandala'
    let rings = [1, 2, 3]; // 0..3 quarter-turns; solve when all == 0
    let loreMsg = 'Inspect the courtyard and click all 5 hidden cultural treasures.';
    let running = false;
    let paused = false;
    let rafId = 0;

    function resetGame() {
      sceneIdx = 0;
      score = 0;
      streak = 0;
      hintsLeft = 3;
      loadScene(0);
    }

    function loadScene(idx) {
      sceneIdx = idx;
      foundIds = [];
      mode = 'search';
      hintTarget = null;
      hintTimer = 0;
      loreMsg = `Explore ${SCENES[idx].name} and spot all 5 hidden heritage objects.`;
      api.setScore(score);
      api.setHudExtra('Courtyard', `${idx + 1}/3 · Found 0/5`);
      renderPanel();
    }

    function triggerHint() {
      if (!running || paused || mode !== 'search' || hintsLeft <= 0) return;
      const missing = SCENES[sceneIdx].items.filter((it) => !foundIds.includes(it.id));
      if (!missing.length) return;
      hintsLeft--;
      hintTarget = missing[0];
      hintTimer = 3.2;
      loreMsg = `Hint shimmer active for: ${hintTarget.name}`;
      window.NepaliAudio.sfx.lampLight();
      renderPanel();
    }

    function drawArtifact(it) {
      ctx.save();
      ctx.translate(it.x, it.y);
      if (it.id === 'bowl' || it.id === 'seal') {
        ctx.fillStyle = '#E5B55C';
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI, false); ctx.fill();
        ctx.strokeStyle = '#FFF0B8'; ctx.lineWidth = 2; ctx.stroke();
      } else if (it.id === 'lamp' || it.id === 'diyo') {
        ctx.fillStyle = '#C97B2E';
        ctx.beginPath(); ctx.ellipse(0, 5, 14, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFB330';
        ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(6, 2); ctx.lineTo(-6, 2); ctx.closePath(); ctx.fill();
      } else if (it.id === 'bell' || it.id === 'chime') {
        ctx.fillStyle = '#D9A74A';
        ctx.beginPath(); ctx.moveTo(-12, 10); ctx.quadraticCurveTo(0, -16, 12, 10); ctx.closePath(); ctx.fill();
      } else if (it.id === 'peacock' || it.id === 'mask') {
        ctx.fillStyle = '#D94035';
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFD36E'; ctx.lineWidth = 2.5; ctx.stroke();
      } else if (it.id === 'pot' || it.id === 'jug') {
        ctx.fillStyle = '#B85430';
        ctx.beginPath(); ctx.arc(0, 4, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-5, -13, 10, 8);
      } else {
        ctx.fillStyle = '#E5B55C';
        ctx.fillRect(-13, -7, 26, 14);
        ctx.strokeStyle = '#FF5C1A'; ctx.lineWidth = 2; ctx.strokeRect(-13, -7, 26, 14);
      }
      ctx.restore();
    }

    function renderScene() {
      const sc = SCENES[sceneIdx];
      const w = canvas.width, h = canvas.height;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, sc.sky[0]);
      g.addColorStop(0.5, sc.sky[1]);
      g.addColorStop(1, sc.sky[2]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // Tiered Newari Pagoda Architecture
      ctx.fillStyle = '#2B1615';
      ctx.fillRect(320, 195, 220, 165);
      // 3-tier pagoda roofs
      [[270, 200, 320, 35], [295, 155, 270, 30], [325, 115, 210, 26]].forEach(([rx, ry, rw, rh]) => {
        ctx.fillStyle = '#4A241A';
        ctx.beginPath();
        ctx.moveTo(rx, ry + rh);
        ctx.lineTo(rx + 28, ry);
        ctx.lineTo(rx + rw - 28, ry);
        ctx.lineTo(rx + rw, ry + rh);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#E5B55C';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
      // Golden Spire
      ctx.fillStyle = '#E5B55C';
      ctx.beginPath(); ctx.moveTo(422, 115); ctx.lineTo(430, 84); ctx.lineTo(438, 115); ctx.closePath(); ctx.fill();

      // Side Newari Brick Courtyards with Carved Wooden Windows
      ctx.fillStyle = sc.brick;
      ctx.fillRect(35, 175, 215, 200);
      ctx.fillRect(610, 170, 215, 205);
      ctx.fillStyle = '#3B1E14';
      ctx.fillRect(25, 162, 235, 18);
      ctx.fillRect(600, 158, 235, 18);
      // Carved Lattice Windows
      for (const wx of [75, 155, 650, 730]) {
        ctx.fillStyle = '#26140E';
        ctx.fillRect(wx, 210, 52, 62);
        ctx.strokeStyle = '#C99A5B';
        ctx.lineWidth = 2;
        ctx.strokeRect(wx, 210, 52, 62);
      }

      // Brick Courtyard Plaza Floor
      ctx.fillStyle = '#4B2820';
      ctx.fillRect(0, 355, w, h - 355);
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1;
      for (let y = 365; y < h; y += 22) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      // Sunken Stone Hiti / Water Courtyard Pool
      ctx.fillStyle = '#2A303A';
      ctx.fillRect(340, 382, 180, 72);
      ctx.fillStyle = '#1D5263';
      ctx.fillRect(354, 394, 152, 48);

      // Draw Hidden Artifacts (subtle blend until found)
      sc.items.forEach((it) => {
        const isFound = foundIds.includes(it.id);
        ctx.save();
        ctx.globalAlpha = isFound ? 0.25 : 0.92;
        drawArtifact(it);
        if (isFound) {
          ctx.strokeStyle = '#24C17E';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(it.x, it.y, 22, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      });

      // Hint Shimmer Ring
      if (hintTimer > 0 && hintTarget && !foundIds.includes(hintTarget.id)) {
        const pulse = 26 + Math.sin(performance.now() / 120) * 6;
        ctx.strokeStyle = '#FFD36E';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(hintTarget.x, hintTarget.y, pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Mandala Lock Puzzle Overlay when all 5 found!
      if (mode === 'mandala') {
        ctx.fillStyle = 'rgba(9, 11, 15, 0.88)';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MANDALA GATE LOCK — ALIGN ALL 3 GOLDEN MARKERS UPWARD', w / 2, 54);
        ctx.font = '13px monospace';
        ctx.fillStyle = '#A7AFBE';
        ctx.fillText('Click Outer, Middle, or Inner Ring to rotate 90 degrees', w / 2, 78);

        const cx = w / 2, cy = h / 2 + 25;
        const radii = [148, 102, 56];
        radii.forEach((rad, i) => {
          ctx.strokeStyle = rings[i] === 0 ? '#24C17E' : '#E5B55C';
          ctx.lineWidth = 18;
          ctx.beginPath();
          ctx.arc(cx, cy, rad, 0, Math.PI * 2);
          ctx.stroke();
          const ang = -Math.PI / 2 + rings[i] * (Math.PI / 2);
          const mx = cx + Math.cos(ang) * rad;
          const my = cy + Math.sin(ang) * rad;
          ctx.fillStyle = rings[i] === 0 ? '#24C17E' : '#FF5C1A';
          ctx.beginPath();
          ctx.arc(mx, my, 12, 0, Math.PI * 2);
          ctx.fill();
        });
        // North Target Arrow
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.moveTo(cx, cy - 180);
        ctx.lineTo(cx - 10, cy - 196);
        ctx.lineTo(cx + 10, cy - 196);
        ctx.closePath();
        ctx.fill();
        ctx.textAlign = 'left';
      }
    }

    function onCanvasClick(e) {
      if (!running || paused) return;
      const r = canvas.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * canvas.width;
      const my = ((e.clientY - r.top) / r.height) * canvas.height;

      if (mode === 'mandala') {
        const cx = canvas.width / 2, cy = canvas.height / 2 + 25;
        const d = Math.hypot(mx - cx, my - cy);
        if (d < 78) rings[2] = (rings[2] + 1) % 4;
        else if (d < 126) rings[1] = (rings[1] + 1) % 4;
        else if (d < 175) rings[0] = (rings[0] + 1) % 4;
        else return;
        window.NepaliAudio.sfx.woodClack(0.9);
        if (rings.every((v) => v === 0)) {
          score += 250;
          api.setScore(score);
          window.NepaliAudio.sfx.success();
          if (sceneIdx + 1 < SCENES.length) {
            loadScene(sceneIdx + 1);
          } else {
            running = false;
            api.finishGame({
              score,
              won: true,
              title: 'Kathmandu Valley Master Explorer!',
              subtitle: 'All three historic courtyards and Mandala locks unlocked.',
              summary: `Courtyards Completed: <strong>3/3</strong> · Artifacts Catalogued: <strong>15/15</strong>`,
              metrics: { levelsCleared: 3 }
            });
          }
        }
        return;
      }

      const sc = SCENES[sceneIdx];
      const hit = sc.items.find((it) => !foundIds.includes(it.id) && Math.hypot(mx - it.x, my - it.y) <= it.r + 10);
      if (hit) {
        foundIds.push(hit.id);
        streak++;
        const pts = 120 + streak * 25;
        score += pts;
        loreMsg = `${hit.name}: ${hit.lore} (+${pts} pts)`;
        window.NepaliAudio.sfx.coin();
        api.setScore(score);
        api.setHudExtra('Courtyard', `${sceneIdx + 1}/3 · Found ${foundIds.length}/5`);
        if (foundIds.length >= sc.items.length) {
          mode = 'mandala';
          rings = [1 + (sceneIdx % 3), 2, 3 - (sceneIdx % 2)];
          loreMsg = 'All 5 artifacts found! Align the 3 Mandala Lock rings upward to open the next courtyard.';
          window.NepaliAudio.sfx.lampLight();
        }
        renderPanel();
      } else {
        streak = 0;
        score = Math.max(0, score - 15);
        api.setScore(score);
        loreMsg = 'Nothing hidden there — look closely at ledges, roofs, and courtyard stones (-15 pts).';
        window.NepaliAudio.sfx.hit();
        renderPanel();
      }
    }
    canvas.addEventListener('pointerdown', onCanvasClick);

    const onKeyDown = (e) => {
      if (e.code === 'KeyH') triggerHint();
    };
    window.addEventListener('keydown', onKeyDown);

    function renderPanel() {
      const sc = SCENES[sceneIdx];
      panel.innerHTML = `
        <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--accent-gold);">COURTYARD ${sceneIdx + 1}/3</div>
        <h3 style="margin:0;font-family:var(--font-display);font-size:1.05rem;">${sc.name}</h3>
        <p style="margin:0;font-size:0.8rem;color:var(--text-secondary);line-height:1.4;">${loreMsg}</p>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:4px;">
          ${sc.items.map((it) => {
            const done = foundIds.includes(it.id);
            return `<div style="padding:7px 9px;border-radius:6px;font-size:0.8rem;background:${done ? 'rgba(36,193,126,0.14)' : 'var(--bg-elevated)'};border:1px solid ${done ? 'rgba(36,193,126,0.4)' : 'var(--border-subtle)'};text-decoration:${done ? 'line-through' : 'none'};color:${done ? '#6ce5ad' : 'var(--text-primary)'};">${it.name}</div>`;
          }).join('')}
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="ke-hint" ${hintsLeft <= 0 || mode !== 'search' ? 'disabled' : ''} style="margin-top:auto;">Hint Shimmer (${hintsLeft}) [H]</button>
      `;
      const hb = panel.querySelector('#ke-hint');
      if (hb) hb.onclick = triggerHint;
    }

    function loop() {
      if (!running) return;
      if (!paused) {
        if (hintTimer > 0) hintTimer = Math.max(0, hintTimer - 0.016);
        renderScene();
      }
      rafId = requestAnimationFrame(loop);
    }

    resetGame();
    renderScene();

    return {
      start() { resetGame(); running = true; paused = false; rafId = requestAnimationFrame(loop); },
      pause() { paused = true; },
      resume() { paused = false; },
      restart() { cancelAnimationFrame(rafId); this.start(); },
      destroy() {
        running = false;
        cancelAnimationFrame(rafId);
        canvas.removeEventListener('pointerdown', onCanvasClick);
        window.removeEventListener('keydown', onKeyDown);
      }
    };
  });
})();
