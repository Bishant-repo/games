/**
 * GAME 11: MADAL RHYTHM
 * Authentic 4-lane Nepali percussion rhythm arcade synchronized to Web Audio API.
 * 3 original folk-inspired procedural compositions using traditional Madal strokes
 * (Dhin, Tang, Kha, Na) + Pahadi pentatonic Bansuri flute melodies.
 */
(function () {
  'use strict';

  const LANES = [
    { key: 'KeyD', alt: 'ArrowLeft', label: 'D', stroke: 'dhin', name: 'DHIN', col: '#FF5C1A' },
    { key: 'KeyF', alt: 'ArrowDown', label: 'F', stroke: 'tang', name: 'TANG', col: '#E5B55C' },
    { key: 'KeyJ', alt: 'ArrowUp', label: 'J', stroke: 'kha', name: 'KHA', col: '#24B8A8' },
    { key: 'KeyK', alt: 'ArrowRight', label: 'K', stroke: 'na', name: 'NA', col: '#3EA8FF' }
  ];

  // Original Nepali Pahadi pentatonic frequencies (C5, D5, E5, G5, A5, C6)
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  const TRACKS = [
    {
      id: 'resham',
      name: 'Resham Pulse (Easy)',
      bpm: 104,
      bars: 14,
      pattern: [0, -1, 1, -1, 2, -1, 1, 3] // 8th-note steps per bar
    },
    {
      id: 'folk',
      name: 'Himalayan Folk Beat (Medium)',
      bpm: 122,
      bars: 16,
      pattern: [0, 2, 1, -1, 0, 3, 1, 2]
    },
    {
      id: 'jhyaure',
      name: 'Jhyaure Storm (Hard)',
      bpm: 142,
      bars: 18,
      pattern: [0, 1, 2, 1, 3, 0, 2, 3]
    }
  ];

  window.NepaliGameLoader.registerGame('madal-rhythm', function (api) {
    const W = 960;
    const H = 540;
    const HIT_Y = 445;
    const LANE_W = 116;
    const TRACK_X = (W - LANE_W * 4) / 2;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(canvas);

    let selectedTrack = 0;

    function renderTrackSelect() {
      if (!api.menuOptionsEl) return;
      api.menuOptionsEl.innerHTML = `
        <div style="text-align:left;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;margin-bottom:10px;">
          <div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--accent-gold);margin-bottom:8px;">SELECT ORIGINAL RHYTHM TRACK</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;" id="mr-tracks"></div>
        </div>
      `;
      const el = api.menuOptionsEl.querySelector('#mr-tracks');
      TRACKS.forEach((tr, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn btn-sm ' + (selectedTrack === i ? 'btn-primary' : 'btn-secondary');
        b.textContent = tr.name;
        b.onclick = () => { selectedTrack = i; renderTrackSelect(); };
        el.appendChild(b);
      });
    }
    renderTrackSelect();

    let rafId = 0, running = false, paused = false;
    let songStartAudioTime = 0;
    let pauseStartAudioTime = 0;
    let notes = [];
    let trackDuration = 0;
    let score = 0, combo = 0, maxCombo = 0;
    let hits = 0, totalJudged = 0;
    let lastRating = '';
    let ratingTimer = 0;
    let laneFlash = [0, 0, 0, 0];
    let nextMelodyStep = 0;

    function buildChart() {
      const tr = TRACKS[selectedTrack];
      const stepSec = 60 / tr.bpm / 2; // eighth-note
      notes = [];
      const leadIn = 2.0;
      for (let bar = 0; bar < tr.bars; bar++) {
        for (let s = 0; s < tr.pattern.length; s++) {
          let lane = tr.pattern[s];
          if (lane < 0) continue;
          // Add lively musical variation on alternate bars
          if (bar % 4 === 3 && s === 6) lane = (lane + 1) % 4;
          const time = leadIn + (bar * 8 + s) * stepSec;
          notes.push({ time, lane, hit: false, missed: false });
        }
      }
      trackDuration = leadIn + tr.bars * 8 * stepSec + 1.8;
      nextMelodyStep = 0;
    }

    function getSongTime() {
      return window.NepaliAudio.getCurrentTime() - songStartAudioTime;
    }

    function pressLane(laneIdx) {
      if (!running || paused) return;
      laneFlash[laneIdx] = 0.18;
      window.NepaliAudio.playMadal(LANES[laneIdx].stroke);
      const now = getSongTime();

      // Find closest unhit note in this lane
      let best = null, bestDiff = Infinity;
      for (const n of notes) {
        if (n.lane === laneIdx && !n.hit && !n.missed) {
          const diff = Math.abs(n.time - now);
          if (diff < bestDiff) { bestDiff = diff; best = n; }
        }
      }

      if (best && bestDiff <= 0.19) {
        best.hit = true;
        totalJudged++;
        hits++;
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        let pts = 50;
        if (bestDiff <= 0.065) { pts = 120; lastRating = 'PERFECT!'; }
        else if (bestDiff <= 0.12) { pts = 85; lastRating = 'GREAT'; }
        else { pts = 50; lastRating = 'GOOD'; }
        score += Math.round(pts * (1 + Math.min(2, combo * 0.04)));
        ratingTimer = 0.55;
        api.setScore(score);
      }
    }

    const onKeyDown = (e) => {
      if (e.repeat || !running || paused) return;
      const idx = LANES.findIndex((l) => l.key === e.code || l.alt === e.code);
      if (idx >= 0) pressLane(idx);
    };
    window.addEventListener('keydown', onKeyDown);

    // Direct canvas tap lanes
    const onPointerDown = (e) => {
      if (!running || paused) return;
      const r = canvas.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * W;
      const idx = Math.floor((mx - TRACK_X) / LANE_W);
      if (idx >= 0 && idx < 4) pressLane(idx);
    };
    canvas.addEventListener('pointerdown', onPointerDown);

    api.setTouchControls([
      { label: 'DHIN', side: 'left', accent: true, onDown: () => pressLane(0) },
      { label: 'TANG', side: 'left', onDown: () => pressLane(1) },
      { label: 'KHA', side: 'right', onDown: () => pressLane(2) },
      { label: 'NA', side: 'right', accent: true, onDown: () => pressLane(3) }
    ]);

    function updateAndRender() {
      const tr = TRACKS[selectedTrack];
      const songT = getSongTime();
      const stepSec = 60 / tr.bpm;

      // Schedule gentle procedural Bansuri backing melody on beats
      const currentBeat = Math.floor((songT - 2.0) / stepSec);
      if (currentBeat >= nextMelodyStep && currentBeat >= 0 && songT < trackDuration - 1.5) {
        nextMelodyStep = currentBeat + 1;
        const melIdx = (currentBeat * 2 + (currentBeat % 3)) % PENTA.length;
        window.NepaliAudio.playBansuri(PENTA[melIdx], stepSec * 0.72);
      }

      // Mark missed notes
      for (const n of notes) {
        if (!n.hit && !n.missed && songT - n.time > 0.2) {
          n.missed = true;
          totalJudged++;
          combo = 0;
          lastRating = 'MISS';
          ratingTimer = 0.45;
        }
      }

      const acc = totalJudged > 0 ? Math.round((hits / totalJudged) * 100) : 100;
      api.setHudExtra('Rhythm', `Combo x${combo} · Acc ${acc}%`);

      // Draw Stage
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#100E16');
      bg.addColorStop(1, '#1E1418');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Rhythm Highway
      ctx.fillStyle = '#0D0E13';
      ctx.fillRect(TRACK_X, 0, LANE_W * 4, H);

      LANES.forEach((l, i) => {
        const lx = TRACK_X + i * LANE_W;
        if (laneFlash[i] > 0) {
          laneFlash[i] = Math.max(0, laneFlash[i] - 0.016);
          ctx.fillStyle = l.col + '33';
          ctx.fillRect(lx, 0, LANE_W, H);
        }
        ctx.strokeStyle = 'rgba(255,255,255,0.1)';
        ctx.lineWidth = 2;
        ctx.strokeRect(lx, 0, LANE_W, H);

        // Target Receptor Pad
        ctx.fillStyle = '#181B23';
        ctx.strokeStyle = l.col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(lx + 12, HIT_Y - 18, LANE_W - 24, 36, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFF';
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${l.name} [${l.label}]`, lx + LANE_W / 2, HIT_Y + 5);
      });

      // Falling Notes
      const speedPx = 310 + selectedTrack * 45;
      notes.forEach((n) => {
        if (n.hit || n.missed) return;
        const dt = n.time - songT;
        const y = HIT_Y - dt * speedPx;
        if (y < -40 || y > H + 40) return;
        const lx = TRACK_X + n.lane * LANE_W;
        ctx.fillStyle = LANES[n.lane].col;
        ctx.beginPath();
        ctx.roundRect(lx + 16, y - 13, LANE_W - 32, 26, 8);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.5)';
        ctx.fillRect(lx + 24, y - 5, LANE_W - 48, 5);
      });

      // Progress Bar
      const pct = Math.max(0, Math.min(1, songT / trackDuration));
      ctx.fillStyle = '#1E222B';
      ctx.fillRect(0, 0, W, 6);
      ctx.fillStyle = '#FF5C1A';
      ctx.fillRect(0, 0, W * pct, 6);

      // Left / Right Combo & Rating Display
      ctx.textAlign = 'left';
      ctx.fillStyle = '#E5B55C';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(tr.name.toUpperCase(), 24, 42);
      ctx.fillStyle = '#FFF';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(`x${combo}`, 24, 88);
      ctx.font = '12px monospace';
      ctx.fillStyle = '#A7AFBE';
      ctx.fillText(`ACCURACY: ${acc}%`, 24, 112);

      if (ratingTimer > 0) {
        ratingTimer = Math.max(0, ratingTimer - 0.016);
        ctx.textAlign = 'center';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillStyle = lastRating === 'PERFECT!' ? '#E5B55C' : lastRating === 'MISS' ? '#EF4756' : '#24C17E';
        ctx.fillText(lastRating, W / 2, HIT_Y - 56);
        ctx.textAlign = 'left';
      }

      // Track finished
      if (songT >= trackDuration) {
        running = false;
        api.finishGame({
          score,
          won: acc >= 65,
          title: acc >= 85 ? 'Madal Virtuoso!' : 'Rhythm Track Complete!',
          subtitle: `${tr.name} finished with ${acc}% timing accuracy.`,
          summary: `Accuracy: <strong>${acc}%</strong> · Max Combo: <strong>${maxCombo}x</strong> · Notes Hit: <strong>${hits}/${notes.length}</strong>`,
          metrics: { accuracy: acc }
        });
      }
    }

    function loop() {
      if (!running) return;
      if (!paused) updateAndRender();
      if (running) rafId = requestAnimationFrame(loop);
    }

    buildChart();
    // Draw idle preview
    ctx.fillStyle = '#100E16';
    ctx.fillRect(0, 0, W, H);

    return {
      start() {
        window.NepaliAudio.ensureContext();
        score = 0; combo = 0; maxCombo = 0; hits = 0; totalJudged = 0;
        lastRating = ''; ratingTimer = 0;
        buildChart();
        songStartAudioTime = window.NepaliAudio.getCurrentTime();
        running = true;
        paused = false;
        api.setScore(0);
        rafId = requestAnimationFrame(loop);
      },
      pause() {
        paused = true;
        pauseStartAudioTime = window.NepaliAudio.getCurrentTime();
      },
      resume() {
        if (!running) return;
        songStartAudioTime += (window.NepaliAudio.getCurrentTime() - pauseStartAudioTime);
        paused = false;
      },
      restart() { cancelAnimationFrame(rafId); this.start(); },
      destroy() {
        running = false;
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        canvas.removeEventListener('pointerdown', onPointerDown);
      }
    };
  });
})();
