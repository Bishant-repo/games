/**
 * GAME 14: BAGH-CHAL ARENA
 * Faithful implementation of Nepal's traditional strategic board game:
 * - Accurate 5x5 board with orthogonal + alternating diagonal lines
 * - 4 Tigers vs 20 Goats (Phase 1 placement, Phase 2 movement)
 * - Tiger jump-captures, win detection (5 captured vs all tigers trapped)
 * - Minimax + Alpha-Beta Pruning AI (3 difficulty levels) & 2-Player Local mode
 * - Move History, Undo, and built-in Interactive Rules Tutorial
 */
(function () {
  'use strict';

  // Build exact 25-node adjacency list (0..24, row = Math.floor(i/5), col = i%5)
  function buildGraph() {
    const adj = Array.from({ length: 25 }, () => []);
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const idx = r * 5 + c;
        const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
        // In authentic Bagh-Chal, diagonals exist only at intersections where (r + c) is even
        if ((r + c) % 2 === 0) {
          dirs.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
        }
        dirs.forEach(([dr, dc]) => {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nr < 5 && nc >= 0 && nc < 5) {
            adj[idx].push(nr * 5 + nc);
          }
        });
      }
    }
    return adj;
  }

  const ADJ = buildGraph();

  function getJumpLanding(from, over) {
    const r1 = Math.floor(from / 5), c1 = from % 5;
    const r2 = Math.floor(over / 5), c2 = over % 5;
    const r3 = r2 + (r2 - r1);
    const c3 = c2 + (c2 - c1);
    if (r3 < 0 || r3 >= 5 || c3 < 0 || c3 >= 5) return -1;
    const land = r3 * 5 + c3;
    return ADJ[over].includes(land) ? land : -1;
  }

  function cloneState(st) {
    return {
      board: st.board.slice(),
      turn: st.turn, // 'G' | 'T'
      goatsToPlace: st.goatsToPlace,
      captured: st.captured
    };
  }

  function getLegalMoves(st, side = st.turn) {
    const moves = [];
    if (side === 'G') {
      if (st.goatsToPlace > 0) {
        for (let i = 0; i < 25; i++) {
          if (st.board[i] === null) moves.push({ type: 'place', to: i });
        }
      } else {
        for (let i = 0; i < 25; i++) {
          if (st.board[i] === 'G') {
            for (const n of ADJ[i]) {
              if (st.board[n] === null) moves.push({ type: 'move', from: i, to: n });
            }
          }
        }
      }
    } else {
      for (let i = 0; i < 25; i++) {
        if (st.board[i] === 'T') {
          for (const n of ADJ[i]) {
            if (st.board[n] === null) {
              moves.push({ type: 'move', from: i, to: n });
            } else if (st.board[n] === 'G') {
              const land = getJumpLanding(i, n);
              if (land >= 0 && st.board[land] === null) {
                moves.push({ type: 'capture', from: i, over: n, to: land });
              }
            }
          }
        }
      }
    }
    return moves;
  }

  function applyMove(st, move) {
    const next = cloneState(st);
    if (move.type === 'place') {
      next.board[move.to] = 'G';
      next.goatsToPlace--;
    } else if (move.type === 'move') {
      next.board[move.to] = next.board[move.from];
      next.board[move.from] = null;
    } else if (move.type === 'capture') {
      next.board[move.to] = 'T';
      next.board[move.from] = null;
      next.board[move.over] = null;
      next.captured++;
    }
    next.turn = st.turn === 'G' ? 'T' : 'G';
    return next;
  }

  function checkWinner(st) {
    if (st.captured >= 5) return 'T';
    const tigerMoves = getLegalMoves(st, 'T');
    if (tigerMoves.length === 0) return 'G';
    if (st.turn === 'G' && getLegalMoves(st, 'G').length === 0) return 'T';
    return null;
  }

  function evaluateState(st) {
    const win = checkWinner(st);
    if (win === 'T') return 10000;
    if (win === 'G') return -10000;
    const tigerMoves = getLegalMoves(st, 'T');
    let mobileTigers = 0;
    let captureThreats = 0;
    for (let i = 0; i < 25; i++) {
      if (st.board[i] === 'T') {
        const tm = tigerMoves.filter((m) => m.from === i);
        if (tm.length > 0) mobileTigers++;
        captureThreats += tm.filter((m) => m.type === 'capture').length;
      }
    }
    return st.captured * 260 + mobileTigers * 42 + tigerMoves.length * 10 + captureThreats * 55;
  }

  function minimax(st, depth, alpha, beta, maximizingTiger) {
    const winner = checkWinner(st);
    if (depth === 0 || winner) return { score: evaluateState(st) };
    const moves = getLegalMoves(st);
    if (!moves.length) return { score: evaluateState(st) };
    // Order captures first for faster alpha-beta cutoffs
    moves.sort((a, b) => (b.type === 'capture' ? 1 : 0) - (a.type === 'capture' ? 1 : 0));

    let bestMove = moves[0];
    if (maximizingTiger) {
      let maxEval = -Infinity;
      for (const m of moves) {
        const res = minimax(applyMove(st, m), depth - 1, alpha, beta, false).score;
        if (res > maxEval) { maxEval = res; bestMove = m; }
        alpha = Math.max(alpha, res);
        if (beta <= alpha) break;
      }
      return { score: maxEval, move: bestMove };
    } else {
      let minEval = Infinity;
      for (const m of moves) {
        const res = minimax(applyMove(st, m), depth - 1, alpha, beta, true).score;
        if (res < minEval) { minEval = res; bestMove = m; }
        beta = Math.min(beta, res);
        if (beta <= alpha) break;
      }
      return { score: minEval, move: bestMove };
    }
  }

  function coordLabel(i) {
    return 'ABCDE'[i % 5] + (Math.floor(i / 5) + 1);
  }

  window.NepaliGameLoader.registerGame('bagh-chal', function (api) {
    let config = { mode: 'ai', playerSide: 'G', difficulty: 'medium' };

    function renderMenuOptions() {
      if (!api.menuOptionsEl) return;
      api.menuOptionsEl.innerHTML = `
        <div style="text-align:left;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;margin-bottom:10px;display:grid;gap:8px;">
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
            <span style="font-size:0.75rem;color:var(--text-muted);min-width:74px;">MODE:</span>
            <button type="button" class="btn btn-sm ${config.mode === 'ai' ? 'btn-primary' : 'btn-secondary'}" data-m="ai">vs AI</button>
            <button type="button" class="btn btn-sm ${config.mode === '2p' ? 'btn-primary' : 'btn-secondary'}" data-m="2p">2P Local</button>
          </div>
          ${config.mode === 'ai' ? `
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
            <span style="font-size:0.75rem;color:var(--text-muted);min-width:74px;">PLAY AS:</span>
            <button type="button" class="btn btn-sm ${config.playerSide === 'G' ? 'btn-primary' : 'btn-secondary'}" data-s="G">Goats (20)</button>
            <button type="button" class="btn btn-sm ${config.playerSide === 'T' ? 'btn-primary' : 'btn-secondary'}" data-s="T">Tigers (4)</button>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
            <span style="font-size:0.75rem;color:var(--text-muted);min-width:74px;">AI SKILL:</span>
            <button type="button" class="btn btn-sm ${config.difficulty === 'easy' ? 'btn-primary' : 'btn-secondary'}" data-d="easy">Beginner</button>
            <button type="button" class="btn btn-sm ${config.difficulty === 'medium' ? 'btn-primary' : 'btn-secondary'}" data-d="medium">Intermediate</button>
            <button type="button" class="btn btn-sm ${config.difficulty === 'hard' ? 'btn-primary' : 'btn-secondary'}" data-d="hard">Master</button>
          </div>` : ''}
        </div>
      `;
      api.menuOptionsEl.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { config.mode = b.dataset.m; renderMenuOptions(); }; });
      api.menuOptionsEl.querySelectorAll('[data-s]').forEach((b) => { b.onclick = () => { config.playerSide = b.dataset.s; renderMenuOptions(); }; });
      api.menuOptionsEl.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => { config.difficulty = b.dataset.d; renderMenuOptions(); }; });
    }
    renderMenuOptions();

    const wrap = document.createElement('div');
    wrap.style.cssText = 'width:100%;height:100%;display:grid;grid-template-columns:1.25fr 0.75fr;gap:12px;padding:12px;background:#0D0F14;align-items:center;';
    const canvas = document.createElement('canvas');
    canvas.width = 520;
    canvas.height = 520;
    canvas.style.cssText = 'width:100%;max-height:100%;aspect-ratio:1/1;cursor:pointer;';
    const sidePanel = document.createElement('div');
    sidePanel.style.cssText = 'height:100%;display:flex;flex-direction:column;gap:10px;overflow-y:auto;padding:4px;';
    wrap.appendChild(canvas);
    wrap.appendChild(sidePanel);
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(wrap);
    const ctx = canvas.getContext('2d');

    let st = null;
    let history = [];
    let moveLog = [];
    let selected = -1;
    let aiTimeout = 0;
    let running = false;
    let paused = false;
    let showRules = false;

    function initialState() {
      const board = Array(25).fill(null);
      board[0] = 'T'; board[4] = 'T'; board[20] = 'T'; board[24] = 'T';
      return { board, turn: 'G', goatsToPlace: 20, captured: 0 };
    }

    function nodePos(idx) {
      const pad = 62;
      const step = (520 - pad * 2) / 4;
      return { x: pad + (idx % 5) * step, y: pad + Math.floor(idx / 5) * step };
    }

    function startNew() {
      clearTimeout(aiTimeout);
      st = initialState();
      history = [];
      moveLog = [];
      selected = -1;
      running = true;
      paused = false;
      api.setScore(0);
      renderAll();
      maybeTriggerAI();
    }

    function executeMove(move) {
      history.push(cloneState(st));
      const actor = st.turn === 'G' ? 'Goat' : 'Tiger';
      const txt = move.type === 'place'
        ? `${actor} placed at ${coordLabel(move.to)}`
        : move.type === 'capture'
          ? `Tiger jumped ${coordLabel(move.from)} -> ${coordLabel(move.to)} (Captured!)`
          : `${actor} ${coordLabel(move.from)} -> ${coordLabel(move.to)}`;
      moveLog.unshift(txt);
      st = applyMove(st, move);
      selected = -1;
      if (move.type === 'capture') window.NepaliAudio.sfx.hit();
      else window.NepaliAudio.sfx.woodClack(0.9);

      const scoreNow = config.playerSide === 'T'
        ? st.captured * 200 + moveLog.length * 10
        : (20 - st.goatsToPlace) * 25 + (5 - st.captured) * 60;
      api.setScore(scoreNow);

      const winner = checkWinner(st);
      renderAll();
      if (winner) {
        running = false;
        const playerWon = config.mode === '2p' ? true : winner === config.playerSide;
        const finalScore = playerWon ? 1000 + (config.difficulty === 'hard' ? 400 : config.difficulty === 'medium' ? 200 : 0) : scoreNow;
        api.finishGame({
          score: finalScore,
          won: playerWon,
          title: winner === 'T' ? 'Tigers Triumph!' : 'Goats Trap All Tigers!',
          subtitle: winner === 'T' ? 'Five goats were captured on the board.' : 'Every tiger is completely surrounded with zero legal moves!',
          summary: `Total Moves: <strong>${moveLog.length}</strong> · Goats Captured: <strong>${st.captured}/5</strong>`
        });
        return;
      }
      maybeTriggerAI();
    }

    function maybeTriggerAI() {
      if (!running || paused || config.mode !== 'ai') return;
      if (st.turn === config.playerSide) return;
      aiTimeout = setTimeout(() => {
        if (!running || paused) return;
        const moves = getLegalMoves(st);
        if (!moves.length) return;
        let chosen = moves[0];
        if (config.difficulty === 'easy') {
          const caps = moves.filter((m) => m.type === 'capture');
          chosen = (caps.length && Math.random() < 0.7)
            ? caps[Math.floor(Math.random() * caps.length)]
            : moves[Math.floor(Math.random() * moves.length)];
        } else {
          const depth = config.difficulty === 'hard' ? 3 : 2;
          const res = minimax(st, depth, -Infinity, Infinity, st.turn === 'T');
          chosen = res.move || moves[0];
        }
        executeMove(chosen);
      }, 360);
    }

    function undoMove() {
      if (!running || paused || !history.length) return;
      clearTimeout(aiTimeout);
      const steps = config.mode === 'ai' && history.length >= 2 && st.turn === config.playerSide ? 2 : 1;
      for (let i = 0; i < steps && history.length; i++) {
        st = history.pop();
        moveLog.shift();
      }
      selected = -1;
      window.NepaliAudio.sfx.click();
      renderAll();
    }

    function handleBoardClick(e) {
      if (!running || paused) return;
      if (config.mode === 'ai' && st.turn !== config.playerSide) return;
      const rect = canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * 520;
      const my = ((e.clientY - rect.top) / rect.height) * 520;

      let closest = -1, minDist = 34;
      for (let i = 0; i < 25; i++) {
        const p = nodePos(i);
        const d = Math.hypot(mx - p.x, my - p.y);
        if (d < minDist) { minDist = d; closest = i; }
      }
      if (closest < 0) return;

      const moves = getLegalMoves(st);
      if (st.turn === 'G' && st.goatsToPlace > 0) {
        const place = moves.find((m) => m.type === 'place' && m.to === closest);
        if (place) executeMove(place);
        return;
      }

      if (selected >= 0) {
        const matching = moves.find((m) => m.from === selected && m.to === closest);
        if (matching) {
          executeMove(matching);
          return;
        }
      }
      if (st.board[closest] === st.turn) {
        selected = selected === closest ? -1 : closest;
        window.NepaliAudio.sfx.click();
        renderBoard();
      }
    }
    canvas.addEventListener('pointerdown', handleBoardClick);

    const onKeyDown = (e) => {
      if (!running || paused) return;
      if (e.code === 'KeyU') undoMove();
      if (e.code === 'KeyR') { showRules = !showRules; renderSidePanel(); }
    };
    window.addEventListener('keydown', onKeyDown);

    function renderBoard() {
      ctx.fillStyle = '#18120E';
      ctx.fillRect(0, 0, 520, 520);
      // Carved Brass Border
      ctx.strokeStyle = '#C99A5B';
      ctx.lineWidth = 4;
      ctx.strokeRect(20, 20, 480, 480);

      // Draw exact edges
      ctx.strokeStyle = '#8F6A3B';
      ctx.lineWidth = 3;
      for (let i = 0; i < 25; i++) {
        const p1 = nodePos(i);
        for (const n of ADJ[i]) {
          if (n > i) {
            const p2 = nodePos(n);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Highlight legal targets for selected piece (or empty spots during goat placement)
      const moves = st ? getLegalMoves(st) : [];
      const targets = new Set();
      if (st && (config.mode === '2p' || st.turn === config.playerSide)) {
        if (st.turn === 'G' && st.goatsToPlace > 0) {
          moves.forEach((m) => targets.add(m.to));
        } else if (selected >= 0) {
          moves.filter((m) => m.from === selected).forEach((m) => targets.add(m.to));
        }
      }

      for (let i = 0; i < 25; i++) {
        const p = nodePos(i);
        // Intersection dot
        ctx.fillStyle = '#4A3622';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fill();

        if (targets.has(i)) {
          ctx.fillStyle = 'rgba(255, 92, 26, 0.25)';
          ctx.strokeStyle = '#FF5C1A';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        const piece = st && st.board[i];
        if (piece === 'T') {
          ctx.fillStyle = '#FF5C1A';
          ctx.strokeStyle = selected === i ? '#FFFFFF' : '#FFE1A6';
          ctx.lineWidth = selected === i ? 4 : 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Tiger emblem silhouette
          ctx.fillStyle = '#1E0E06';
          ctx.beginPath();
          ctx.moveTo(p.x - 9, p.y - 4);
          ctx.lineTo(p.x - 5, p.y - 12);
          ctx.lineTo(p.x, p.y - 6);
          ctx.lineTo(p.x + 5, p.y - 12);
          ctx.lineTo(p.x + 9, p.y - 4);
          ctx.lineTo(p.x + 6, p.y + 8);
          ctx.lineTo(p.x, p.y + 11);
          ctx.lineTo(p.x - 6, p.y + 8);
          ctx.closePath();
          ctx.fill();
        } else if (piece === 'G') {
          ctx.fillStyle = '#F5ECD8';
          ctx.strokeStyle = selected === i ? '#FF5C1A' : '#A68A60';
          ctx.lineWidth = selected === i ? 4 : 2.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#3B2B1E';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function renderSidePanel() {
      if (!st) return;
      const turnLabel = st.turn === 'G' ? 'GOATS TURN' : 'TIGERS TURN';
      api.setHudExtra('Board', `${turnLabel} · Captured ${st.captured}/5`);
      sidePanel.innerHTML = `
        <div class="sim-panel">
          <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-gold);">${turnLabel}</div>
          <div style="font-size:0.86rem;margin-top:4px;color:var(--text-secondary);">
            ${st.turn === 'G' && st.goatsToPlace > 0 ? 'Tap any highlighted node to place a Goat.' : 'Select your piece, then tap a highlighted destination.'}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px;font-family:var(--font-mono);font-size:0.78rem;">
            <div style="background:#0B0C10;padding:8px;border-radius:6px;">Goats Left<br><strong style="color:#FFF;font-size:1rem;">${st.goatsToPlace}</strong></div>
            <div style="background:#0B0C10;padding:8px;border-radius:6px;">Captured<br><strong style="color:#FF5C1A;font-size:1rem;">${st.captured} / 5</strong></div>
          </div>
          <div style="display:flex;gap:8px;margin-top:10px;">
            <button type="button" class="btn btn-secondary btn-sm" id="bc-undo">Undo (U)</button>
            <button type="button" class="btn btn-ghost btn-sm" id="bc-rules">${showRules ? 'Hide Rules' : 'Rules (R)'}</button>
          </div>
        </div>
        ${showRules ? `
        <div class="sim-panel" style="font-size:0.78rem;color:var(--text-secondary);line-height:1.45;">
          <strong style="color:var(--accent-gold);">Bagh-Chal Rules:</strong><br>
          1. Goats move first, placing all 20 goats onto empty intersections one by one.<br>
          2. Once all 20 goats are placed, Goats may move 1 step along lines.<br>
          3. Tigers move 1 step OR jump over an adjacent Goat into an empty spot directly behind it to capture.<br>
          4. <strong>Tigers win</strong> by capturing 5 goats. <strong>Goats win</strong> by trapping all 4 tigers so none can move.
        </div>` : ''}
        <div class="sim-panel" style="flex:1 1 auto;min-height:100px;overflow-y:auto;">
          <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);margin-bottom:6px;">MOVE HISTORY</div>
          ${moveLog.length
            ? moveLog.slice(0, 14).map((l, i) => `<div style="font-size:0.76rem;color:var(--text-secondary);padding:3px 0;border-bottom:1px solid var(--border-subtle);">${moveLog.length - i}. ${l}</div>`).join('')
            : '<div style="font-size:0.78rem;color:var(--text-muted);">No moves yet.</div>'}
        </div>
      `;
      sidePanel.querySelector('#bc-undo').onclick = undoMove;
      sidePanel.querySelector('#bc-rules').onclick = () => { showRules = !showRules; renderSidePanel(); };
    }

    function renderAll() {
      renderBoard();
      renderSidePanel();
    }

    st = initialState();
    renderAll();

    return {
      start() { startNew(); },
      pause() { paused = true; clearTimeout(aiTimeout); },
      resume() { paused = false; maybeTriggerAI(); },
      restart() { startNew(); },
      destroy() {
        running = false;
        clearTimeout(aiTimeout);
        canvas.removeEventListener('pointerdown', handleBoardClick);
        window.removeEventListener('keydown', onKeyDown);
      }
    };
  });
})();
