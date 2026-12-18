/**
 * NEPALI ARCADE — Procedural Web Audio Engine
 * Zero external audio files required. Synthesizes Nepali percussion (Madal),
 * Himalayan singing bowl resonance, Bansuri pentatonic notes, and crisp arcade SFX.
 */
(function (global) {
  'use strict';

  const AudioCtx = global.AudioContext || global.webkitAudioContext;
  let ctx = null;
  let muted = false;

  try {
    muted = Boolean(global.NepaliStorage && global.NepaliStorage.get('audio_muted', false));
  } catch (_) {
    muted = false;
  }

  function ensureContext() {
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function isMuted() {
    return muted;
  }

  function setMuted(val) {
    muted = Boolean(val);
    if (global.NepaliStorage) {
      global.NepaliStorage.set('audio_muted', muted);
    }
    global.dispatchEvent(new CustomEvent('nepali-arcade:mute-change', { detail: { muted } }));
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  function getCurrentTime() {
    const c = ensureContext();
    return c ? c.currentTime : performance.now() / 1000;
  }

  function playTone(freq, duration = 0.14, type = 'sine', gainVal = 0.18, startTime = null, endFreq = null) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = startTime !== null ? startTime : c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration = 0.15, filterFreq = 1200, gainVal = 0.15, startTime = null, q = 1) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const now = startTime !== null ? startTime : c.currentTime;
    const bufferSize = Math.max(1, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  // Authentic Nepali Madal percussion synthesis (4 traditional strokes)
  function playMadal(stroke = 'dhin', when = null) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const t = when !== null ? when : c.currentTime;
    if (stroke === 'dhin') {
      // Resonant open bass head
      playTone(155, 0.24, 'triangle', 0.34, t, 88);
      playTone(310, 0.09, 'sine', 0.14, t, 220);
      playNoise(0.04, 650, 0.08, t, 2);
    } else if (stroke === 'tang') {
      // Crisp high treble head
      playTone(430, 0.16, 'triangle', 0.24, t, 310);
      playTone(860, 0.08, 'sine', 0.12, t, 640);
      playNoise(0.045, 2100, 0.12, t, 2.5);
    } else if (stroke === 'kha') {
      // Muted bass slap
      playTone(125, 0.09, 'sine', 0.26, t, 65);
      playNoise(0.06, 900, 0.18, t, 1.5);
    } else {
      // 'na' — bright rim ring
      playTone(540, 0.19, 'sine', 0.22, t, 495);
      playTone(1080, 0.1, 'triangle', 0.09, t, 980);
    }
  }

  // Bansuri bamboo flute note (Nepali Pahadi pentatonic scale)
  function playBansuri(freq = 523.25, duration = 0.28, when = null) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const t = when !== null ? when : c.currentTime;
    playTone(freq, duration, 'sine', 0.11, t);
    playTone(freq * 2, duration * 0.7, 'sine', 0.03, t);
    playNoise(Math.min(0.1, duration * 0.4), freq * 2.2, 0.025, t, 4);
  }

  // Himalayan Singing Bowl chime (for achievements & victories)
  function playSingingBowl(baseFreq = 440, when = null) {
    if (muted) return;
    const c = ensureContext();
    if (!c) return;
    const t = when !== null ? when : c.currentTime;
    playTone(baseFreq, 0.9, 'sine', 0.16, t);
    playTone(baseFreq * 2.756, 0.65, 'sine', 0.06, t);
    playTone(baseFreq * 1.004, 0.85, 'sine', 0.08, t);
  }

  const sfx = {
    click: () => playTone(620, 0.05, 'triangle', 0.08, null, 480),
    jump: () => playTone(260, 0.14, 'triangle', 0.18, null, 580),
    slide: () => playNoise(0.14, 700, 0.14, null, 1.2),
    coin: () => {
      const t = getCurrentTime();
      playTone(880, 0.08, 'sine', 0.14, t);
      playTone(1320, 0.14, 'sine', 0.16, t + 0.06);
    },
    hit: () => {
      playTone(140, 0.22, 'sawtooth', 0.22, null, 45);
      playNoise(0.16, 420, 0.2, null, 1);
    },
    splash: () => playNoise(0.24, 1100, 0.18, null, 0.9),
    sizzle: () => playNoise(0.28, 3600, 0.12, null, 2.2),
    woodClack: (intensity = 1) => {
      const v = Math.min(0.28, Math.max(0.04, 0.22 * intensity));
      playTone(980, 0.045, 'triangle', v, null, 420);
      playNoise(0.03, 1800, v * 0.6, null, 2);
    },
    pocket: () => {
      const t = getCurrentTime();
      playTone(360, 0.1, 'triangle', 0.2, t, 220);
      playTone(540, 0.16, 'sine', 0.15, t + 0.07);
    },
    windCut: () => {
      playNoise(0.18, 2200, 0.14, null, 2.5);
      playTone(760, 0.12, 'triangle', 0.12, null, 320);
    },
    lampLight: () => {
      const t = getCurrentTime();
      playTone(523.25, 0.2, 'sine', 0.12, t);
      playTone(783.99, 0.28, 'sine', 0.14, t + 0.06);
    },
    step: () => playTone(180, 0.04, 'triangle', 0.06, null, 110),
    success: () => {
      const t = getCurrentTime();
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        playTone(f, 0.18, 'triangle', 0.14, t + idx * 0.07);
      });
    },
    achievement: () => {
      const t = getCurrentTime();
      playSingingBowl(523.25, t);
      playTone(659.25, 0.45, 'sine', 0.12, t + 0.1);
      playTone(783.99, 0.55, 'sine', 0.12, t + 0.2);
    },
    gameOver: () => {
      const t = getCurrentTime();
      [392, 349.23, 311.13, 261.63].forEach((f, idx) => {
        playTone(f, 0.24, 'triangle', 0.14, t + idx * 0.11);
      });
    }
  };

  global.NepaliAudio = {
    ensureContext,
    isMuted,
    setMuted,
    toggleMute,
    getCurrentTime,
    playTone,
    playNoise,
    playMadal,
    playBansuri,
    playSingingBowl,
    sfx
  };
})(window);
