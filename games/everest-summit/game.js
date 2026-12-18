/**
 * GAME 02: EVEREST — SUMMIT QUEST
 * Strategic 2D high-altitude survival climbing adventure from Base Camp (5,364m)
 * to the 8,849m Summit across 6 iconic checkpoints with branching routes,
 * oxygen, stamina, warmth, supplies, dynamic alpine weather, and summit finale.
 * (Fictional arcade experience — not mountaineering guidance.)
 */
(function () {
  'use strict';

  const CAMPS = [
    { name: 'Base Camp', alt: 5364, x: 90, y: 245, shelter: true },
    { name: 'Camp I (Icefall)', alt: 6065, x: 205, y: 205, shelter: true },
    { name: 'Camp II (Western Cwm)', alt: 6400, x: 325, y: 175, shelter: true },
    { name: 'Camp III (Lhotse Face)', alt: 7200, x: 445, y: 132, shelter: true },
    { name: 'Camp IV (South Col)', alt: 7950, x: 565, y: 90, shelter: true },
    { name: 'SUMMIT (Sagarmatha)', alt: 8849, x: 685, y: 40, summit: true }
  ];

  const WEATHERS = [
    { id: 'CLEAR', label: 'Clear Alpine Sky', cold: 6, stam: 1.0, col: '#3EA8FF' },
    { id: 'WINDY', label: 'High Ridge Gale', cold: 13, stam: 1.25, col: '#E5B55C' },
    { id: 'SNOW', label: 'Snow Squall', cold: 18, stam: 1.4, col: '#A8C5E0' },
    { id: 'STORM', label: 'Blizzard Whiteout', cold: 26, stam: 1.75, col: '#EF4756' }
  ];

  window.NepaliGameLoader.registerGame('everest-summit', function (api) {
    const root = document.createElement('div');
    root.className = 'sim-game-root';
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(root);

    let state = null;
    let running = false;
    let paused = false;

    function resetExpedition() {
      state = {
        campIdx: 0,
        legProgress: 0, // 0..100 between current camp and next camp
        altitude: 5364,
        oxygen: 100,
        stamina: 100,
        warmth: 100,
        food: 5,
        o2Bottles: 4,
        day: 1,
        weather: WEATHERS[0],
        nextWeather: WEATHERS[1],
        score: 0,
        log: 'Expedition ready at Everest Base Camp (5,364m). Plan your ascent carefully!'
      };
      api.setScore(0);
      api.setHudExtra('Altitude', '5,364m · Base Camp');
      render();
    }

    function advanceWeather() {
      state.weather = state.nextWeather;
      const pool = state.campIdx >= 3 ? [WEATHERS[0], WEATHERS[1], WEATHERS[2], WEATHERS[3]] : [WEATHERS[0], WEATHERS[0], WEATHERS[1], WEATHERS[2]];
      state.nextWeather = pool[Math.floor(Math.random() * pool.length)];
    }

    function checkVitals() {
      state.oxygen = Math.max(0, Math.min(100, state.oxygen));
      state.stamina = Math.max(0, Math.min(100, state.stamina));
      state.warmth = Math.max(0, Math.min(100, state.warmth));

      if (state.oxygen <= 0 || state.warmth <= 0 || state.stamina <= 0) {
        running = false;
        const cause = state.oxygen <= 0 ? 'Oxygen depleted at high altitude.' : state.warmth <= 0 ? 'Extreme alpine chill forced emergency evacuation.' : 'Exhaustion halted the climb.';
        api.finishGame({
          score: state.score,
          won: false,
          title: 'Expedition Evacuated',
          subtitle: cause,
          summary: `Highest Altitude: <strong>${Math.round(state.altitude).toLocaleString()}m</strong> · Days: <strong>${state.day}</strong>`
        });
        return false;
      }
      return true;
    }

    function doAction(action) {
      if (!running || paused) return;
      const w = state.weather;
      const altFactor = 1 + state.campIdx * 0.28;
      state.day++;

      if (action === 'climb-steady' || action === 'climb-fast') {
        const fast = action === 'climb-fast';
        const gain = fast ? (52 + Math.floor(Math.random() * 18)) : (32 + Math.floor(Math.random() * 14));
        const o2Drain = Math.round((fast ? 19 : 11) * altFactor);
        const stamDrain = Math.round((fast ? 26 : 14) * w.stam);
        const coldDrain = Math.round(w.cold * (fast ? 1.2 : 0.85));

        state.oxygen -= o2Drain;
        state.stamina -= stamDrain;
        state.warmth -= coldDrain;
        state.legProgress += gain;
        window.NepaliAudio.sfx.step();

        if (fast && Math.random() < 0.28) {
          state.stamina -= 8;
          state.log = 'Steep ice crevasse on the shortcut cost extra stamina (-8), but you gained serious vertical ground!';
        } else {
          state.log = fast ? `Bold ridge push! Gained ${gain}% toward ${CAMPS[state.campIdx + 1].name}.` : `Steady anchored ascent (+${gain}%) toward ${CAMPS[state.campIdx + 1].name}.`;
        }

        if (state.legProgress >= 100) {
          state.campIdx++;
          state.legProgress = 0;
          state.altitude = CAMPS[state.campIdx].alt;
          state.score += 300 + state.campIdx * 120;
          window.NepaliAudio.sfx.coin();

          if (CAMPS[state.campIdx].summit) {
            const summitBonus = 1000 + Math.round((state.oxygen + state.stamina + state.warmth) * 3);
            state.score += summitBonus;
            api.setScore(state.score);
            running = false;
            render();
            api.finishGame({
              score: state.score,
              won: true,
              title: 'SUMMIT OF EVEREST REACHED! (8,849m)',
              subtitle: 'Golden sunrise breaks over the Himalayas as prayer flags flutter at the roof of the world!',
              summary: `Ascent Days: <strong>${state.day}</strong> · Remaining O2: <strong>${state.oxygen}%</strong> · Warmth: <strong>${state.warmth}%</strong>`
            });
            return;
          } else {
            // Camp shelter warmth & cache bonus
            state.warmth = Math.min(100, state.warmth + 15);
            if (state.campIdx === 2) { state.food += 1; state.o2Bottles += 1; }
            state.log = `Arrived at ${CAMPS[state.campIdx].name} (${state.altitude.toLocaleString()}m)! Sheltered camp restored +15% warmth.`;
          }
        } else {
          const a0 = CAMPS[state.campIdx].alt;
          const a1 = CAMPS[state.campIdx + 1].alt;
          state.altitude = Math.round(a0 + ((a1 - a0) * state.legProgress) / 100);
          state.score += fast ? 90 : 60;
        }
      } else if (action === 'rest') {
        const atCamp = state.legProgress === 0;
        state.stamina += atCamp ? 38 : 24;
        state.warmth += atCamp ? 24 : 8 - Math.round(w.cold * 0.4);
        state.oxygen -= Math.round(6 * altFactor);
        state.log = atCamp ? 'Rested inside camp tent: +38% Stamina, +24% Warmth.' : 'Hunkered in bivouac shelter: +24% Stamina while waiting out weather.';
        window.NepaliAudio.sfx.lampLight();
      } else if (action === 'eat') {
        if (state.food <= 0) { state.log = 'No hot Dal Bhat & trail rations left!'; window.NepaliAudio.sfx.hit(); render(); return; }
        state.food--;
        state.stamina += 42;
        state.warmth += 28;
        state.log = 'Hot Sherpa soup & Dal Bhat rations restored +42% Stamina and +28% Warmth!';
        window.NepaliAudio.sfx.coin();
      } else if (action === 'o2') {
        if (state.o2Bottles <= 0) { state.log = 'No spare oxygen cylinders left!'; window.NepaliAudio.sfx.hit(); render(); return; }
        state.o2Bottles--;
        state.oxygen += 55;
        state.stamina += 12;
        state.log = 'Swapped in a fresh Oxygen cylinder (+55% O2, +12% Stamina)!';
        window.NepaliAudio.sfx.coin();
      }

      advanceWeather();
      api.setScore(state.score);
      api.setHudExtra('Altitude', `${state.altitude.toLocaleString()}m · ${state.weather.id}`);
      if (checkVitals()) render();
    }

    function drawMountainMap(canvas) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width, h = canvas.height;
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0B1222');
      sky.addColorStop(0.65, '#1D2940');
      sky.addColorStop(1, '#3D2B2E');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Mountain Ridge Silhouette
      ctx.fillStyle = '#1B2333';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, 260);
      CAMPS.forEach((c) => ctx.lineTo(c.x, c.y));
      ctx.lineTo(w, 95);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      // Snow Ridge Highlight
      ctx.strokeStyle = '#DCE8F5';
      ctx.lineWidth = 3;
      ctx.beginPath();
      CAMPS.forEach((c, i) => {
        if (i === 0) ctx.moveTo(c.x, c.y);
        else ctx.lineTo(c.x, c.y);
      });
      ctx.stroke();

      // Camp Nodes
      CAMPS.forEach((c, i) => {
        ctx.fillStyle = i <= state.campIdx ? '#FF5C1A' : '#4B5568';
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.summit ? 8 : 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = i <= state.campIdx ? '#FFF' : '#9AA3B5';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(c.summit ? '8,849m SUMMIT' : c.name.split(' ')[0] + ' ' + (c.name.split(' ')[1] || ''), c.x - 28, c.y + 22);
      });

      // Climber Marker
      const cur = CAMPS[state.campIdx];
      const nxt = CAMPS[Math.min(CAMPS.length - 1, state.campIdx + 1)];
      const t = state.legProgress / 100;
      const cx = cur.x + (nxt.x - cur.x) * t;
      const cy = cur.y + (nxt.y - cur.y) * t;
      ctx.fillStyle = '#FFD36E';
      ctx.strokeStyle = '#FF5C1A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy - 12, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    function render() {
      const meter = (lbl, val, col) => `
        <div style="flex:1 1 130px;">
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.72rem;margin-bottom:4px;">
            <span>${lbl}</span><strong style="color:${col};">${Math.round(val)}%</strong>
          </div>
          <div class="sim-meter"><div class="sim-meter-fill" style="width:${Math.max(0, Math.min(100, val))}%;background:${col};"></div></div>
        </div>
      `;

      root.innerHTML = `
        <div style="position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--border-subtle);">
          <canvas id="ev-map" width="760" height="275" style="width:100%;height:185px;object-fit:cover;"></canvas>
          <div style="position:absolute;top:10px;left:12px;background:rgba(11,12,14,0.8);padding:6px 10px;border-radius:6px;font-family:var(--font-mono);font-size:0.74rem;">
            DAY ${state.day} · <strong>${state.altitude.toLocaleString()}m</strong> · <span style="color:${state.weather.col};">${state.weather.label}</span> (Next: ${state.nextWeather.id})
          </div>
        </div>
        <div class="sim-panel" style="display:flex;flex-wrap:wrap;gap:14px;">
          ${meter('OXYGEN', state.oxygen, state.oxygen < 30 ? '#EF4756' : '#3EA8FF')}
          ${meter('STAMINA', state.stamina, state.stamina < 30 ? '#EF4756' : '#24C17E')}
          ${meter('WARMTH', state.warmth, state.warmth < 30 ? '#EF4756' : '#FF5C1A')}
        </div>
        <div style="font-size:0.84rem;padding:9px 12px;border-radius:8px;background:rgba(229,181,92,0.12);border:1px solid rgba(229,181,92,0.3);color:#f7e2b5;">
          ${state.log}
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;">
          <button type="button" class="btn btn-primary btn-sm" data-act="climb-steady">[1] Safe Ridge Ascent</button>
          <button type="button" class="btn btn-secondary btn-sm" data-act="climb-fast" style="border-color:var(--accent-orange);">[2] Steep Icefall Push</button>
          <button type="button" class="btn btn-secondary btn-sm" data-act="rest">[3] Pitch Tent &amp; Rest</button>
          <button type="button" class="btn btn-secondary btn-sm" data-act="eat">[4] Eat Rations (${state.food})</button>
          <button type="button" class="btn btn-secondary btn-sm" data-act="o2">[5] Use O2 Tank (${state.o2Bottles})</button>
        </div>
      `;

      drawMountainMap(root.querySelector('#ev-map'));
      root.querySelectorAll('[data-act]').forEach((b) => {
        b.onclick = () => doAction(b.dataset.act);
      });
    }

    const onKeyDown = (e) => {
      if (!running || paused) return;
      if (e.key === '1') doAction('climb-steady');
      else if (e.key === '2') doAction('climb-fast');
      else if (e.key === '3') doAction('rest');
      else if (e.key === '4') doAction('eat');
      else if (e.key === '5') doAction('o2');
    };
    window.addEventListener('keydown', onKeyDown);

    resetExpedition();

    return {
      start() { resetExpedition(); running = true; paused = false; },
      pause() { paused = true; },
      resume() { paused = false; },
      restart() { this.start(); },
      destroy() { running = false; window.removeEventListener('keydown', onKeyDown); }
    };
  });
})();
