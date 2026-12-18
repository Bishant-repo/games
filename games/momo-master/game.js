/**
 * GAME 07: MOMO MASTER
 * Tactile Nepali cooking & time-management arcade.
 * Roll dough -> Add Veg / Chicken / Buff-style filling -> Pleat -> Steam / Fry / Jhol -> Serve!
 * Includes customer patience meters, combos, and kitchen upgrades.
 */
(function () {
  'use strict';

  const FILLINGS = [
    { id: 'veg', name: 'Veg', col: '#24C17E' },
    { id: 'chicken', name: 'Chicken', col: '#E5B55C' },
    { id: 'buff', name: 'Buff', col: '#D9483B' }
  ];

  const STYLES = [
    { id: 'steam', name: 'Steamed', col: '#DCE8F5', cookTime: 3.4 },
    { id: 'fried', name: 'Fried', col: '#E59B3E', cookTime: 3.0 },
    { id: 'jhol', name: 'Jhol', col: '#FF5C1A', cookTime: 3.8 }
  ];

  window.NepaliGameLoader.registerGame('momo-master', function (api) {
    const root = document.createElement('div');
    root.className = 'sim-game-root';
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(root);

    let upgrades = window.NepaliStorage.get('momo_upgrades', { fastCook: 0, extraPatience: 0, doubleTips: 0, bank: 0 });
    function saveUpgrades() {
      window.NepaliStorage.set('momo_upgrades', upgrades);
    }

    let timerId = 0;
    let running = false;
    let paused = false;
    let timeLeft = 90;
    let score = 0;
    let ordersServed = 0;
    let combo = 0;
    let missed = 0;

    // Prep board state
    let prep = { rolled: false, filling: null, shaped: false };
    // 3 cooking stations: steam, fried, jhol
    let cookers = [
      { id: 'steam', label: 'Bamboo Steamer', item: null, progress: 0, ready: false },
      { id: 'fried', label: 'Crisp Fryer', item: null, progress: 0, ready: false },
      { id: 'jhol', label: 'Spicy Jhol Pot', item: null, progress: 0, ready: false }
    ];
    let readyTray = []; // up to 3 plated orders waiting to serve
    let customers = [];
    let spawnCooldown = 1.5;
    let nextCustId = 1;
    let feedbackMsg = 'Step 1: Roll Dough -> Pick Filling -> Shape -> Cook -> Tap Customer to Serve!';

    function makeCustomer() {
      const f = FILLINGS[Math.floor(Math.random() * FILLINGS.length)];
      const s = STYLES[Math.floor(Math.random() * STYLES.length)];
      const maxPatience = 22 + upgrades.extraPatience * 4 - Math.min(6, ordersServed * 0.35);
      return {
        id: nextCustId++,
        name: ['Aarav', 'Sita', 'Bikash', 'Maya', 'Prakash', 'Nisha', 'Rohan', 'Anjali'][Math.floor(Math.random() * 8)],
        filling: f.id,
        style: s.id,
        label: `${f.name} ${s.name} Momo`,
        patience: maxPatience,
        maxPatience
      };
    }

    function resetGame() {
      timeLeft = 90;
      score = 0;
      ordersServed = 0;
      combo = 0;
      missed = 0;
      prep = { rolled: false, filling: null, shaped: false };
      cookers.forEach((c) => { c.item = null; c.progress = 0; c.ready = false; });
      readyTray = [];
      customers = [makeCustomer(), makeCustomer()];
      spawnCooldown = 5;
      feedbackMsg = 'Roll dough, choose filling, pleat momos, cook, and serve diners!';
      api.setScore(0);
      api.setHudExtra('Shift Time', '90s · Combo x0');
      render();
    }

    function rollDough() {
      if (!running || paused) return;
      prep.rolled = true;
      prep.filling = null;
      prep.shaped = false;
      window.NepaliAudio.sfx.step();
      feedbackMsg = 'Dough rolled! Now pick a filling (Veg, Chicken, or Buff).';
      render();
    }

    function addFilling(fillId) {
      if (!running || paused) return;
      if (!prep.rolled) {
        feedbackMsg = 'Roll a fresh dough wrapper first!';
        window.NepaliAudio.sfx.hit();
        render();
        return;
      }
      prep.filling = fillId;
      prep.shaped = false;
      window.NepaliAudio.sfx.click();
      feedbackMsg = 'Filling added! Click Pleat & Shape Momo.';
      render();
    }

    function shapeMomo() {
      if (!running || paused) return;
      if (!prep.filling) {
        feedbackMsg = 'Add a filling before shaping!';
        window.NepaliAudio.sfx.hit();
        render();
        return;
      }
      prep.shaped = true;
      window.NepaliAudio.sfx.click();
      feedbackMsg = 'Momos pleated! Place into Steamer, Fryer, or Jhol Pot.';
      render();
    }

    function loadCooker(cookerId) {
      if (!running || paused) return;
      const c = cookers.find((x) => x.id === cookerId);
      if (!c) return;
      if (c.ready) {
        if (readyTray.length >= 3) {
          feedbackMsg = 'Serving tray full! Serve a diner first.';
          window.NepaliAudio.sfx.hit();
          render();
          return;
        }
        readyTray.push({ filling: c.item, style: c.id });
        c.item = null;
        c.progress = 0;
        c.ready = false;
        window.NepaliAudio.sfx.coin();
        feedbackMsg = 'Plated with fiery tomato achar! Tap the matching diner to serve.';
        render();
        return;
      }
      if (c.item) {
        feedbackMsg = c.label + ' is currently cooking...';
        render();
        return;
      }
      if (!prep.shaped) {
        feedbackMsg = 'Roll, fill, and pleat momos before cooking!';
        window.NepaliAudio.sfx.hit();
        render();
        return;
      }
      c.item = prep.filling;
      c.progress = 0;
      c.ready = false;
      prep = { rolled: false, filling: null, shaped: false };
      window.NepaliAudio.sfx.sizzle();
      feedbackMsg = `Cooking ${c.item.toUpperCase()} in ${c.label}! Start rolling your next batch.`;
      render();
    }

    function serveCustomer(custId) {
      if (!running || paused) return;
      const idx = customers.findIndex((c) => c.id === custId);
      if (idx < 0) return;
      const cust = customers[idx];
      const trayIdx = readyTray.findIndex((t) => t.filling === cust.filling && t.style === cust.style);
      if (trayIdx < 0) {
        feedbackMsg = `You need a plated ${cust.label} on the tray first!`;
        window.NepaliAudio.sfx.hit();
        render();
        return;
      }
      readyTray.splice(trayIdx, 1);
      customers.splice(idx, 1);
      ordersServed++;
      combo++;
      const speedBonus = Math.round((cust.patience / cust.maxPatience) * 60);
      const earned = Math.round((120 + speedBonus + combo * 25) * (1 + upgrades.doubleTips * 0.2));
      score += earned;
      upgrades.bank += Math.round(earned * 0.25);
      saveUpgrades();
      api.setScore(score);
      window.NepaliAudio.sfx.success();
      feedbackMsg = `Served ${cust.name}! +${earned} pts (${combo}x combo!)`;
      if (customers.length < 2) customers.push(makeCustomer());
      render();
    }

    function buyUpgrade(key, cost) {
      if (upgrades.bank < cost || upgrades[key] >= 3) return;
      upgrades.bank -= cost;
      upgrades[key]++;
      saveUpgrades();
      window.NepaliAudio.sfx.coin();
      renderMenuShop();
    }

    function renderMenuShop() {
      if (!api.menuOptionsEl) return;
      api.menuOptionsEl.innerHTML = `
        <div style="text-align:left;background:var(--bg-elevated);border:1px solid var(--border-subtle);border-radius:10px;padding:12px;margin-bottom:10px;">
          <div style="font-family:var(--font-mono);font-size:0.75rem;color:var(--accent-gold);margin-bottom:8px;">KITCHEN TIP JAR: ${upgrades.bank} NPR</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button type="button" class="btn btn-secondary btn-sm" id="up-cook">Turbo Steam Lv.${upgrades.fastCook} (120)</button>
            <button type="button" class="btn btn-secondary btn-sm" id="up-pat">Cozy Decor Lv.${upgrades.extraPatience} (120)</button>
            <button type="button" class="btn btn-secondary btn-sm" id="up-tip">Spicy Achar Lv.${upgrades.doubleTips} (150)</button>
          </div>
        </div>
      `;
      api.menuOptionsEl.querySelector('#up-cook').onclick = () => buyUpgrade('fastCook', 120);
      api.menuOptionsEl.querySelector('#up-pat').onclick = () => buyUpgrade('extraPatience', 120);
      api.menuOptionsEl.querySelector('#up-tip').onclick = () => buyUpgrade('doubleTips', 150);
    }
    renderMenuShop();

    function tick() {
      if (!running || paused) return;
      const dt = 0.2;
      timeLeft = Math.max(0, timeLeft - dt);

      // Update cookers
      const cookMult = 1 + upgrades.fastCook * 0.28;
      cookers.forEach((c) => {
        if (c.item && !c.ready) {
          const st = STYLES.find((s) => s.id === c.id);
          c.progress = Math.min(1, c.progress + (dt * cookMult) / st.cookTime);
          if (c.progress >= 1) {
            c.ready = true;
            window.NepaliAudio.sfx.lampLight();
          }
        }
      });

      // Update customers
      for (let i = customers.length - 1; i >= 0; i--) {
        customers[i].patience -= dt;
        if (customers[i].patience <= 0) {
          customers.splice(i, 1);
          combo = 0;
          missed++;
          window.NepaliAudio.sfx.hit();
          feedbackMsg = 'A diner left waiting! Combo reset.';
        }
      }

      spawnCooldown -= dt;
      if (spawnCooldown <= 0 && customers.length < 4) {
        customers.push(makeCustomer());
        spawnCooldown = Math.max(3.6, 6.4 - ordersServed * 0.16);
      }

      api.setHudExtra('Shift Time', `${Math.ceil(timeLeft)}s · Combo x${combo}`);

      if (timeLeft <= 0) {
        running = false;
        clearInterval(timerId);
        renderMenuShop();
        api.finishGame({
          score,
          won: ordersServed >= 5,
          title: ordersServed >= 5 ? 'Momo Shift Success!' : 'Kitchen Closed',
          subtitle: `You served ${ordersServed} steaming plates to Kathmandu diners.`,
          summary: `Orders Served: <strong>${ordersServed}</strong> · Missed: <strong>${missed}</strong>`,
          metrics: { orders: ordersServed }
        });
        return;
      }
      render();
    }

    function render() {
      const custHtml = customers.map((c) => {
        const pct = Math.max(0, Math.round((c.patience / c.maxPatience) * 100));
        const barCol = pct > 50 ? '#24C17E' : pct > 25 ? '#F5B942' : '#EF4756';
        const matchReady = readyTray.some((t) => t.filling === c.filling && t.style === c.style);
        return `
          <button type="button" class="sim-panel" data-serve="${c.id}" style="text-align:left;border-color:${matchReady ? '#24C17E' : 'var(--border-subtle)'};background:${matchReady ? 'rgba(36,193,126,0.14)' : 'rgba(20,23,31,0.92)'};flex:1 1 170px;">
            <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-secondary);">
              <strong>${c.name}</strong>
              <span>${Math.ceil(c.patience)}s</span>
            </div>
            <div style="font-weight:700;font-size:0.92rem;margin:4px 0;color:var(--accent-gold);">${c.label}</div>
            <div class="sim-meter"><div class="sim-meter-fill" style="width:${pct}%;background:${barCol};"></div></div>
            ${matchReady ? '<div style="font-size:0.7rem;color:#6ce5ad;margin-top:5px;font-family:var(--font-mono);">CLICK TO SERVE</div>' : ''}
          </button>
        `;
      }).join('');

      const trayHtml = readyTray.length
        ? readyTray.map((t, i) => `
            <span style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:6px;background:rgba(255,92,26,0.18);border:1px solid rgba(255,92,26,0.45);font-size:0.8rem;font-weight:600;">
              ${t.filling.toUpperCase()} ${t.style.toUpperCase()}
              <button type="button" data-trash="${i}" style="color:var(--text-muted);font-size:0.75rem;" title="Discard">&times;</button>
            </span>
          `).join('')
        : '<span style="color:var(--text-muted);font-size:0.8rem;">No plated momos yet. Collect finished batches from cookers.</span>';

      const cookHtml = cookers.map((c) => {
        const pct = Math.round(c.progress * 100);
        return `
          <button type="button" class="sim-panel" data-cook="${c.id}" style="flex:1 1 160px;text-align:left;border-color:${c.ready ? '#E5B55C' : 'var(--border-subtle)'};">
            <div style="font-size:0.74rem;font-family:var(--font-mono);color:var(--accent-gold);">${c.label}</div>
            <div style="font-weight:700;font-size:0.88rem;margin:4px 0;">
              ${c.ready ? `READY: ${c.item.toUpperCase()} (Click to Plate)` : c.item ? `Cooking ${c.item.toUpperCase()}... ${pct}%` : 'Empty (Click to Cook)'}
            </div>
            <div class="sim-meter"><div class="sim-meter-fill" style="width:${pct}%;background:${c.ready ? '#E5B55C' : '#FF5C1A'};"></div></div>
          </button>
        `;
      }).join('');

      root.innerHTML = `
        <div style="font-size:0.82rem;padding:8px 12px;border-radius:8px;background:rgba(255,92,26,0.12);border:1px solid rgba(255,92,26,0.3);color:#ffd5bf;">
          ${feedbackMsg}
        </div>
        <div>
          <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);margin-bottom:6px;">DINER COUNTER (${customers.length} WAITING)</div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">${custHtml}</div>
        </div>
        <div class="sim-panel">
          <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);margin-bottom:8px;">1. PREP STATION — Status: <strong style="color:var(--text-primary);">${prep.shaped ? 'PLEATED ' + prep.filling.toUpperCase() + ' MOMO READY TO COOK' : prep.filling ? 'FILLED (' + prep.filling.toUpperCase() + ') — PLEAT NEXT' : prep.rolled ? 'WRAPPER ROLLED — ADD FILLING' : 'EMPTY BOARD'}</strong></div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="btn btn-sm ${prep.rolled ? 'btn-secondary' : 'btn-primary'}" id="mm-roll">[1] Roll Dough</button>
            <button type="button" class="btn btn-sm btn-secondary" data-fill="veg">[2] Veg Filling</button>
            <button type="button" class="btn btn-sm btn-secondary" data-fill="chicken">[3] Chicken Filling</button>
            <button type="button" class="btn btn-sm btn-secondary" data-fill="buff">[4] Buff Filling</button>
            <button type="button" class="btn btn-sm ${prep.filling && !prep.shaped ? 'btn-primary' : 'btn-secondary'}" id="mm-shape">[5] Pleat &amp; Shape</button>
          </div>
        </div>
        <div>
          <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);margin-bottom:6px;">2. COOKING STATIONS (STEAM / FRY / JHOL)</div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;">${cookHtml}</div>
        </div>
        <div class="sim-panel">
          <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);margin-bottom:6px;">3. SERVING TRAY (${readyTray.length}/3)</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">${trayHtml}</div>
        </div>
      `;

      root.querySelector('#mm-roll').onclick = rollDough;
      root.querySelector('#mm-shape').onclick = shapeMomo;
      root.querySelectorAll('[data-fill]').forEach((b) => { b.onclick = () => addFilling(b.dataset.fill); });
      root.querySelectorAll('[data-cook]').forEach((b) => { b.onclick = () => loadCooker(b.dataset.cook); });
      root.querySelectorAll('[data-serve]').forEach((b) => { b.onclick = () => serveCustomer(Number(b.dataset.serve)); });
      root.querySelectorAll('[data-trash]').forEach((b) => {
        b.onclick = () => {
          readyTray.splice(Number(b.dataset.trash), 1);
          render();
        };
      });
    }

    const onKeyDown = (e) => {
      if (!running || paused) return;
      if (e.key === '1') rollDough();
      else if (e.key === '2') addFilling('veg');
      else if (e.key === '3') addFilling('chicken');
      else if (e.key === '4') addFilling('buff');
      else if (e.key === '5') shapeMomo();
      else if (e.key === '6') loadCooker('steam');
      else if (e.key === '7') loadCooker('fried');
      else if (e.key === '8') loadCooker('jhol');
    };
    window.addEventListener('keydown', onKeyDown);

    resetGame();

    return {
      start() {
        resetGame();
        running = true;
        paused = false;
        clearInterval(timerId);
        timerId = setInterval(tick, 200);
      },
      pause() { paused = true; },
      resume() { paused = false; },
      restart() { this.start(); },
      destroy() {
        running = false;
        clearInterval(timerId);
        window.removeEventListener('keydown', onKeyDown);
      }
    };
  });
})();
