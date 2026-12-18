/**
 * NEPALI ARCADE — Main Portal Application Controller
 * Hydrates Home, All Games, Categories, Game Stage, Profile, and Achievements pages.
 */
(function (global) {
  'use strict';

  function renderGameCard(game) {
    const best = global.NepaliPlayer ? global.NepaliPlayer.getBestScore(game.id) : 0;
    const fav = global.NepaliPlayer ? global.NepaliPlayer.isFavorite(game.id) : false;
    const diffClass = game.difficulty === 'Easy' ? 'badge-easy' : game.difficulty === 'Hard' ? 'badge-hard' : 'badge-medium';

    return `
      <article class="game-card" data-game-id="${game.id}">
        <div class="game-card-media">
          <a href="${game.url}" aria-label="Play ${game.title}">
            <img src="${game.cover}" alt="${game.title} — ${game.genre}" loading="lazy" width="800" height="600">
          </a>
          <div class="game-card-badges">
            <span class="badge ${diffClass}">${game.difficulty}</span>
            <button type="button" class="fav-toggle${fav ? ' is-favorite' : ''}" data-fav-id="${game.id}" aria-label="Favorite ${game.title}" title="Toggle Favorite">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="${fav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-4.4-9.5-8.5C.6 9.1 2.2 5 6 5c2.2 0 3.7 1.2 4.5 2.4L12 9l1.5-1.6C14.3 6.2 15.8 5 18 5c3.8 0 5.4 4.1 3.5 7.5C19 16.6 12 21 12 21Z"/></svg>
            </button>
          </div>
        </div>
        <div class="game-card-body">
          <div class="game-card-category">${game.categoryLabel} · ${game.genre}</div>
          <h3 class="game-card-title"><a href="${game.url}">${game.title}</a></h3>
          <p class="game-card-desc">${game.tagline}</p>
          <div class="game-card-footer">
            <span class="game-card-record">Best: <strong>${best > 0 ? best.toLocaleString() : '—'}</strong></span>
            <a href="${game.url}" class="btn btn-primary btn-sm">Play</a>
          </div>
        </div>
      </article>
    `;
  }

  function bindFavoriteButtons(root) {
    (root || document).querySelectorAll('[data-fav-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const id = btn.dataset.favId;
        const isFav = global.NepaliPlayer.toggleFavorite(id);
        btn.classList.toggle('is-favorite', isFav);
        const svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', isFav ? 'currentColor' : 'none');
        if (global.NepaliAudio) global.NepaliAudio.sfx.click();
      });
    });
  }

  function initHeroSnow() {
    const canvas = document.getElementById('hero-snow-canvas');
    if (!canvas) return;
    if (global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    const flakes = Array.from({ length: 52 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 1.9,
      vx: -0.00018 - Math.random() * 0.00025,
      vy: 0.00045 + Math.random() * 0.0008,
      a: 0.25 + Math.random() * 0.55
    }));
    const resize = () => {
      w = canvas.width = canvas.offsetWidth || 1200;
      h = canvas.height = canvas.offsetHeight || 560;
    };
    resize();
    global.addEventListener('resize', resize);

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.x += f.vx;
        f.y += f.vy;
        if (f.y > 1) { f.y = -0.02; f.x = Math.random(); }
        if (f.x < 0) f.x = 1;
        ctx.fillStyle = `rgba(255, 245, 232, ${f.a})`;
        ctx.beginPath();
        ctx.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    global.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
  }

  function hydrateHomePage() {
    initHeroSnow();

    // Spotlight best score
    const rushBest = document.getElementById('hero-rush-best');
    if (rushBest) {
      const b = global.NepaliPlayer.getBestScore('himalayan-rush');
      rushBest.textContent = b > 0 ? b.toLocaleString() + ' pts' : 'Unset';
    }

    // Featured 4 games
    const featuredMount = document.getElementById('featured-games-grid');
    if (featuredMount) {
      const featured = global.NepaliRegistry.GAMES.filter((g) => g.featured);
      featuredMount.innerHTML = featured.map(renderGameCard).join('');
      bindFavoriteButtons(featuredMount);
    }

    // Categories 4 cards
    const catMount = document.getElementById('categories-grid');
    if (catMount) {
      catMount.innerHTML = global.NepaliRegistry.CATEGORIES.map((c) => {
        const count = global.NepaliRegistry.getGamesByCategory(c.id).length;
        return `
          <a href="${c.url}" class="category-card">
            <span class="category-card-index">SECTOR ${c.index}</span>
            <h3>${c.name}</h3>
            <p>${c.description}</p>
            <div class="category-card-meta">
              <span>${count} PLAYABLE GAMES</span>
              <span>EXPLORE &rarr;</span>
            </div>
          </a>
        `;
      }).join('');
    }

    // Trending games (based on local play stats)
    const trendMount = document.getElementById('trending-games-grid');
    if (trendMount) {
      const trending = global.NepaliPlayer.getTrendingGames(4);
      trendMount.innerHTML = trending.map(renderGameCard).join('');
      bindFavoriteButtons(trendMount);
    }

    // Daily Challenge Panel
    const dailyMount = document.getElementById('daily-challenges-list');
    const countdownEl = document.getElementById('daily-countdown');
    if (dailyMount) {
      const daily = global.NepaliPlayer.getDailyChallenges();
      dailyMount.innerHTML = daily.challenges.map((ch) => {
        const game = ch.gameId ? global.NepaliRegistry.getGame(ch.gameId) : null;
        return `
          <div class="challenge-item${ch.completed ? ' completed' : ''}">
            <div class="challenge-info">
              <h4>${ch.title}</h4>
              <p>${ch.desc}</p>
            </div>
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="challenge-xp">${ch.completed ? 'DONE' : '+' + ch.xp + ' XP'}</span>
              ${!ch.completed && game ? `<a href="${game.url}" class="btn btn-secondary btn-sm">Play</a>` : ''}
            </div>
          </div>
        `;
      }).join('');
    }
    if (countdownEl) {
      const tick = () => {
        countdownEl.textContent = 'Resets in ' + global.NepaliPlayer.getTimeUntilLocalMidnight();
      };
      tick();
      setInterval(tick, 1000);
    }

    // Player Progression Hub
    const progMount = document.getElementById('home-player-hub');
    if (progMount) {
      const p = global.NepaliPlayer.getProfile();
      const lvl = global.NepaliPlayer.getLevelInfo(p.xp);
      const avatar = global.NepaliPlayer.getAvatarObj(p.avatar);
      const achs = global.NepaliAchievements.getAllWithStatus();
      const unlockedCount = achs.filter((a) => a.unlocked).length;
      const recentGames = p.recentlyPlayed.slice(0, 3).map((id) => global.NepaliRegistry.getGame(id)).filter(Boolean);

      progMount.innerHTML = `
        <div class="player-summary-head">
          <img src="${avatar.src}" alt="" class="player-avatar-lg">
          <div>
            <div class="player-rank-title">Level ${lvl.level} · ${lvl.rankTitle}</div>
            <h3 style="margin:2px 0 0;font-family:var(--font-display);font-size:1.35rem;">${global.NepaliNav.escapeHtml(p.nickname)}</h3>
          </div>
        </div>
        <div>
          <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${lvl.progressPct}%"></div></div>
          <div class="xp-meta-row">
            <span>${p.xp.toLocaleString()} Total XP</span>
            <span>${lvl.currentXpInLevel} / ${lvl.xpForNextLevel} to Lv.${lvl.level + 1}</span>
          </div>
        </div>
        <div class="stat-strip">
          <div class="stat-tile"><div class="stat-tile-val">${p.gamesPlayed}</div><div class="stat-tile-lbl">Runs Played</div></div>
          <div class="stat-tile"><div class="stat-tile-val">${unlockedCount}/${achs.length}</div><div class="stat-tile-lbl">Achievements</div></div>
          <div class="stat-tile"><div class="stat-tile-val">${global.NepaliPlayer.formatDuration(p.totalPlaySeconds)}</div><div class="stat-tile-lbl">Playtime</div></div>
        </div>
        <div>
          <div style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.12em;margin-bottom:8px;">Recently Played</div>
          ${recentGames.length
            ? `<div style="display:flex;flex-wrap:wrap;gap:8px;">${recentGames.map((g) => `<a href="${g.url}" class="btn btn-secondary btn-sm">${g.title}</a>`).join('')}</div>`
            : `<p class="local-note">Launch any game to start tracking your personal high scores and XP.</p>`}
        </div>
        <div style="display:flex;gap:10px;margin-top:auto;">
          <a href="/profile/" class="btn btn-secondary btn-sm">Customize Profile</a>
          <a href="/achievements/" class="btn btn-ghost btn-sm">View Achievements</a>
        </div>
      `;
    }
  }

  function hydrateGamesDirectory() {
    const grid = document.getElementById('all-games-grid');
    const tabsEl = document.getElementById('games-filter-tabs');
    const searchEl = document.getElementById('games-search-input');
    const countEl = document.getElementById('games-count-label');
    if (!grid) return;

    let activeFilter = 'all';
    let query = '';

    const filters = [
      { id: 'all', label: 'All 15 Games' },
      ...global.NepaliRegistry.CATEGORIES.map((c) => ({ id: c.id, label: c.shortName })),
      { id: 'favorites', label: 'Favorites' },
      { id: 'recent', label: 'Recently Played' },
      { id: 'new', label: 'New Releases' }
    ];

    const renderTabs = () => {
      if (!tabsEl) return;
      tabsEl.innerHTML = filters.map((f) =>
        `<button type="button" class="filter-tab${activeFilter === f.id ? ' active' : ''}" data-filter="${f.id}">${f.label}</button>`
      ).join('');
      tabsEl.querySelectorAll('[data-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeFilter = btn.dataset.filter;
          renderTabs();
          renderList();
        });
      });
    };

    const renderList = () => {
      const profile = global.NepaliPlayer.getProfile();
      let list = global.NepaliRegistry.searchGames(query);
      if (activeFilter === 'favorites') {
        list = list.filter((g) => profile.favorites.includes(g.id));
      } else if (activeFilter === 'recent') {
        list = profile.recentlyPlayed.map((id) => list.find((g) => g.id === id)).filter(Boolean);
      } else if (activeFilter === 'new') {
        list = list.filter((g) => g.isNew);
      } else if (activeFilter !== 'all') {
        list = list.filter((g) => g.category === activeFilter);
      }

      if (countEl) countEl.textContent = list.length + ' game' + (list.length === 1 ? '' : 's') + ' shown';
      if (!list.length) {
        grid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;">No games found for this filter. Try switching category or clearing search.</div>';
        return;
      }
      grid.innerHTML = list.map(renderGameCard).join('');
      bindFavoriteButtons(grid);
    };

    renderTabs();
    renderList();
    if (searchEl) {
      searchEl.addEventListener('input', () => {
        query = searchEl.value;
        renderList();
      });
    }
  }

  function hydrateCategoryPage(categoryId) {
    const grid = document.getElementById('category-games-grid');
    if (!grid) return;
    const list = global.NepaliRegistry.getGamesByCategory(categoryId);
    grid.innerHTML = list.map(renderGameCard).join('');
    bindFavoriteButtons(grid);
  }

  function hydrateGamePage(gameId) {
    const game = global.NepaliRegistry.getGame(gameId);
    if (!game) return;
    const shell = document.getElementById('arcade-shell');
    if (shell && global.NepaliGameLoader) {
      global.NepaliGameLoader.mountGame(gameId, shell);
    }

    const relMount = document.getElementById('related-games-grid');
    if (relMount) {
      const sameCat = global.NepaliRegistry.getGamesByCategory(game.category).filter((g) => g.id !== gameId);
      const others = global.NepaliRegistry.GAMES.filter((g) => g.id !== gameId && g.category !== game.category);
      const related = sameCat.concat(others).slice(0, 4);
      relMount.innerHTML = related.map(renderGameCard).join('');
      bindFavoriteButtons(relMount);
    }
  }

  function hydrateProfilePage() {
    const form = document.getElementById('profile-edit-form');
    const nickInput = document.getElementById('profile-nickname-input');
    const avatarGrid = document.getElementById('avatar-picker-grid');
    const statsMount = document.getElementById('profile-stats-summary');
    const recordsBody = document.getElementById('local-records-tbody');
    const resetBtn = document.getElementById('reset-local-data-btn');
    if (!form) return;

    let selectedAvatar = global.NepaliPlayer.getProfile().avatar;

    const renderAll = () => {
      const p = global.NepaliPlayer.getProfile();
      const lvl = global.NepaliPlayer.getLevelInfo(p.xp);
      const avatar = global.NepaliPlayer.getAvatarObj(p.avatar);
      selectedAvatar = p.avatar;
      nickInput.value = p.nickname;

      avatarGrid.innerHTML = global.NepaliPlayer.AVATARS.map((a) => `
        <button type="button" class="avatar-option${a.id === selectedAvatar ? ' selected' : ''}" data-avatar-id="${a.id}">
          <img src="${a.src}" alt="${a.label}">
          <span>${a.label}</span>
        </button>
      `).join('');

      avatarGrid.querySelectorAll('[data-avatar-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          selectedAvatar = btn.dataset.avatarId;
          avatarGrid.querySelectorAll('.avatar-option').forEach((b) => b.classList.remove('selected'));
          btn.classList.add('selected');
        });
      });

      const achs = global.NepaliAchievements.getAllWithStatus();
      const unlocked = achs.filter((a) => a.unlocked).length;

      statsMount.innerHTML = `
        <div class="player-summary-head" style="margin-bottom:18px;">
          <img src="${avatar.src}" alt="" class="player-avatar-lg">
          <div>
            <div class="player-rank-title">Level ${lvl.level} · ${lvl.rankTitle}</div>
            <h2 style="margin:2px 0 0;font-family:var(--font-display);">${global.NepaliNav.escapeHtml(p.nickname)}</h2>
          </div>
        </div>
        <div class="xp-bar-track"><div class="xp-bar-fill" style="width:${lvl.progressPct}%"></div></div>
        <div class="xp-meta-row" style="margin-bottom:18px;">
          <span>${p.xp.toLocaleString()} Total XP</span>
          <span>${lvl.currentXpInLevel} / ${lvl.xpForNextLevel} XP to Level ${lvl.level + 1}</span>
        </div>
        <div class="stat-strip">
          <div class="stat-tile"><div class="stat-tile-val">${p.gamesPlayed}</div><div class="stat-tile-lbl">Games Played</div></div>
          <div class="stat-tile"><div class="stat-tile-val">${unlocked}/${achs.length}</div><div class="stat-tile-lbl">Achievements</div></div>
          <div class="stat-tile"><div class="stat-tile-val">${global.NepaliPlayer.formatDuration(p.totalPlaySeconds)}</div><div class="stat-tile-lbl">Total Playtime</div></div>
        </div>
      `;

      const board = global.NepaliPlayer.getLocalLeaderboard();
      recordsBody.innerHTML = board.map((row) => `
        <tr>
          <td><a href="${row.game.url}" style="font-weight:600;color:var(--text-primary);">${row.game.title}</a></td>
          <td style="color:var(--text-secondary);">${row.game.categoryLabel}</td>
          <td><strong>${row.bestScore > 0 ? row.bestScore.toLocaleString() : '—'}</strong></td>
          <td>${row.plays}</td>
          <td>${row.wins}</td>
        </tr>
      `).join('');
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      global.NepaliPlayer.updateIdentity(nickInput.value, selectedAvatar);
      global.NepaliAchievements.showToast('Profile Saved', 'Updated local player identity.', '');
      renderAll();
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', async () => {
        if (!global.confirm('Reset all local high scores, XP, achievements, and profile data on this device?')) return;
        await global.NepaliStorage.resetAllData();
        global.location.reload();
      });
    }

    renderAll();
  }

  function hydrateAchievementsPage() {
    const grid = document.getElementById('achievements-grid');
    const summaryEl = document.getElementById('achievements-summary');
    if (!grid) return;
    const list = global.NepaliAchievements.getAllWithStatus();
    const unlocked = list.filter((a) => a.unlocked).length;
    if (summaryEl) {
      summaryEl.textContent = `${unlocked} of ${list.length} local achievements unlocked`;
    }
    grid.innerHTML = list.map((a) => `
      <article class="achievement-card${a.unlocked ? ' unlocked' : ''}">
        <div class="achievement-emblem">${a.iconSvg}</div>
        <div class="achievement-body">
          <h3>${a.title}</h3>
          <p>${a.desc}</p>
          <div class="achievement-meta">${a.unlocked ? 'UNLOCKED' : 'LOCKED'} · +${a.xp} XP</div>
        </div>
      </article>
    `).join('');
  }

  function boot() {
    if (global.NepaliNav) {
      global.NepaliNav.renderHeader();
      global.NepaliNav.renderFooter();
    }
    const page = document.body.dataset.page || '';
    if (page === 'home') hydrateHomePage();
    else if (page === 'games') hydrateGamesDirectory();
    else if (page === 'category') hydrateCategoryPage(document.body.dataset.category);
    else if (page === 'game') hydrateGamePage(document.body.dataset.gameId);
    else if (page === 'profile') hydrateProfilePage();
    else if (page === 'achievements') hydrateAchievementsPage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
