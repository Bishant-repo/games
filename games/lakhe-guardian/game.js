/**
 * GAME 12: LAKHE GUARDIAN
 * Respectful 2D action platformer inspired by the traditional Lakhe cultural guardian
 * of Kathmandu's Indra Jatra. Leap across carved pagoda rooftops, double-jump,
 * spin-dash through festival lanterns, collect golden tokens, and clear 3 night stages.
 */
(function () {
  'use strict';

  const STAGES = [
    {
      name: 'Indra Jatra Courtyard',
      length: 2300,
      timeLimit: 65,
      platforms: [
        { x: 0, y: 440, w: 380, h: 100 },
        { x: 450, y: 400, w: 220, h: 140 },
        { x: 740, y: 345, w: 210, h: 24 },
        { x: 1020, y: 410, w: 260, h: 130 },
        { x: 1350, y: 340, w: 190, h: 24 },
        { x: 1620, y: 290, w: 210, h: 24 },
        { x: 1910, y: 390, w: 390, h: 150 }
      ],
      hazards: [{ x: 1120, y: 390, minX: 1040, maxX: 1240, vx: 95 }]
    },
    {
      name: 'Lantern Rooftop Run',
      length: 2600,
      timeLimit: 70,
      platforms: [
        { x: 0, y: 440, w: 300, h: 100 },
        { x: 390, y: 380, w: 170, h: 24 },
        { x: 640, y: 315, w: 170, h: 24 },
        { x: 890, y: 385, w: 240, h: 155 },
        { x: 1220, y: 320, w: 180, h: 24 },
        { x: 1490, y: 255, w: 190, h: 24 },
        { x: 1770, y: 365, w: 260, h: 175 },
        { x: 2130, y: 330, w: 470, h: 210 }
      ],
      hazards: [
        { x: 960, y: 365, minX: 905, maxX: 1105, vx: 120 },
        { x: 1840, y: 345, minX: 1785, maxX: 2005, vx: 130 }
      ]
    },
    {
      name: 'Golden Pagoda Ascent',
      length: 2800,
      timeLimit: 75,
      platforms: [
        { x: 0, y: 440, w: 280, h: 100 },
        { x: 370, y: 375, w: 150, h: 24 },
        { x: 610, y: 310, w: 150, h: 24 },
        { x: 850, y: 250, w: 170, h: 24 },
        { x: 1120, y: 350, w: 240, h: 190 },
        { x: 1460, y: 290, w: 160, h: 24 },
        { x: 1720, y: 230, w: 180, h: 24 },
        { x: 2000, y: 325, w: 240, h: 215 },
        { x: 2340, y: 310, w: 460, h: 230 }
      ],
      hazards: [
        { x: 1190, y: 330, minX: 1135, maxX: 1335, vx: 145 },
        { x: 2070, y: 305, minX: 2015, maxX: 2215, vx: 150 }
      ]
    }
  ];

  window.NepaliGameLoader.registerGame('lakhe-guardian', function (api) {
    const W = 960;
    const H = 540;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(canvas);

    let rafId = 0, lastTs = 0, running = false, paused = false;
    let keys = { left: false, right: false };
    let stageIdx = 0;
    let score = 0;
    let timeLeft = 65;
    let camX = 0;
    let player = {};
    let tokens = [];
    let hazards = [];

    function loadStage(idx) {
      stageIdx = idx;
      const st = STAGES[idx];
      timeLeft = st.timeLimit;
      camX = 0;
      player = {
        x: 90, y: 360, vx: 0, vy: 0, w: 32, h: 48,
        facing: 1, grounded: false, jumpsLeft: 2,
        dashTimer: 0, dashCd: 0, hp: 3, invuln: 0
      };
      tokens = [];
      st.platforms.forEach((p, pi) => {
        if (pi === 0) return;
        const count = Math.min(4, Math.max(2, Math.floor(p.w / 85)));
        for (let i = 0; i < count; i++) {
          tokens.push({ x: p.x + 36 + i * 52, y: p.y - 36, got: false });
        }
      });
      hazards = st.hazards.map((h) => ({ ...h }));
      api.setHudExtra('Stage', `${idx + 1}/3 · ${st.name}`);
    }

    function doJump() {
      if (!running || paused) return;
      if (player.jumpsLeft > 0) {
        player.vy = player.jumpsLeft === 2 ? -590 : -515;
        player.grounded = false;
        player.jumpsLeft--;
        window.NepaliAudio.sfx.jump();
      }
    }

    function doDash() {
      if (!running || paused || player.dashCd > 0) return;
      player.dashTimer = 0.2;
      player.dashCd = 1.05;
      player.vx = player.facing * 640;
      player.vy = 0;
      window.NepaliAudio.sfx.windCut();
    }

    const onKeyDown = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
      if (!e.repeat && (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW')) doJump();
      if (!e.repeat && (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyX')) doDash();
    };
    const onKeyUp = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    api.setTouchControls([
      { label: 'LEFT', side: 'left', onDown: () => { keys.left = true; }, onUp: () => { keys.left = false; } },
      { label: 'RIGHT', side: 'left', onDown: () => { keys.right = true; }, onUp: () => { keys.right = false; } },
      { label: 'DASH', side: 'right', onDown: () => doDash() },
      { label: 'JUMP', side: 'right', accent: true, onDown: () => doJump() }
    ]);

    function update(dt) {
      const st = STAGES[stageIdx];
      timeLeft -= dt;
      if (timeLeft <= 0) {
        running = false;
        api.finishGame({ score, won: stageIdx > 0, title: 'Festival Bell Rang!', subtitle: 'Time expired before reaching the Golden Shrine.', metrics: { stagesCleared: stageIdx } });
        return;
      }

      if (player.dashCd > 0) player.dashCd -= dt;
      if (player.invuln > 0) player.invuln -= dt;

      if (player.dashTimer > 0) {
        player.dashTimer -= dt;
      } else {
        const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        if (dir !== 0) player.facing = dir;
        player.vx = dir * 295;
        player.vy += 1550 * dt;
      }

      const prevBottom = player.y + player.h;
      player.x = Math.max(20, Math.min(st.length - 40, player.x + player.vx * dt));
      player.y += player.vy * dt;
      player.grounded = false;

      // Platform landing collisions
      for (const p of st.platforms) {
        const withinX = player.x + player.w > p.x + 4 && player.x < p.x + p.w - 4;
        if (withinX && player.vy >= 0 && prevBottom <= p.y + 14 && player.y + player.h >= p.y) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.grounded = true;
          player.jumpsLeft = 2;
        }
      }

      // Fell off rooftop
      if (player.y > H + 60) {
        player.hp--;
        window.NepaliAudio.sfx.hit();
        if (player.hp <= 0) {
          running = false;
          api.finishGame({ score, won: stageIdx > 0, title: 'Guardian Fell', subtitle: 'Watch the wide pagoda gaps — chain Double Jump into Spin-Dash!', metrics: { stagesCleared: stageIdx } });
          return;
        }
        player.x = Math.max(60, player.x - 160);
        player.y = 180;
        player.vy = 0;
        player.invuln = 1.4;
      }

      // Collect Golden Festival Tokens
      tokens.forEach((tk) => {
        if (!tk.got && Math.hypot(player.x + 16 - tk.x, player.y + 24 - tk.y) < 30) {
          tk.got = true;
          score += 60;
          api.setScore(score);
          window.NepaliAudio.sfx.coin();
        }
      });

      // Patrol Lantern-Wisp Hazards
      hazards.forEach((h) => {
        h.x += h.vx * dt;
        if (h.x < h.minX || h.x > h.maxX) h.vx *= -1;
        if (player.invuln <= 0 && player.dashTimer <= 0 &&
            Math.hypot(player.x + 16 - h.x, player.y + 24 - h.y) < 28) {
          player.hp--;
          player.invuln = 1.4;
          player.vy = -340;
          window.NepaliAudio.sfx.hit();
          if (player.hp <= 0) {
            running = false;
            api.finishGame({ score, won: stageIdx > 0, title: 'Run Interrupted', subtitle: 'Spin-Dash through wisps or leap cleanly above them!', metrics: { stagesCleared: stageIdx } });
          }
        }
      });

      // Stage Goal Shrine at end of stage
      if (player.x >= st.length - 120) {
        score += 300 + Math.round(timeLeft * 8);
        api.setScore(score);
        window.NepaliAudio.sfx.success();
        if (stageIdx + 1 < STAGES.length) {
          loadStage(stageIdx + 1);
        } else {
          running = false;
          api.finishGame({
            score,
            won: true,
            title: 'Guardian of the Festival Plaza!',
            subtitle: 'You leaped across all 3 Indra Jatra rooftop stages!',
            summary: `Stages Cleared: <strong>3/3</strong> · Time Bonus Included`,
            metrics: { stagesCleared: 3 }
          });
        }
      }

      camX = Math.max(0, Math.min(st.length - W, player.x - W * 0.35));
      api.setHudExtra('Stage', `${stageIdx + 1}/3 · Time ${Math.ceil(timeLeft)}s · HP ${player.hp}/3`);
    }

    function render() {
      const st = STAGES[stageIdx];
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#120C1A');
      sky.addColorStop(0.6, '#381622');
      sky.addColorStop(1, '#1A0F14');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Harvest Moon
      ctx.fillStyle = '#FFF0C2';
      ctx.beginPath(); ctx.arc(720 - camX * 0.08, 120, 44, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.translate(-camX, 0);

      // Decorative Festival Lantern Strings
      ctx.strokeStyle = 'rgba(229,181,92,0.35)';
      ctx.lineWidth = 2;
      for (let x = 80; x < st.length; x += 260) {
        ctx.beginPath();
        ctx.moveTo(x, 120);
        ctx.quadraticCurveTo(x + 130, 175, x + 260, 120);
        ctx.stroke();
        ctx.fillStyle = '#FF5C1A';
        ctx.beginPath(); ctx.arc(x + 130, 148, 8, 0, Math.PI * 2); ctx.fill();
      }

      // Carved Newari Pagoda Platforms
      st.platforms.forEach((p) => {
        ctx.fillStyle = '#2B1618';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = '#7A2E22';
        ctx.fillRect(p.x - 6, p.y, p.w + 12, 12);
        ctx.fillStyle = '#E5B55C';
        ctx.fillRect(p.x - 6, p.y, p.w + 12, 3);
      });

      // Goal Golden Shrine Gate
      const gx = st.length - 105;
      ctx.fillStyle = '#E5B55C';
      ctx.fillRect(gx, 210, 14, 180);
      ctx.fillRect(gx + 62, 210, 14, 180);
      ctx.fillStyle = '#FF5C1A';
      ctx.fillRect(gx - 12, 195, 100, 22);

      // Golden Tokens
      tokens.forEach((tk) => {
        if (tk.got) return;
        ctx.fillStyle = '#FFD36E';
        ctx.beginPath(); ctx.arc(tk.x, tk.y, 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FF5C1A';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });

      // Hazards
      hazards.forEach((h) => {
        ctx.fillStyle = '#EF4756';
        ctx.beginPath(); ctx.arc(h.x, h.y, 16, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#FFF';
        ctx.lineWidth = 2;
        ctx.stroke();
      });

      // Lakhe Guardian Character (ceremonial crimson robe, golden crown, flowing mane)
      ctx.save();
      ctx.translate(player.x + player.w / 2, player.y + player.h / 2);
      if (player.invuln > 0 && Math.floor(player.invuln * 14) % 2 === 0) ctx.globalAlpha = 0.45;
      if (player.dashTimer > 0) {
        ctx.strokeStyle = '#FFD36E';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
      }
      // Crimson ceremonial mane
      ctx.fillStyle = '#B81D2B';
      ctx.beginPath(); ctx.arc(-player.facing * 4, -8, 17, 0, Math.PI * 2); ctx.fill();
      // Tunic
      ctx.fillStyle = '#D92E38';
      ctx.fillRect(-11, -2, 22, 24);
      ctx.fillStyle = '#E5B55C';
      ctx.fillRect(-11, 8, 22, 5);
      // Stylized Mask & Golden Crown
      ctx.fillStyle = '#FF5C1A';
      ctx.beginPath(); ctx.arc(player.facing * 2, -10, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFD36E';
      ctx.beginPath();
      ctx.moveTo(-9, -19); ctx.lineTo(-4, -30); ctx.lineTo(2, -22); ctx.lineTo(8, -30); ctx.lineTo(11, -19);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.restore();
    }

    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
      lastTs = ts;
      if (!paused) { update(dt); render(); }
      if (running) rafId = requestAnimationFrame(loop);
    }

    loadStage(0);
    render();

    return {
      start() {
        score = 0; api.setScore(0); loadStage(0);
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
      }
    };
  });
})();
