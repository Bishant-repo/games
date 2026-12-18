/**
 * GAME 05: KATHMANDU TRAFFIC
 * Stylized multi-lane Kathmandu city driving & passenger delivery arcade.
 * Pick up passengers, drop them at valley landmarks, dodge buses, taxis,
 * motorbikes, and roadblocks, manage fuel, and unlock iconic Nepali vehicles.
 */
(function () {
  'use strict';

  const VEHICLES = [
    { id: 'taxi', name: 'Maruti Taxi', cost: 0, col: '#F2F4F8', accent: '#181A20', w: 38, h: 64, speed: 1.0, handling: 1.0 },
    { id: 'moto', name: 'Valley Moto', cost: 400, col: '#FF5C1A', accent: '#E5B55C', w: 24, h: 52, speed: 1.15, handling: 1.25 },
    { id: 'tempo', name: 'Safa Tempo', cost: 800, col: '#24B8A8', accent: '#F2F4F8', w: 40, h: 68, speed: 0.96, handling: 1.08 },
    { id: 'micro', name: 'EV Microbus', cost: 1300, col: '#3EA8FF', accent: '#FFD36E', w: 46, h: 82, speed: 1.08, handling: 0.95 }
  ];

  const LANDMARKS = ['Thamel Chowk', 'Patan Durbar', 'Boudha Gate', 'Swayambhu', 'New Road', 'Ratnapark'];

  window.NepaliGameLoader.registerGame('kathmandu-traffic', function (api) {
    const W = 960;
    const H = 540;
    const ROAD_X = 220;
    const ROAD_W = 520;
    const LANES = 4;
    const LANE_W = ROAD_W / LANES;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(canvas);

    let garage = window.NepaliStorage.get('ktm_traffic_garage', { bank: 0, unlocked: ['taxi'], active: 'taxi' });
    function saveGarage() { window.NepaliStorage.set('ktm_traffic_garage', garage); }

    function renderGarage() {
      if (!api.menuOptionsEl) return;
      api.menuOptionsEl.innerHTML = `
        <div style="text-align:left;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;margin-bottom:10px;">
          <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--accent-gold);margin-bottom:8px;">GARAGE WALLET: ${garage.bank} NPR</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;" id="ktm-veh-list"></div>
        </div>
      `;
      const el = api.menuOptionsEl.querySelector('#ktm-veh-list');
      VEHICLES.forEach((v) => {
        const owned = garage.unlocked.includes(v.id);
        const sel = garage.active === v.id;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-sm ' + (sel ? 'btn-primary' : 'btn-secondary');
        b.textContent = owned ? v.name : `${v.name} (${v.cost} NPR)`;
        b.onclick = () => {
          if (owned) { garage.active = v.id; saveGarage(); renderGarage(); }
          else if (garage.bank >= v.cost) {
            garage.bank -= v.cost;
            garage.unlocked.push(v.id);
            garage.active = v.id;
            saveGarage();
            window.NepaliAudio.sfx.coin();
            renderGarage();
          } else window.NepaliAudio.sfx.hit();
        };
        el.appendChild(b);
      });
    }
    renderGarage();

    let rafId = 0, lastTs = 0, running = false, paused = false;
    let keys = { left: false, right: false, up: false, down: false };
    let player = {};
    let traffic = [];
    let zones = [];
    let scrollY = 0;
    let speed = 290;
    let fares = 0;
    let deliveries = 0;
    let fuel = 100;
    let hasPassenger = false;
    let destination = '';
    let spawnTimer = 0.8;
    let zoneTimer = 2.0;
    let honkCooldown = 0;
    let invuln = 0;
    let damage = 0;

    function activeVeh() {
      return VEHICLES.find((v) => v.id === garage.active) || VEHICLES[0];
    }

    function resetState() {
      const v = activeVeh();
      player = { x: ROAD_X + LANE_W * 1.5, y: H - 115, w: v.w, h: v.h };
      traffic = [];
      zones = [];
      scrollY = 0;
      speed = 300;
      fares = 0;
      deliveries = 0;
      fuel = 100;
      hasPassenger = false;
      destination = '';
      spawnTimer = 0.9;
      zoneTimer = 1.6;
      honkCooldown = 0;
      invuln = 0;
      damage = 0;
      api.setScore(0);
      api.setHudExtra('Fuel', '100% · Seek Rider');
    }

    function honkBoost() {
      if (!running || paused || honkCooldown > 0) return;
      honkCooldown = 3.5;
      window.NepaliAudio.playTone(440, 0.12, 'sawtooth', 0.14);
      window.NepaliAudio.playTone(554, 0.12, 'sawtooth', 0.12);
      // Nearby traffic gently drifts slightly aside
      traffic.forEach((t) => {
        if (Math.abs(t.y - player.y) < 190) {
          t.x += t.x < player.x ? -22 : 22;
        }
      });
    }

    const onKeyDown = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = true;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = true;
      if (e.code === 'Space') honkBoost();
    };
    const onKeyUp = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.up = false;
      if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    api.setTouchControls([
      { label: 'LEFT', side: 'left', onDown: () => { keys.left = true; }, onUp: () => { keys.left = false; } },
      { label: 'RIGHT', side: 'left', onDown: () => { keys.right = true; }, onUp: () => { keys.right = false; } },
      { label: 'BRAKE', side: 'right', onDown: () => { keys.down = true; }, onUp: () => { keys.down = false; } },
      { label: 'HONK', side: 'right', accent: true, onDown: () => honkBoost() }
    ]);

    function spawnTraffic() {
      const lane = Math.floor(Math.random() * LANES);
      const types = [
        { name: 'Bus', w: 50, h: 105, col: '#D9383A', accent: '#FFD36E', spd: 130 },
        { name: 'Micro', w: 42, h: 74, col: '#2D88D9', accent: '#FFFFFF', spd: 175 },
        { name: 'Taxi', w: 36, h: 60, col: '#ECEEF2', accent: '#23262F', spd: 195 },
        { name: 'Bike', w: 20, h: 42, col: '#E5B55C', accent: '#111', spd: 225 },
        { name: 'Cone', w: 34, h: 30, col: '#FF5C1A', accent: '#FFF', spd: 0, isObstacle: true }
      ];
      const t = types[Math.floor(Math.random() * types.length)];
      const x = ROAD_X + lane * LANE_W + LANE_W / 2;
      if (traffic.some((o) => Math.abs(o.x - x) < 55 && o.y < 140)) return;
      traffic.push({ ...t, x, y: -90 });
    }

    function spawnZone() {
      const sideLane = Math.random() < 0.5 ? 0 : LANES - 1;
      const x = ROAD_X + sideLane * LANE_W + LANE_W / 2;
      if (!hasPassenger) {
        zones.push({ type: 'pickup', x, y: -60, r: 44, label: 'RIDER' });
      } else {
        zones.push({ type: 'dropoff', x, y: -60, r: 48, label: destination });
      }
    }

    function update(dt) {
      const v = activeVeh();
      const targetSpd = (keys.up ? 460 : keys.down ? 190 : 320 + deliveries * 18) * v.speed;
      speed += (targetSpd - speed) * Math.min(1, dt * 6);
      scrollY = (scrollY + speed * dt) % 120;

      const steerSpd = 310 * v.handling;
      if (keys.left) player.x -= steerSpd * dt;
      if (keys.right) player.x += steerSpd * dt;
      player.x = Math.max(ROAD_X + player.w / 2 + 6, Math.min(ROAD_X + ROAD_W - player.w / 2 - 6, player.x));

      fuel -= dt * (keys.up ? 4.4 : 3.2);
      if (honkCooldown > 0) honkCooldown = Math.max(0, honkCooldown - dt);
      if (invuln > 0) invuln = Math.max(0, invuln - dt);

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTraffic();
        spawnTimer = Math.max(0.45, 1.05 - deliveries * 0.05);
      }
      zoneTimer -= dt;
      if (zoneTimer <= 0 && zones.length === 0) {
        spawnZone();
        zoneTimer = 3.2;
      }

      // Update Zones
      for (let i = zones.length - 1; i >= 0; i--) {
        const z = zones[i];
        z.y += speed * dt;
        const d = Math.hypot(player.x - z.x, player.y - z.y);
        if (d < z.r + 14) {
          if (z.type === 'pickup' && !hasPassenger) {
            hasPassenger = true;
            destination = LANDMARKS[Math.floor(Math.random() * LANDMARKS.length)];
            fuel = Math.min(100, fuel + 18);
            window.NepaliAudio.sfx.coin();
            zones.splice(i, 1);
            zoneTimer = 2.6;
            continue;
          } else if (z.type === 'dropoff' && hasPassenger) {
            hasPassenger = false;
            deliveries++;
            const earned = 200 + deliveries * 45;
            fares += earned;
            fuel = Math.min(100, fuel + 34);
            api.setScore(fares);
            window.NepaliAudio.sfx.success();
            zones.splice(i, 1);
            zoneTimer = 1.8;
            continue;
          }
        }
        if (z.y > H + 80) {
          zones.splice(i, 1);
          zoneTimer = 1.6;
        }
      }

      // Update Traffic & Collisions
      for (let i = traffic.length - 1; i >= 0; i--) {
        const t = traffic[i];
        t.y += (speed - t.spd) * dt;
        if (invuln <= 0 &&
            Math.abs(player.x - t.x) < (player.w + t.w) * 0.44 &&
            Math.abs(player.y - t.y) < (player.h + t.h) * 0.44) {
          invuln = 1.4;
          damage++;
          fuel = Math.max(0, fuel - 18);
          window.NepaliAudio.sfx.hit();
          traffic.splice(i, 1);
          if (damage >= 3) {
            endRun('Vehicle bumped too many times in heavy Kathmandu traffic!');
            return;
          }
          continue;
        }
        if (t.y > H + 120 || t.y < -220) traffic.splice(i, 1);
      }

      fares += Math.round(dt * 8);
      api.setScore(fares);
      api.setHudExtra('Fuel', `${Math.ceil(fuel)}% · ${hasPassenger ? 'Drop: ' + destination : 'Find Rider'} · HP ${3 - damage}/3`);

      if (fuel <= 0) {
        endRun('Out of fuel on the Ring Road!');
      }
    }

    function endRun(reason) {
      running = false;
      garage.bank += Math.round(fares * 0.4);
      saveGarage();
      renderGarage();
      api.finishGame({
        score: fares,
        won: deliveries >= 5,
        title: deliveries >= 5 ? 'Kathmandu Cab Legend!' : 'Shift Ended',
        subtitle: reason,
        summary: `Passengers Delivered: <strong>${deliveries}</strong> · Total Fares: <strong>${fares} NPR</strong>`,
        metrics: { deliveries }
      });
    }

    function render() {
      // City Blocks Left & Right (Newari brick buildings & pagoda roofs)
      ctx.fillStyle = '#18141A';
      ctx.fillRect(0, 0, W, H);
      for (let y = -120 + scrollY; y < H + 120; y += 120) {
        // Left street facade
        ctx.fillStyle = '#6B2F24';
        ctx.fillRect(24, y + 10, 170, 96);
        ctx.fillStyle = '#3B1B14';
        ctx.fillRect(14, y + 4, 190, 16);
        ctx.fillStyle = '#E5B55C';
        ctx.fillRect(48, y + 36, 26, 22);
        ctx.fillRect(112, y + 36, 26, 22);
        // Right street facade
        ctx.fillStyle = '#5D2C24';
        ctx.fillRect(ROAD_X + ROAD_W + 26, y + 14, 170, 94);
        ctx.fillStyle = '#381B15';
        ctx.fillRect(ROAD_X + ROAD_W + 16, y + 8, 190, 16);
        ctx.fillStyle = '#FF9C47';
        ctx.fillRect(ROAD_X + ROAD_W + 52, y + 40, 26, 22);
        ctx.fillRect(ROAD_X + ROAD_W + 116, y + 40, 26, 22);
      }

      // Asphalt Road
      ctx.fillStyle = '#252932';
      ctx.fillRect(ROAD_X, 0, ROAD_W, H);
      ctx.fillStyle = '#E5B55C';
      ctx.fillRect(ROAD_X, 0, 5, H);
      ctx.fillRect(ROAD_X + ROAD_W - 5, 0, 5, H);

      // Dashed Lane Dividers
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 3;
      ctx.setLineDash([24, 24]);
      ctx.lineDashOffset = -scrollY * 2;
      for (let l = 1; l < LANES; l++) {
        ctx.beginPath();
        ctx.moveTo(ROAD_X + l * LANE_W, 0);
        ctx.lineTo(ROAD_X + l * LANE_W, H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Pickup / Dropoff Zones
      zones.forEach((z) => {
        const isPick = z.type === 'pickup';
        ctx.fillStyle = isPick ? 'rgba(36, 193, 126, 0.28)' : 'rgba(229, 181, 92, 0.3)';
        ctx.strokeStyle = isPick ? '#24C17E' : '#E5B55C';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(z.label, z.x, z.y + 4);
      });

      // Traffic Vehicles
      traffic.forEach((t) => {
        ctx.save();
        ctx.translate(t.x, t.y);
        if (t.isObstacle) {
          ctx.fillStyle = '#FF5C1A';
          ctx.beginPath();
          ctx.moveTo(0, -14);
          ctx.lineTo(15, 14);
          ctx.lineTo(-15, 14);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFF';
          ctx.fillRect(-8, 1, 16, 5);
        } else {
          ctx.fillStyle = t.col;
          ctx.beginPath();
          ctx.roundRect(-t.w / 2, -t.h / 2, t.w, t.h, 7);
          ctx.fill();
          ctx.fillStyle = t.accent;
          ctx.fillRect(-t.w / 2 + 4, -t.h / 2 + 10, t.w - 8, 14);
          ctx.fillStyle = '#FF3B30';
          ctx.fillRect(-t.w / 2 + 4, t.h / 2 - 5, 8, 4);
          ctx.fillRect(t.w / 2 - 12, t.h / 2 - 5, 8, 4);
        }
        ctx.restore();
      });

      // Player Vehicle
      const v = activeVeh();
      ctx.save();
      ctx.translate(player.x, player.y);
      if (invuln > 0 && Math.floor(invuln * 14) % 2 === 0) ctx.globalAlpha = 0.45;
      // Headlight beams
      ctx.fillStyle = 'rgba(255, 240, 180, 0.16)';
      ctx.beginPath();
      ctx.moveTo(-player.w * 0.35, -player.h / 2);
      ctx.lineTo(-player.w * 0.9, -player.h / 2 - 90);
      ctx.lineTo(player.w * 0.9, -player.h / 2 - 90);
      ctx.lineTo(player.w * 0.35, -player.h / 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = v.col;
      ctx.beginPath();
      ctx.roundRect(-player.w / 2, -player.h / 2, player.w, player.h, 8);
      ctx.fill();
      ctx.fillStyle = v.accent;
      ctx.fillRect(-player.w / 2 + 4, -player.h / 2 + 12, player.w - 8, 15);
      ctx.fillStyle = '#FF5C1A';
      ctx.fillRect(-6, -4, 12, 10); // Roof indicator
      ctx.restore();

      // Fuel Bar & Status on Canvas
      ctx.fillStyle = 'rgba(11,12,14,0.78)';
      ctx.beginPath();
      ctx.roundRect(16, 16, 186, 62, 8);
      ctx.fill();
      ctx.fillStyle = '#A7AFBE';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`FUEL: ${Math.ceil(fuel)}%   FARES: ${deliveries}`, 26, 36);
      ctx.fillStyle = '#0A0B0E';
      ctx.fillRect(26, 46, 164, 10);
      ctx.fillStyle = fuel > 35 ? '#24C17E' : '#EF4756';
      ctx.fillRect(26, 46, (164 * Math.max(0, fuel)) / 100, 10);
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
      }
    };
  });
})();
