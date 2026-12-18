/**
 * GAME 04: TREKKING TRAILS NEPAL
 * 2D top-down exploration adventure across 3 Annapurna mountain zones:
 * 1. Ghorepani Rhododendron Forest
 * 2. Ghandruk Stone Village & Suspension Bridge
 * 3. Poon Hill Dawn Viewpoint
 * Photograph hidden landmarks, collect trail relics, dodge rockslide hazards.
 */
(function () {
  'use strict';

  const ZONES = [
    {
      name: 'Ghorepani Rhododendron Forest',
      bg: '#1E3326',
      trail: '#6B5843',
      treeCol: '#B82E43',
      landmarks: [
        { x: 260, y: 180, name: 'Ancient Stone Chorten', type: 'chorten' },
        { x: 640, y: 150, name: 'Crimson Rhododendron Grove', type: 'flower' },
        { x: 780, y: 390, name: 'Mountain Waterfall', type: 'water' }
      ],
      relics: [{ x: 180, y: 400 }, { x: 480, y: 260 }, { x: 840, y: 140 }],
      hazards: [{ x: 420, y: 160, vx: 0, vy: 85, range: 140, baseY: 160 }]
    },
    {
      name: 'Ghandruk Stone Village',
      bg: '#2A3029',
      trail: '#7A6C5C',
      treeCol: '#385C3E',
      landmarks: [
        { x: 240, y: 145, name: 'Slate-Roof Gurung House', type: 'house' },
        { x: 520, y: 290, name: 'Modi Khola Suspension Bridge', type: 'bridge' },
        { x: 810, y: 160, name: 'Spinning Prayer Wheels', type: 'chorten' }
      ],
      relics: [{ x: 150, y: 390 }, { x: 650, y: 420 }, { x: 850, y: 360 }],
      hazards: [
        { x: 370, y: 220, vx: 0, vy: 110, range: 150, baseY: 220 },
        { x: 680, y: 200, vx: 0, vy: -115, range: 150, baseY: 200 }
      ]
    },
    {
      name: 'Poon Hill Dawn Viewpoint',
      bg: '#232B3A',
      trail: '#8A7B6A',
      treeCol: '#485B6E',
      landmarks: [
        { x: 290, y: 155, name: 'Machhapuchhre Fishtail Vista', type: 'peak' },
        { x: 540, y: 130, name: 'Annapurna South Sunrise Tower', type: 'peak' },
        { x: 800, y: 280, name: 'Red Panda Clearing', type: 'flower' }
      ],
      relics: [{ x: 170, y: 360 }, { x: 470, y: 420 }, { x: 760, y: 430 }],
      hazards: [
        { x: 380, y: 240, vx: 0, vy: 125, range: 160, baseY: 240 },
        { x: 640, y: 230, vx: 0, vy: -125, range: 160, baseY: 230 }
      ]
    }
  ];

  window.NepaliGameLoader.registerGame('trekking-trails', function (api) {
    const W = 960;
    const H = 540;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(canvas);

    let rafId = 0, lastTs = 0, running = false, paused = false;
    let keys = { up: false, down: false, left: false, right: false };
    let zoneIdx = 0;
    let player = { x: 95, y: 270, hp: 3, invuln: 0 };
    let landmarks = [];
    let relics = [];
    let hazards = [];
    let totalPhotos = 0;
    let score = 0;
    let flashTimer = 0;
    let toast = '';
    let toastTimer = 0;

    function loadZone(idx) {
      zoneIdx = idx;
      const z = ZONES[idx];
      player.x = 85;
      player.y = 270;
      landmarks = z.landmarks.map((l) => ({ ...l, captured: false }));
      relics = z.relics.map((r) => ({ ...r, found: false }));
      hazards = z.hazards.map((h) => ({ ...h }));
      toast = `Entering Zone ${idx + 1}/3: ${z.name}`;
      toastTimer = 2.6;
      api.setHudExtra('Zone', `${idx + 1}/3 · Photos ${totalPhotos}/9`);
    }

    function captureOrInteract() {
      if (!running || paused) return;
      let hit = false;
      landmarks.forEach((l) => {
        if (!l.captured && Math.hypot(player.x - l.x, player.y - l.y) < 76) {
          l.captured = true;
          totalPhotos++;
          score += 180;
          flashTimer = 0.25;
          toast = `Photographed: ${l.name} (+180 pts)`;
          toastTimer = 2.4;
          window.NepaliAudio.sfx.lampLight();
          hit = true;
        }
      });
      if (!hit) {
        toast = 'Move closer to a glowing Landmark ring to take a photograph!';
        toastTimer = 1.6;
        window.NepaliAudio.sfx.click();
      }
      api.setScore(score);
      api.setHudExtra('Zone', `${zoneIdx + 1}/3 · Photos ${totalPhotos}/9`);

      if (landmarks.every((l) => l.captured)) {
        if (zoneIdx + 1 < ZONES.length) {
          score += 200;
          window.NepaliAudio.sfx.success();
          loadZone(zoneIdx + 1);
        } else {
          score += 400;
          api.setScore(score);
          running = false;
          api.finishGame({
            score,
            won: true,
            title: 'Annapurna Field Journal Complete!',
            subtitle: 'You photographed all 9 Himalayan landmarks across 3 trails.',
            summary: `Landmarks Photographed: <strong>${totalPhotos}/9</strong> · Health Remaining: <strong>${player.hp}/3</strong>`,
            metrics: { photos: totalPhotos }
          });
        }
      }
    }

    const onKeyDown = (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = true;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
      if (e.code === 'Space' || e.code === 'KeyE') captureOrInteract();
    };
    const onKeyUp = (e) => {
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    api.setTouchControls([
      { label: 'L', side: 'left', onDown: () => { keys.left = true; }, onUp: () => { keys.left = false; } },
      { label: 'U', side: 'left', onDown: () => { keys.up = true; }, onUp: () => { keys.up = false; } },
      { label: 'D', side: 'left', onDown: () => { keys.down = true; }, onUp: () => { keys.down = false; } },
      { label: 'R', side: 'left', onDown: () => { keys.right = true; }, onUp: () => { keys.right = false; } },
      { label: 'PHOTO', side: 'right', accent: true, onDown: () => captureOrInteract() }
    ]);

    function update(dt) {
      let vx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      let vy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
      const len = Math.hypot(vx, vy) || 1;
      player.x = Math.max(36, Math.min(W - 36, player.x + (vx / len) * 235 * dt));
      player.y = Math.max(46, Math.min(H - 36, player.y + (vy / len) * 235 * dt));

      if (player.invuln > 0) player.invuln -= dt;
      if (flashTimer > 0) flashTimer -= dt;
      if (toastTimer > 0) toastTimer -= dt;

      // Auto-collect relics
      relics.forEach((r) => {
        if (!r.found && Math.hypot(player.x - r.x, player.y - r.y) < 30) {
          r.found = true;
          score += 75;
          toast = 'Discovered Hidden Trail Relic! (+75 pts)';
          toastTimer = 1.8;
          window.NepaliAudio.sfx.coin();
          api.setScore(score);
        }
      });

      // Rolling landslide hazards
      hazards.forEach((h) => {
        h.y += h.vy * dt;
        if (Math.abs(h.y - h.baseY) > h.range) h.vy *= -1;
        if (player.invuln <= 0 && Math.hypot(player.x - h.x, player.y - h.y) < 30) {
          player.hp--;
          player.invuln = 1.6;
          toast = 'Watch out for falling trail boulders!';
          toastTimer = 1.8;
          window.NepaliAudio.sfx.hit();
          if (player.hp <= 0) {
            running = false;
            api.finishGame({
              score,
              won: totalPhotos >= 5,
              title: 'Trek Cut Short',
              subtitle: 'Mountain rockslides forced a retreat to the teahouse.',
              summary: `Landmarks Photographed: <strong>${totalPhotos}/9</strong>`,
              metrics: { photos: totalPhotos }
            });
          }
        }
      });
    }

    function render() {
      const z = ZONES[zoneIdx];
      ctx.fillStyle = z.bg;
      ctx.fillRect(0, 0, W, H);

      // Scenic winding stone trail
      ctx.strokeStyle = z.trail;
      ctx.lineWidth = 44;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(60, 270);
      ctx.bezierCurveTo(260, 140, 440, 380, 650, 180);
      ctx.bezierCurveTo(760, 100, 820, 320, 890, 270);
      ctx.stroke();

      // Decorative trees / alpine flora around edges
      for (let i = 0; i < 18; i++) {
        const tx = ((i * 157 + 40) % (W - 80)) + 40;
        const ty = i % 2 === 0 ? 34 + (i * 19) % 52 : H - 38 - (i * 23) % 50;
        ctx.fillStyle = z.treeCol;
        ctx.beginPath();
        ctx.arc(tx, ty, 20, 0, Math.PI * 2);
        ctx.fill();
      }

      // Landmarks
      landmarks.forEach((l) => {
        const near = Math.hypot(player.x - l.x, player.y - l.y) < 76;
        ctx.strokeStyle = l.captured ? '#24C17E' : near ? '#FF5C1A' : '#E5B55C';
        ctx.lineWidth = near ? 4 : 2.5;
        ctx.setLineDash(l.captured ? [] : [6, 5]);
        ctx.beginPath();
        ctx.arc(l.x, l.y, 40, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Landmark structure graphic
        ctx.fillStyle = l.captured ? '#24C17E' : '#F4ECDC';
        ctx.fillRect(l.x - 14, l.y - 14, 28, 28);
        ctx.fillStyle = '#FF5C1A';
        ctx.beginPath();
        ctx.moveTo(l.x - 18, l.y - 14);
        ctx.lineTo(l.x, l.y - 30);
        ctx.lineTo(l.x + 18, l.y - 14);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(l.captured ? 'CAPTURED' : l.name, l.x, l.y + 54);
        if (near && !l.captured) {
          ctx.fillStyle = '#FF5C1A';
          ctx.fillText('[SPACE / PHOTO]', l.x, l.y - 36);
        }
      });
      ctx.textAlign = 'left';

      // Hidden Relics
      relics.forEach((r) => {
        if (r.found) return;
        ctx.fillStyle = '#E5B55C';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFF3C4';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Rolling Rockslide Hazards
      hazards.forEach((h) => {
        ctx.fillStyle = '#6B7280';
        ctx.beginPath();
        ctx.arc(h.x, h.y, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#EF4756';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });

      // Player Trekker
      ctx.save();
      ctx.translate(player.x, player.y);
      if (player.invuln > 0 && Math.floor(player.invuln * 12) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#3B281E';
      ctx.fillRect(-15, -10, 10, 20); // Backpack
      ctx.fillStyle = '#FF5C1A';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F4C79D';
      ctx.beginPath();
      ctx.arc(4, -2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Camera Shutter Flash
      if (flashTimer > 0) {
        ctx.fillStyle = `rgba(255,255,255,${flashTimer * 2.5})`;
        ctx.fillRect(0, 0, W, H);
      }

      // Zone HUD Banner
      ctx.fillStyle = 'rgba(11,12,14,0.75)';
      ctx.beginPath();
      ctx.roundRect(14, 14, 390, 34, 8);
      ctx.fill();
      ctx.fillStyle = '#E5B55C';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`ZONE ${zoneIdx + 1}/3: ${z.name} | HP ${player.hp}/3`, 24, 35);

      if (toastTimer > 0) {
        ctx.fillStyle = 'rgba(18,20,24,0.9)';
        ctx.beginPath();
        ctx.roundRect(W / 2 - 220, H - 52, 440, 36, 8);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(toast, W / 2, H - 29);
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

    loadZone(0);
    render();

    return {
      start() {
        score = 0;
        totalPhotos = 0;
        player.hp = 3;
        player.invuln = 0;
        loadZone(0);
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
      }
    };
  });
})();
