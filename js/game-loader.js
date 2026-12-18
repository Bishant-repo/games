/**
 * NEPALI ARCADE — Lazy Game Loader & Standardized Arcade Stage Controller
 * Mounts each game module with a consistent loading curtain, main menu,
 * live HUD, pause/resume, restart, instructions, game-over summary,
 * mobile touch controls, and leak-free teardown.
 */
(function (global) {
  'use strict';

  const registeredFactories = {};
  let activeInstance = null;

  function registerGame(gameId, factoryFn) {
    registeredFactories[gameId] = factoryFn;
  }

  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector('script[data-arcade-src="' + src + '"]')) {
        resolve();
        return;
      }
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.dataset.arcadeSrc = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Failed to load ' + src));
      document.head.appendChild(s);
    });
  }

  async function mountGame(gameId, shellEl) {
    const game = global.NepaliRegistry && global.NepaliRegistry.getGame(gameId);
    if (!game || !shellEl) return;

    // Cleanly destroy any previously active game instance
    if (activeInstance && typeof activeInstance.destroy === 'function') {
      try { activeInstance.destroy(); } catch (_) {}
      activeInstance = null;
    }

    const bestInit = global.NepaliPlayer ? global.NepaliPlayer.getBestScore(gameId) : 0;

    shellEl.innerHTML = `
      <div class="arcade-hud">
        <div class="hud-left">
          <span class="hud-game-title">${game.title}</span>
          <div class="hud-metrics">
            <div class="hud-pill"><span class="hud-pill-label">Score</span><span class="hud-pill-value" id="hud-score">0</span></div>
            <div class="hud-pill accent"><span class="hud-pill-label">Best</span><span class="hud-pill-value" id="hud-best">${bestInit}</span></div>
            <div class="hud-pill" id="hud-extra-wrap" style="display:none"><span class="hud-pill-label" id="hud-extra-label">Status</span><span class="hud-pill-value" id="hud-extra-value">—</span></div>
          </div>
        </div>
        <div class="hud-controls">
          <button type="button" class="hud-btn" id="hud-btn-help" title="Instructions">How to Play</button>
          <button type="button" class="hud-btn" id="hud-btn-sound" title="Toggle Sound">Sound: On</button>
          <button type="button" class="hud-btn" id="hud-btn-pause" title="Pause Game">Pause</button>
          <button type="button" class="hud-btn" id="hud-btn-restart" title="Restart Game">Restart</button>
          <button type="button" class="hud-btn" id="hud-btn-fullscreen" title="Fullscreen">Fullscreen</button>
          <a href="/games/" class="hud-btn" title="Return to Portal">Portal</a>
        </div>
      </div>

      <div class="arcade-viewport" id="arcade-viewport">
        <div class="arcade-stage-mount" id="arcade-stage-mount"></div>

        <!-- Loading Overlay -->
        <div class="stage-overlay" id="overlay-loading">
          <div class="overlay-card">
            <div class="overlay-kicker">${game.categoryLabel}</div>
            <h2 class="overlay-title">Loading ${game.title}</h2>
            <p class="overlay-desc">Preparing local assets and engine...</p>
            <div class="loader-track"><div class="loader-bar"></div></div>
          </div>
        </div>

        <!-- Main Menu Overlay -->
        <div class="stage-overlay hidden" id="overlay-menu">
          <div class="overlay-card">
            <img src="${game.cover}" alt="${game.title} artwork" class="overlay-cover">
            <div class="overlay-kicker">${game.categoryLabel} · ${game.genre}</div>
            <h2 class="overlay-title">${game.title}</h2>
            <p class="overlay-desc">${game.tagline}</p>
            <div id="menu-custom-options"></div>
            <div class="overlay-actions">
              <button type="button" class="btn btn-primary btn-lg" id="btn-start-game">Play Now</button>
              <button type="button" class="btn btn-secondary" id="btn-menu-help">Instructions</button>
            </div>
          </div>
        </div>

        <!-- Instructions Overlay -->
        <div class="stage-overlay hidden" id="overlay-help">
          <div class="overlay-card wide">
            <div class="overlay-kicker">Game Briefing</div>
            <h2 class="overlay-title">${game.title}</h2>
            <p class="overlay-desc">${game.description}</p>
            <div class="controls-list">
              <div class="control-box"><strong>Desktop Controls</strong><span>${game.controlsDesktop}</span></div>
              <div class="control-box"><strong>Mobile / Touch</strong><span>${game.controlsMobile}</span></div>
            </div>
            <p class="overlay-desc" style="margin-top:14px;color:var(--accent-gold);">Tip: ${game.tips}</p>
            <div class="overlay-actions" style="justify-content:flex-start;">
              <button type="button" class="btn btn-primary" id="btn-close-help">Got It</button>
            </div>
          </div>
        </div>

        <!-- Pause Overlay -->
        <div class="stage-overlay hidden" id="overlay-pause">
          <div class="overlay-card">
            <div class="overlay-kicker">Game Paused</div>
            <h2 class="overlay-title">${game.title}</h2>
            <p class="overlay-desc">Take a breath in the Himalayas. Your run is waiting.</p>
            <div class="overlay-actions">
              <button type="button" class="btn btn-primary" id="btn-resume-game">Resume</button>
              <button type="button" class="btn btn-secondary" id="btn-pause-restart">Restart</button>
              <a href="/games/" class="btn btn-ghost">Return to Portal</a>
            </div>
          </div>
        </div>

        <!-- Game Over / Victory Overlay -->
        <div class="stage-overlay hidden" id="overlay-gameover">
          <div class="overlay-card">
            <div id="go-record-badge" class="new-record-banner" style="display:none;">New Local Record!</div>
            <div class="overlay-kicker" id="go-kicker">Session Complete</div>
            <h2 class="overlay-title" id="go-title">Game Over</h2>
            <p class="overlay-desc" id="go-subtitle">Great effort! Check your stats below.</p>
            <div class="overlay-score-grid">
              <div class="overlay-stat"><div class="overlay-stat-num" id="go-score">0</div><div class="overlay-stat-lbl">Score</div></div>
              <div class="overlay-stat"><div class="overlay-stat-num" id="go-best">0</div><div class="overlay-stat-lbl">Local Best</div></div>
              <div class="overlay-stat"><div class="overlay-stat-num" id="go-xp">+0 XP</div><div class="overlay-stat-lbl">XP Earned</div></div>
            </div>
            <div id="go-extra-summary" style="font-size:0.84rem;color:var(--text-secondary);"></div>
            <div class="overlay-actions">
              <button type="button" class="btn btn-primary" id="btn-play-again">Play Again</button>
              <button type="button" class="btn btn-secondary" id="btn-back-menu">Game Menu</button>
              <a href="/games/" class="btn btn-ghost">All Games</a>
            </div>
          </div>
        </div>
      </div>

      <div class="touch-controls-bar" id="touch-controls-bar" aria-label="Touch controls"></div>
    `;

    const mountEl = shellEl.querySelector('#arcade-stage-mount');
    const touchBarEl = shellEl.querySelector('#touch-controls-bar');
    const scoreEl = shellEl.querySelector('#hud-score');
    const bestEl = shellEl.querySelector('#hud-best');
    const extraWrap = shellEl.querySelector('#hud-extra-wrap');
    const extraLabel = shellEl.querySelector('#hud-extra-label');
    const extraValue = shellEl.querySelector('#hud-extra-value');
    const soundBtn = shellEl.querySelector('#hud-btn-sound');

    const overlays = {
      loading: shellEl.querySelector('#overlay-loading'),
      menu: shellEl.querySelector('#overlay-menu'),
      help: shellEl.querySelector('#overlay-help'),
      pause: shellEl.querySelector('#overlay-pause'),
      gameover: shellEl.querySelector('#overlay-gameover')
    };

    let state = 'loading'; // loading | menu | playing | paused | gameover
    let prevHelpState = 'menu';
    let runStartTime = 0;
    let currentScore = 0;
    let engine = null;
    const cleanupFns = [];

    function showOverlay(name) {
      Object.keys(overlays).forEach((k) => {
        overlays[k].classList.toggle('hidden', k !== name);
      });
    }

    function syncSoundBtn() {
      const muted = global.NepaliAudio ? global.NepaliAudio.isMuted() : false;
      soundBtn.textContent = muted ? 'Sound: Off' : 'Sound: On';
      soundBtn.classList.toggle('active', muted);
    }
    syncSoundBtn();

    const onMuteChange = () => syncSoundBtn();
    global.addEventListener('nepali-arcade:mute-change', onMuteChange);
    cleanupFns.push(() => global.removeEventListener('nepali-arcade:mute-change', onMuteChange));

    // Prevent accidental scroll with Space / Arrow keys while actively playing
    const onKeyDownGlobal = (e) => {
      if (state === 'playing' || state === 'paused') {
        if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
          const tag = (e.target && e.target.tagName) || '';
          if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
            e.preventDefault();
          }
        }
        if (e.code === 'KeyP' || e.code === 'Escape') {
          if (state === 'playing') pauseGame();
          else if (state === 'paused') resumeGame();
        }
      }
    };
    global.addEventListener('keydown', onKeyDownGlobal, { passive: false });
    cleanupFns.push(() => global.removeEventListener('keydown', onKeyDownGlobal));

    const api = {
      game,
      mountEl,
      touchBarEl,
      menuOptionsEl: shellEl.querySelector('#menu-custom-options'),
      setScore(val) {
        currentScore = Math.max(0, Math.round(val || 0));
        scoreEl.textContent = currentScore.toLocaleString();
        const best = Math.max(currentScore, global.NepaliPlayer ? global.NepaliPlayer.getBestScore(gameId) : 0);
        bestEl.textContent = best.toLocaleString();
      },
      setHudExtra(label, value) {
        if (!label) {
          extraWrap.style.display = 'none';
          return;
        }
        extraWrap.style.display = 'inline-flex';
        extraLabel.textContent = label;
        extraValue.textContent = value;
      },
      setTouchControls(buttons, alwaysShowOnDesktop = false) {
        if (!buttons || !buttons.length) {
          touchBarEl.className = 'touch-controls-bar';
          touchBarEl.innerHTML = '';
          return;
        }
        touchBarEl.className = 'touch-controls-bar ' + (alwaysShowOnDesktop ? 'visible' : 'auto-mobile');
        touchBarEl.innerHTML = '';
        const leftGroup = document.createElement('div');
        leftGroup.className = 'touch-group';
        const rightGroup = document.createElement('div');
        rightGroup.className = 'touch-group';

        buttons.forEach((b) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'touch-btn' + (b.accent ? ' accent' : '');
          btn.textContent = b.label;
          const down = (e) => {
            e.preventDefault();
            btn.classList.add('pressed');
            if (b.onDown) b.onDown();
          };
          const up = (e) => {
            e.preventDefault();
            btn.classList.remove('pressed');
            if (b.onUp) b.onUp();
          };
          btn.addEventListener('pointerdown', down);
          btn.addEventListener('pointerup', up);
          btn.addEventListener('pointercancel', up);
          btn.addEventListener('pointerleave', up);
          if (b.side === 'right') rightGroup.appendChild(btn);
          else leftGroup.appendChild(btn);
        });
        touchBarEl.appendChild(leftGroup);
        touchBarEl.appendChild(rightGroup);
      },
      isPlaying() {
        return state === 'playing';
      },
      isPaused() {
        return state === 'paused';
      },
      finishGame({ score = currentScore, won = false, title = null, subtitle = null, summary = '', metrics = {} } = {}) {
        if (state === 'gameover') return;
        state = 'gameover';
        currentScore = Math.max(0, Math.round(score || 0));
        scoreEl.textContent = currentScore.toLocaleString();
        const durationSec = Math.max(1, Math.round((Date.now() - runStartTime) / 1000));
        const res = global.NepaliPlayer
          ? global.NepaliPlayer.recordRun({ gameId, score: currentScore, durationSec, won, metrics })
          : { score: currentScore, bestScore: currentScore, isNewRecord: false, earnedXp: 0 };

        bestEl.textContent = res.bestScore.toLocaleString();
        shellEl.querySelector('#go-record-badge').style.display = res.isNewRecord ? 'inline-block' : 'none';
        shellEl.querySelector('#go-kicker').textContent = won ? 'Victory' : 'Session Complete';
        shellEl.querySelector('#go-title').textContent = title || (won ? 'Challenge Complete!' : 'Run Finished');
        shellEl.querySelector('#go-subtitle').textContent = subtitle || (won ? 'Outstanding performance across Nepal.' : 'Every run sharpens your skill. Ready for another?');
        shellEl.querySelector('#go-score').textContent = res.score.toLocaleString();
        shellEl.querySelector('#go-best').textContent = res.bestScore.toLocaleString();
        shellEl.querySelector('#go-xp').textContent = '+' + res.earnedXp + ' XP';
        shellEl.querySelector('#go-extra-summary').innerHTML = summary || '';

        if (global.NepaliAudio) {
          if (won) global.NepaliAudio.sfx.success();
          else global.NepaliAudio.sfx.gameOver();
        }
        showOverlay('gameover');
      }
    };

    function startGame() {
      if (global.NepaliAudio) {
        global.NepaliAudio.ensureContext();
        global.NepaliAudio.sfx.click();
      }
      if (global.NepaliPlayer) global.NepaliPlayer.markRecentlyPlayed(gameId);
      currentScore = 0;
      scoreEl.textContent = '0';
      runStartTime = Date.now();
      state = 'playing';
      showOverlay(null);
      if (engine && typeof engine.start === 'function') {
        engine.start();
      }
    }

    function pauseGame() {
      if (state !== 'playing') return;
      state = 'paused';
      if (engine && typeof engine.pause === 'function') engine.pause();
      showOverlay('pause');
    }

    function resumeGame() {
      if (state !== 'paused') return;
      state = 'playing';
      showOverlay(null);
      if (engine && typeof engine.resume === 'function') engine.resume();
    }

    function restartGame() {
      if (global.NepaliAudio) global.NepaliAudio.sfx.click();
      currentScore = 0;
      scoreEl.textContent = '0';
      runStartTime = Date.now();
      state = 'playing';
      showOverlay(null);
      if (engine && typeof engine.restart === 'function') engine.restart();
      else if (engine && typeof engine.start === 'function') engine.start();
    }

    shellEl.querySelector('#btn-start-game').addEventListener('click', startGame);
    shellEl.querySelector('#btn-resume-game').addEventListener('click', resumeGame);
    shellEl.querySelector('#btn-pause-restart').addEventListener('click', restartGame);
    shellEl.querySelector('#btn-play-again').addEventListener('click', restartGame);
    shellEl.querySelector('#btn-back-menu').addEventListener('click', () => {
      state = 'menu';
      if (engine && typeof engine.pause === 'function') engine.pause();
      showOverlay('menu');
    });

    shellEl.querySelector('#hud-btn-pause').addEventListener('click', () => {
      if (state === 'playing') pauseGame();
      else if (state === 'paused') resumeGame();
    });
    shellEl.querySelector('#hud-btn-restart').addEventListener('click', () => {
      if (state === 'playing' || state === 'paused' || state === 'gameover') restartGame();
      else startGame();
    });
    soundBtn.addEventListener('click', () => {
      if (global.NepaliAudio) {
        global.NepaliAudio.ensureContext();
        global.NepaliAudio.toggleMute();
      }
    });
    shellEl.querySelector('#hud-btn-fullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        if (shellEl.requestFullscreen) shellEl.requestFullscreen().catch(() => {});
      } else {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      }
    });

    const openHelp = () => {
      if (state === 'playing') pauseGame();
      prevHelpState = state;
      showOverlay('help');
    };
    shellEl.querySelector('#hud-btn-help').addEventListener('click', openHelp);
    shellEl.querySelector('#btn-menu-help').addEventListener('click', openHelp);
    shellEl.querySelector('#btn-close-help').addEventListener('click', () => {
      if (prevHelpState === 'paused') showOverlay('pause');
      else if (prevHelpState === 'gameover') showOverlay('gameover');
      else showOverlay('menu');
    });

    // Lazy-load dependencies (Phaser only when needed!) and game script
    try {
      if (game.requiresPhaser && !global.Phaser) {
        await loadScriptOnce('/assets/vendor/phaser.min.js');
      }
      if (!registeredFactories[gameId]) {
        await loadScriptOnce(game.script);
      }
      const factory = registeredFactories[gameId];
      if (!factory) throw new Error('Game module did not register: ' + gameId);
      engine = factory(api);
      state = 'menu';
      showOverlay('menu');
    } catch (err) {
      console.error('[NepaliArcadeLoader]', err);
      shellEl.querySelector('#overlay-loading .overlay-title').textContent = 'Unable to Load Game';
      shellEl.querySelector('#overlay-loading .overlay-desc').textContent = String(err.message || err);
    }

    activeInstance = {
      destroy() {
        cleanupFns.forEach((fn) => fn());
        if (engine && typeof engine.destroy === 'function') {
          engine.destroy();
        }
      }
    };

    // Clean up on page unload
    global.addEventListener('beforeunload', () => {
      if (activeInstance) activeInstance.destroy();
    }, { once: true });
  }

  global.NepaliGameLoader = {
    registerGame,
    mountGame
  };
})(window);
