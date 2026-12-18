/**
 * GAME 15: DANDI BIYO LEGENDS
 * Authentic digital adaptation of Nepal's beloved traditional rural sport.
 * 1. Read the Himalayan hillside wind & aim launch angle.
 * 2. Nail the Ground-Flick timing bar to pop the wooden Biyo skyward.
 * 3. Crush the mid-air Dandi Strike timing bar for massive launch power!
 * 3-Round Match measured in meters & traditional Dandi lengths + Target Ring bonuses.
 */
(function () {
  'use strict';

  window.NepaliGameLoader.registerGame('dandi-biyo', function (api) {
    const W = 960;
    const H = 540;
    const GROUND_Y = 440;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(canvas);

    let rafId = 0, lastTs = 0, running = false, paused = false;
    let round = 1;
    const MAX_ROUNDS = 3;
    let phase = 'flick'; // flick | strike | flight | result
    let aimAngle = 38; // degrees 22..60
    let wind = 0; // -12..+12 m/s
    let meterPos = 0;
    let meterDir = 1;
    let flickQuality = 0;
    let strikeQuality = 0;
    let biyo = { x: 145, y: GROUND_Y - 6, vx: 0, vy: 0, rot: 0, vrot: 0 };
    let trail = [];
    let camX = 0;
    let totalDistance = 0;
    let bestRoundDist = 0;
    let targetRingMeters = 65;
    let roundMsg = '';
    let resultTimer = 0;
    let keys = { left: false, right: false };

    function setupRound() {
      phase = 'flick';
      aimAngle = 38;
      wind = Math.round((Math.random() - 0.5) * 20);
      targetRingMeters = 50 + round * 16;
      meterPos = 0.1;
      meterDir = 1;
      flickQuality = 0;
      strikeQuality = 0;
      biyo = { x: 145, y: GROUND_Y - 6, vx: 0, vy: 0, rot: 0, vrot: 0 };
      trail = [];
      camX = 0;
      roundMsg = `Round ${round}/${MAX_ROUNDS}: Adjust angle & tap SPACE/STRIKE in the gold zone to FLICK the Biyo!`;
      api.setHudExtra('Round', `${round}/${MAX_ROUNDS} · Wind ${wind >= 0 ? '+' : ''}${wind} km/h`);
    }

    function triggerAction() {
      if (!running || paused) return;
      if (phase === 'flick') {
        flickQuality = Math.max(0.2, 1 - Math.abs(meterPos - 0.5) * 2);
        biyo.vy = -(220 + flickQuality * 140);
        biyo.vrot = 12;
        phase = 'strike';
        meterPos = 0.05;
        meterDir = 1;
        window.NepaliAudio.sfx.woodClack(0.8);
        roundMsg = flickQuality > 0.8 ? 'CRISP FLICK! Now time your mid-air DANDI STRIKE!' : 'Biyo airborne! Hit the gold zone to STRIKE!';
      } else if (phase === 'strike') {
        strikeQuality = Math.max(0.22, 1 - Math.abs(meterPos - 0.5) * 2);
        const rad = (aimAngle * Math.PI) / 180;
        const launchSpeed = (390 + flickQuality * 210 + strikeQuality * 380);
        biyo.vx = Math.cos(rad) * launchSpeed;
        biyo.vy = -Math.sin(rad) * launchSpeed;
        biyo.vrot = 22;
        phase = 'flight';
        window.NepaliAudio.sfx.woodClack(1.0);
        if (strikeQuality > 0.85 && flickQuality > 0.8) {
          window.NepaliAudio.sfx.success();
          roundMsg = 'SUPER HIMALAYAN STRIKE!! Watch it soar!';
        } else {
          roundMsg = 'SOLID HIT! Measuring carry + roll distance...';
        }
      }
    }

    const onKeyDown = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
      if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) triggerAction();
    };
    const onKeyUp = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onCanvasClick = () => triggerAction();
    canvas.addEventListener('pointerdown', onCanvasClick);

    api.setTouchControls([
      { label: 'ANGLE -', side: 'left', onDown: () => { keys.left = true; }, onUp: () => { keys.left = false; } },
      { label: 'ANGLE +', side: 'left', onDown: () => { keys.right = true; }, onUp: () => { keys.right = false; } },
      { label: 'FLICK / STRIKE', side: 'right', accent: true, onDown: () => triggerAction() }
    ]);

    function update(dt) {
      if (phase === 'flick' || phase === 'strike') {
        if (keys.left) aimAngle = Math.max(22, aimAngle - 32 * dt);
        if (keys.right) aimAngle = Math.min(62, aimAngle + 32 * dt);

        const meterSpd = phase === 'flick' ? (1.25 + round * 0.15) : (1.75 + round * 0.2);
        meterPos += meterDir * meterSpd * dt;
        if (meterPos >= 1) { meterPos = 1; meterDir = -1; }
        if (meterPos <= 0) { meterPos = 0; meterDir = 1; }

        if (phase === 'strike') {
          biyo.y = Math.min(GROUND_Y - 12, biyo.y + biyo.vy * dt * 0.35);
          biyo.vy += 320 * dt;
          biyo.rot += biyo.vrot * dt;
          if (biyo.y >= GROUND_Y - 12) {
            biyo.y = GROUND_Y - 40;
            biyo.vy = -120;
          }
        }
      } else if (phase === 'flight') {
        biyo.vx += wind * 11 * dt;
        biyo.vy += 580 * dt;
        biyo.x += biyo.vx * dt;
        biyo.y += biyo.vy * dt;
        biyo.rot += biyo.vrot * dt;
        trail.push({ x: biyo.x, y: biyo.y });
        if (trail.length > 48) trail.shift();

        if (biyo.y >= GROUND_Y - 6) {
          biyo.y = GROUND_Y - 6;
          if (Math.abs(biyo.vy) > 65) {
            biyo.vy = -biyo.vy * 0.44;
            biyo.vx *= 0.72;
            biyo.vrot *= 0.7;
            window.NepaliAudio.sfx.step();
          } else {
            biyo.vy = 0;
            biyo.vx *= Math.pow(0.28, dt);
            biyo.vrot = biyo.vx * 0.04;
            if (Math.abs(biyo.vx) < 12) {
              biyo.vx = 0;
              const meters = Math.max(1, Math.round((biyo.x - 145) / 14));
              const dandiLengths = Math.round(meters * 1.45);
              const ringBonus = Math.abs(meters - targetRingMeters) <= 10 ? 25 : 0;
              const roundScore = meters + ringBonus;
              totalDistance += roundScore;
              if (meters > bestRoundDist) bestRoundDist = meters;
              api.setScore(totalDistance);
              roundMsg = `Landed at ${meters}m (${dandiLengths} Dandi lengths)!${ringBonus ? ' +25m TARGET BONUS!' : ''}`;
              phase = 'result';
              resultTimer = 2.4;
              window.NepaliAudio.sfx.coin();
            }
          }
        }
        camX = Math.max(0, biyo.x - 280);
      } else if (phase === 'result') {
        resultTimer -= dt;
        if (resultTimer <= 0) {
          if (round < MAX_ROUNDS) {
            round++;
            setupRound();
          } else {
            running = false;
            api.finishGame({
              score: totalDistance,
              won: totalDistance >= 140,
              title: totalDistance >= 180 ? 'Dandi Biyo Village Legend!' : 'Match Complete!',
              subtitle: `Total 3-Round Score: ${totalDistance}m (Longest Launch: ${bestRoundDist}m).`,
              summary: `Best Single Launch: <strong>${bestRoundDist}m</strong> (${Math.round(bestRoundDist * 1.45)} Dandi lengths)`
            });
          }
        }
      }
    }

    function render() {
      // Golden Himalayan Hillside Sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#162033');
      sky.addColorStop(0.5, '#593640');
      sky.addColorStop(0.85, '#D46E34');
      sky.addColorStop(1, '#F2B55A');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Distant snow peaks parallax
      ctx.fillStyle = '#25263B';
      for (let i = 0; i < 6; i++) {
        const px = i * 280 - (camX * 0.15) % 280;
        ctx.beginPath();
        ctx.moveTo(px - 80, GROUND_Y);
        ctx.lineTo(px + 90, 210 + (i % 2) * 35);
        ctx.lineTo(px + 260, GROUND_Y);
        ctx.closePath();
        ctx.fill();
      }

      // World Space
      ctx.save();
      ctx.translate(-camX, 0);

      // Terraced Green Hillside Turf
      ctx.fillStyle = '#2C5234';
      ctx.fillRect(camX - 40, GROUND_Y, W + 80, H - GROUND_Y);
      ctx.fillStyle = '#8C6239';
      ctx.fillRect(90, GROUND_Y, 130, 14); // Launch pitch

      // Distance Marker Flags every 20 meters
      for (let m = 20; m <= 160; m += 20) {
        const fx = 145 + m * 14;
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(fx, GROUND_Y); ctx.lineTo(fx, GROUND_Y - 36); ctx.stroke();
        ctx.fillStyle = '#E5B55C';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(m + 'm', fx + 4, GROUND_Y - 24);
      }

      // Bonus Target Zone Flag
      const tx = 145 + targetRingMeters * 14;
      ctx.fillStyle = 'rgba(255, 92, 26, 0.3)';
      ctx.fillRect(tx - 140, GROUND_Y - 4, 280, 10);
      ctx.fillStyle = '#FF5C1A';
      ctx.beginPath(); ctx.moveTo(tx, GROUND_Y); ctx.lineTo(tx, GROUND_Y - 52); ctx.lineTo(tx + 34, GROUND_Y - 40); ctx.lineTo(tx, GROUND_Y - 28); ctx.closePath(); ctx.fill();

      // Aim Preview Arc
      if (phase === 'flick' || phase === 'strike') {
        const rad = (aimAngle * Math.PI) / 180;
        ctx.strokeStyle = 'rgba(255, 224, 130, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(145, GROUND_Y - 12);
        ctx.lineTo(145 + Math.cos(rad) * 110, GROUND_Y - 12 - Math.sin(rad) * 110);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Flight Trail
      if (trail.length > 1) {
        ctx.strokeStyle = 'rgba(255, 224, 130, 0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        trail.forEach((pt, i) => { if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
        ctx.stroke();
      }

      // Dandi Stick (Player Swing)
      ctx.save();
      ctx.translate(120, GROUND_Y - 38);
      ctx.rotate(phase === 'flight' ? -0.9 : phase === 'strike' ? 0.25 : 0.65);
      ctx.fillStyle = '#B87235';
      ctx.fillRect(0, -5, 78, 10);
      ctx.fillStyle = '#FF5C1A';
      ctx.fillRect(6, -5, 16, 10);
      ctx.restore();

      // Biyo (Tapered Wooden Pin)
      ctx.save();
      ctx.translate(biyo.x, biyo.y);
      ctx.rotate(biyo.rot);
      ctx.fillStyle = '#F2C166';
      ctx.strokeStyle = '#5C3312';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, 0); ctx.lineTo(-10, -5); ctx.lineTo(10, -5); ctx.lineTo(20, 0); ctx.lineTo(10, 5); ctx.lineTo(-10, 5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      ctx.restore();

      // HUD Overlay + Precision Timing Gauge
      ctx.fillStyle = 'rgba(11,12,14,0.78)';
      ctx.beginPath(); ctx.roundRect(16, 16, W - 32, 42, 8); ctx.fill();
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(roundMsg, 30, 42);

      if (phase === 'flick' || phase === 'strike') {
        const gw = 340, gx = W / 2 - gw / 2, gy = 84;
        ctx.fillStyle = 'rgba(11,12,14,0.85)';
        ctx.beginPath(); ctx.roundRect(gx - 12, gy - 26, gw + 24, 64, 10); ctx.fill();
        ctx.fillStyle = '#E5B55C';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${phase === 'flick' ? '1. GROUND FLICK' : '2. MID-AIR STRIKE'}  ·  ANGLE ${Math.round(aimAngle)}°  ·  WIND ${wind >= 0 ? '+' : ''}${wind}`, W / 2, gy - 8);
        // Gauge Bar
        ctx.fillStyle = '#242934';
        ctx.fillRect(gx, gy + 4, gw, 18);
        ctx.fillStyle = '#24C17E';
        ctx.fillRect(gx + gw * 0.34, gy + 4, gw * 0.32, 18);
        ctx.fillStyle = '#E5B55C';
        ctx.fillRect(gx + gw * 0.44, gy + 4, gw * 0.12, 18);
        // Moving Needle
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(gx + meterPos * gw - 4, gy, 8, 26);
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

    setupRound();
    render();

    return {
      start() {
        round = 1; totalDistance = 0; bestRoundDist = 0;
        api.setScore(0); setupRound();
        running = true; paused = false; lastTs = performance.now();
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
        canvas.removeEventListener('pointerdown', onCanvasClick);
      }
    };
  });
})();
