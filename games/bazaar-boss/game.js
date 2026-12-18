/**
 * GAME 08: BAZAAR BOSS
 * Approachable Nepali marketplace business simulation in Asan & Thamel Bazaar.
 * Buy inventory, track shifting market demand, haggle with live customer mood,
 * upgrade stalls, and maximize profits across a 7-Day Market Week.
 */
(function () {
  'use strict';

  const GOODS = [
    { id: 'tea', name: 'Ilam Orthodox Tea', baseBuy: 80, baseSell: 145 },
    { id: 'spices', name: 'Himalayan Spice Mix', baseBuy: 110, baseSell: 195 },
    { id: 'pashmina', name: 'Pashmina Shawl', baseBuy: 260, baseSell: 430 },
    { id: 'bowl', name: 'Brass Singing Bowl', baseBuy: 340, baseSell: 560 }
  ];

  const EVENTS = [
    { name: 'Dashain Festival Rush', desc: 'High footfall! Pashmina & Spice demand surges +35%.', mult: { tea: 1.1, spices: 1.35, pashmina: 1.35, bowl: 1.15 } },
    { name: 'Trekking Season Boom', desc: 'Tourists love Ilam Tea & Singing Bowls (+40% demand).', mult: { tea: 1.4, spices: 1.05, pashmina: 1.2, bowl: 1.4 } },
    { name: 'Quiet Monsoon Morning', desc: 'Wholesale goods are cheaper today (-20%), haggle gently!', mult: { tea: 0.95, spices: 1.0, pashmina: 0.9, bowl: 0.9 } },
    { name: 'Weekend Local Fair', desc: 'Steady lively crowd across every Asan Bazaar stall (+20%).', mult: { tea: 1.2, spices: 1.2, pashmina: 1.2, bowl: 1.2 } }
  ];

  window.NepaliGameLoader.registerGame('bazaar-boss', function (api) {
    const root = document.createElement('div');
    root.className = 'sim-game-root';
    api.mountEl.innerHTML = '';
    api.mountEl.appendChild(root);

    let st = null;
    let running = false;
    let paused = false;

    function resetBazaar() {
      st = {
        day: 1,
        maxDays: 7,
        cash: 900,
        profit: 0,
        stallLevel: 1,
        inv: { tea: 3, spices: 2, pashmina: 1, bowl: 0 },
        event: EVENTS[3],
        shoppersLeft: 4,
        customer: null,
        offerPrice: 0,
        log: 'Welcome to Asan Bazaar! Restock goods, negotiate fair prices, and grow your shop over 7 days.'
      };
      spawnCustomer();
      api.setScore(st.cash);
      api.setHudExtra('Market Day', 'Day 1/7 · Cash 900 NPR');
      render();
    }

    function wholesalePrice(g) {
      const dip = st.event.name.includes('Monsoon') ? 0.8 : 1.0;
      return Math.round(g.baseBuy * dip);
    }

    function spawnCustomer() {
      const stocked = GOODS.filter((g) => st.inv[g.id] > 0);
      const want = stocked.length
        ? stocked[Math.floor(Math.random() * stocked.length)]
        : GOODS[Math.floor(Math.random() * GOODS.length)];
      const demandMult = st.event.mult[want.id] * (1 + (st.stallLevel - 1) * 0.14);
      const fair = Math.round(want.baseSell * demandMult);
      const maxPay = Math.round(fair * (1.12 + Math.random() * 0.2));
      const initialBid = Math.round(fair * (0.76 + Math.random() * 0.14));
      st.customer = {
        name: ['Kiran', 'Priya', 'Tenzing', 'Sunita', 'Elena', 'Deepak', 'Asha'][Math.floor(Math.random() * 7)],
        good: want,
        fair,
        maxPay,
        bid: initialBid,
        mood: 3 // 3 rounds of patience
      };
      st.offerPrice = fair;
    }

    function buyStock(goodId) {
      if (!running || paused) return;
      const g = GOODS.find((x) => x.id === goodId);
      const cost = wholesalePrice(g);
      if (st.cash < cost) {
        st.log = `Not enough NPR to buy ${g.name} (${cost} NPR needed).`;
        window.NepaliAudio.sfx.hit();
        render();
        return;
      }
      st.cash -= cost;
      st.inv[goodId]++;
      st.log = `Restocked 1x ${g.name} for ${cost} NPR.`;
      window.NepaliAudio.sfx.click();
      updateHud();
      render();
    }

    function upgradeStall() {
      const cost = st.stallLevel * 650;
      if (!running || paused || st.stallLevel >= 3 || st.cash < cost) return;
      st.cash -= cost;
      st.stallLevel++;
      st.log = `Expanded Bazaar Stall to Level ${st.stallLevel}! Shoppers now pay +14% higher prices.`;
      window.NepaliAudio.sfx.success();
      updateHud();
      render();
    }

    function acceptBid() {
      if (!running || paused || !st.customer) return;
      const c = st.customer;
      if (st.inv[c.good.id] <= 0) {
        st.log = `Out of stock for ${c.good.name}! Buy stock below first.`;
        window.NepaliAudio.sfx.hit();
        render();
        return;
      }
      st.inv[c.good.id]--;
      st.cash += c.bid;
      st.profit += c.bid;
      st.log = `Sold ${c.good.name} to ${c.name} for ${c.bid} NPR!`;
      window.NepaliAudio.sfx.coin();
      nextShopper();
    }

    function sendCounter(price) {
      if (!running || paused || !st.customer) return;
      const c = st.customer;
      if (st.inv[c.good.id] <= 0) {
        st.log = `Buy at least 1 ${c.good.name} before negotiating!`;
        window.NepaliAudio.sfx.hit();
        render();
        return;
      }
      if (price <= c.maxPay) {
        st.inv[c.good.id]--;
        st.cash += price;
        st.profit += price;
        st.log = `Deal closed! ${c.name} happily paid ${price} NPR for ${c.good.name}!`;
        window.NepaliAudio.sfx.success();
        nextShopper();
      } else {
        c.mood--;
        c.bid = Math.min(c.maxPay, Math.round(c.bid + (c.maxPay - c.bid) * 0.45));
        if (c.mood <= 0) {
          st.log = `${c.name} felt ${price} NPR was too steep and walked away.`;
          window.NepaliAudio.sfx.hit();
          nextShopper();
        } else {
          st.log = `${c.name}: "Too high! Meet me closer to ${c.bid} NPR?" (Mood ${c.mood}/3)`;
          window.NepaliAudio.sfx.click();
          render();
        }
      }
    }

    function nextShopper() {
      st.shoppersLeft--;
      if (st.shoppersLeft <= 0) {
        if (st.day >= st.maxDays) {
          const totalWorth = st.cash + GOODS.reduce((acc, g) => acc + st.inv[g.id] * g.baseBuy, 0);
          api.setScore(totalWorth);
          running = false;
          api.finishGame({
            score: totalWorth,
            won: totalWorth >= 2200,
            title: totalWorth >= 2200 ? 'Asan Bazaar Mogul!' : 'Market Week Complete',
            subtitle: `Closed 7 bustling days with ${totalWorth.toLocaleString()} NPR total valuation.`,
            summary: `Cash on Hand: <strong>${st.cash.toLocaleString()} NPR</strong> · Stall Level: <strong>Lv.${st.stallLevel}</strong>`
          });
          return;
        }
        st.day++;
        st.shoppersLeft = 4 + st.stallLevel;
        st.event = EVENTS[Math.floor(Math.random() * EVENTS.length)];
        st.log = `Day ${st.day} opens — ${st.event.name}: ${st.event.desc}`;
      }
      spawnCustomer();
      updateHud();
      render();
    }

    function updateHud() {
      const worth = st.cash + GOODS.reduce((acc, g) => acc + st.inv[g.id] * g.baseBuy, 0);
      api.setScore(worth);
      api.setHudExtra('Market Day', `Day ${st.day}/${st.maxDays} · ${st.cash} NPR`);
    }

    function render() {
      const c = st.customer;
      const upgradeCost = st.stallLevel * 650;
      const hasItem = c && st.inv[c.good.id] > 0;
      const lowOffer = c ? Math.round(c.fair * 0.96) : 0;
      const midOffer = c ? Math.round(c.fair * 1.1) : 0;
      const boldOffer = c ? Math.round(c.fair * 1.24) : 0;

      root.innerHTML = `
        <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;align-items:center;" class="sim-panel">
          <div>
            <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--accent-gold);">DAY ${st.day}/${st.maxDays} · ${st.event.name.toUpperCase()}</div>
            <div style="font-size:0.82rem;color:var(--text-secondary);">${st.event.desc}</div>
          </div>
          <div style="display:flex;gap:10px;align-items:center;">
            <span style="font-family:var(--font-mono);font-size:0.9rem;color:#6ce5ad;"><strong>${st.cash} NPR</strong></span>
            ${st.stallLevel < 3
              ? `<button type="button" class="btn btn-secondary btn-sm" id="bb-upgrade" ${st.cash < upgradeCost ? 'disabled' : ''}>Upgrade Stall Lv.${st.stallLevel + 1} (${upgradeCost})</button>`
              : '<span class="badge">MAX STALL LV.3</span>'}
          </div>
        </div>

        <div style="font-size:0.82rem;padding:8px 12px;border-radius:8px;background:rgba(255,92,26,0.12);border:1px solid rgba(255,92,26,0.3);color:#ffd5bf;">
          ${st.log}
        </div>

        <div style="display:grid;grid-template-columns:1.1fr 0.9fr;gap:12px;">
          <div class="sim-panel">
            <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);margin-bottom:6px;">ACTIVE SHOPPER (${st.shoppersLeft} LEFT TODAY)</div>
            <h3 style="margin:0 0 4px;font-family:var(--font-display);">${c.name} wants: <span style="color:var(--accent-gold);">${c.good.name}</span></h3>
            <p style="margin:0 0 10px;font-size:0.84rem;color:var(--text-secondary);">
              Opening Bid: <strong style="color:#FFF;">${c.bid} NPR</strong> · Market Value ~${c.fair} NPR · Patience: ${c.mood}/3 · In Stock: <strong>${st.inv[c.good.id]}</strong>
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button type="button" class="btn btn-secondary btn-sm" id="bb-accept" ${!hasItem ? 'disabled' : ''}>Accept ${c.bid} NPR</button>
              <button type="button" class="btn btn-primary btn-sm" data-counter="${lowOffer}" ${!hasItem ? 'disabled' : ''}>Fair ${lowOffer}</button>
              <button type="button" class="btn btn-primary btn-sm" data-counter="${midOffer}" ${!hasItem ? 'disabled' : ''}>Firm ${midOffer}</button>
              <button type="button" class="btn btn-secondary btn-sm" data-counter="${boldOffer}" ${!hasItem ? 'disabled' : ''}>Bold ${boldOffer}</button>
              <button type="button" class="btn btn-ghost btn-sm" id="bb-skip">Pass</button>
            </div>
          </div>

          <div class="sim-panel">
            <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);margin-bottom:8px;">WHOLESALE RESTOCK &amp; INVENTORY</div>
            <div style="display:grid;gap:7px;">
              ${GOODS.map((g) => {
                const wp = wholesalePrice(g);
                return `
                  <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.82rem;padding:6px 8px;background:#0D0F14;border-radius:6px;">
                    <span>${g.name} <strong style="color:var(--accent-gold);">(x${st.inv[g.id]})</strong></span>
                    <button type="button" class="btn btn-secondary btn-sm" data-buy="${g.id}" ${st.cash < wp ? 'disabled' : ''}>Buy ${wp}</button>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      const upBtn = root.querySelector('#bb-upgrade');
      if (upBtn) upBtn.onclick = upgradeStall;
      root.querySelector('#bb-accept').onclick = acceptBid;
      root.querySelector('#bb-skip').onclick = () => { st.log = `Politely declined ${c.name}.`; nextShopper(); };
      root.querySelectorAll('[data-counter]').forEach((b) => { b.onclick = () => sendCounter(Number(b.dataset.counter)); });
      root.querySelectorAll('[data-buy]').forEach((b) => { b.onclick = () => buyStock(b.dataset.buy); });
    }

    resetBazaar();

    return {
      start() { resetBazaar(); running = true; paused = false; },
      pause() { paused = true; },
      resume() { paused = false; },
      restart() { this.start(); },
      destroy() { running = false; }
    };
  });
})();
