/**
 * NEPALI ARCADE — Shared Navigation, Search Modal & Footer Renderer
 */
(function (global) {
  'use strict';

  const NAV_ITEMS = [
    { href: '/', label: 'Home' },
    { href: '/games/', label: 'All Games' },
    { href: '/category/himalayan-adventure/', label: 'Himalayas' },
    { href: '/category/kathmandu-city/', label: 'Kathmandu' },
    { href: '/category/culture-festivals/', label: 'Festivals' },
    { href: '/category/traditional-games/', label: 'Traditional' },
    { href: '/achievements/', label: 'Achievements' }
  ];

  function normalizePath(p) {
    if (!p) return '/';
    return p.endsWith('/') ? p : p + '/';
  }

  function renderHeader() {
    const mount = document.getElementById('site-header');
    if (!mount) return;
    const current = normalizePath(global.location.pathname.replace(/index\.html$/, ''));
    const profile = global.NepaliPlayer ? global.NepaliPlayer.getProfile() : { nickname: 'Player', avatar: 'sherpa', xp: 0 };
    const avatar = global.NepaliPlayer ? global.NepaliPlayer.getAvatarObj(profile.avatar) : { src: '/assets/images/avatars/sherpa.svg' };
    const lvl = global.NepaliPlayer ? global.NepaliPlayer.getLevelInfo(profile.xp) : { level: 1 };

    const navHtml = NAV_ITEMS.map((item) => {
      const isActive = item.href === '/' ? current === '/' : current.startsWith(item.href);
      return `<a href="${item.href}" class="nav-link${isActive ? ' active' : ''}">${item.label}</a>`;
    }).join('');

    mount.className = 'site-header';
    mount.innerHTML = `
      <div class="container header-inner">
        <a href="/" class="brand-link" aria-label="Nepali Arcade Home">
          <img src="/assets/branding/logo.svg" alt="" class="brand-logo" width="38" height="38">
          <span class="brand-text">
            <span class="brand-name">NEPALI ARCADE</span>
            <span class="brand-tagline">PLAY NEPAL. EXPLORE BEYOND.</span>
          </span>
        </a>

        <nav class="main-nav" aria-label="Primary navigation">
          ${navHtml}
        </nav>

        <div class="header-actions">
          <button type="button" class="icon-btn" id="open-search-btn" aria-label="Search games" title="Search Games (/)">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
          </button>
          <button type="button" class="icon-btn" id="header-mute-btn" aria-label="Toggle sound" title="Toggle Audio">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path id="mute-waves" d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>
          </button>
          <a href="/profile/" class="header-profile-pill" title="Player Profile">
            <img src="${avatar.src}" alt="" class="header-avatar" id="header-avatar-img">
            <span class="header-profile-meta">
              <span class="header-player-name" id="header-player-name">${escapeHtml(profile.nickname)}</span>
              <span class="header-player-lvl" id="header-player-lvl">LV.${lvl.level}</span>
            </span>
          </a>
          <button type="button" class="icon-btn mobile-menu-toggle" id="mobile-menu-toggle" aria-label="Open menu" aria-expanded="false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          </button>
        </div>
      </div>
      <div class="mobile-drawer" id="mobile-drawer" aria-label="Mobile navigation">
        ${navHtml}
        <a href="/profile/" class="nav-link">Player Profile</a>
        <a href="/about/" class="nav-link">About Nepali Arcade</a>
      </div>
    `;

    // Wire drawer toggle
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    // Wire mute button
    const muteBtn = document.getElementById('header-mute-btn');
    const syncMute = () => {
      const muted = global.NepaliAudio ? global.NepaliAudio.isMuted() : false;
      const waves = document.getElementById('mute-waves');
      if (waves) waves.style.opacity = muted ? '0.2' : '1';
      if (muteBtn) muteBtn.style.color = muted ? 'var(--accent-orange)' : '';
    };
    syncMute();
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        if (global.NepaliAudio) {
          global.NepaliAudio.ensureContext();
          global.NepaliAudio.toggleMute();
        }
      });
    }
    global.addEventListener('nepali-arcade:mute-change', syncMute);

    // Sync profile updates in header
    global.addEventListener('nepali-arcade:profile-change', (ev) => {
      const p = ev.detail;
      if (!p || !global.NepaliPlayer) return;
      const nEl = document.getElementById('header-player-name');
      const lEl = document.getElementById('header-player-lvl');
      const aEl = document.getElementById('header-avatar-img');
      if (nEl) nEl.textContent = p.nickname;
      if (lEl) lEl.textContent = 'LV.' + global.NepaliPlayer.getLevelInfo(p.xp).level;
      if (aEl) aEl.src = global.NepaliPlayer.getAvatarObj(p.avatar).src;
    });

    // Global Search Modal
    setupSearchModal();
  }

  function setupSearchModal() {
    let modal = document.getElementById('global-search-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'global-search-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML = `
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-label="Search Nepali Arcade Games">
          <div style="padding:14px;border-bottom:1px solid var(--border-subtle);display:flex;gap:10px;align-items:center;">
            <input type="search" id="global-search-input" class="search-input" style="padding-left:14px;" placeholder="Search 15 Nepali games by title, genre, or theme..." autocomplete="off">
            <button type="button" class="btn btn-ghost btn-sm" id="close-search-btn">Esc</button>
          </div>
          <div class="search-modal-results" id="global-search-results"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    const input = document.getElementById('global-search-input');
    const results = document.getElementById('global-search-results');

    const renderResults = (q) => {
      const list = global.NepaliRegistry ? global.NepaliRegistry.searchGames(q) : [];
      if (!list.length) {
        results.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:0.88rem;">No games match that search.</div>';
        return;
      }
      results.innerHTML = list.map((g) => `
        <a href="${g.url}" class="search-result-row">
          <img src="${g.cover}" alt="${g.title}">
          <div>
            <div style="font-weight:700;font-size:0.94rem;">${g.title}</div>
            <div style="font-size:0.78rem;color:var(--text-secondary);">${g.categoryLabel} · ${g.genre} · ${g.difficulty}</div>
          </div>
        </a>
      `).join('');
    };

    const open = () => {
      modal.classList.add('open');
      renderResults('');
      setTimeout(() => input.focus(), 40);
    };
    const close = () => {
      modal.classList.remove('open');
      input.value = '';
    };

    const openBtn = document.getElementById('open-search-btn');
    if (openBtn) openBtn.addEventListener('click', open);
    document.getElementById('close-search-btn').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
    input.addEventListener('input', () => renderResults(input.value));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) close();
      if ((e.key === '/' || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) &&
          !['INPUT', 'TEXTAREA'].includes((document.activeElement && document.activeElement.tagName) || '')) {
        e.preventDefault();
        open();
      }
    });
  }

  function renderFooter() {
    const mount = document.getElementById('site-footer');
    if (!mount) return;
    mount.className = 'site-footer';
    mount.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a href="/" class="brand-link">
              <img src="/assets/branding/logo.svg" alt="" class="brand-logo" width="36" height="36">
              <span class="brand-text">
                <span class="brand-name">NEPALI ARCADE</span>
                <span class="brand-tagline">PLAY NEPAL. EXPLORE BEYOND.</span>
              </span>
            </a>
            <p>An independent browser gaming universe of 15 original HTML5 games inspired by Nepal's peaks, valleys, festivals, and timeless traditions. Built to play instantly in any modern browser.</p>
          </div>
          <div class="footer-col">
            <h3>Explore</h3>
            <ul class="footer-links">
              <li><a href="/games/">All 15 Games</a></li>
              <li><a href="/category/himalayan-adventure/">Himalayan Adventure</a></li>
              <li><a href="/category/kathmandu-city/">Kathmandu &amp; City</a></li>
              <li><a href="/category/culture-festivals/">Culture &amp; Festivals</a></li>
              <li><a href="/category/traditional-games/">Traditional Games</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h3>Player Hub</h3>
            <ul class="footer-links">
              <li><a href="/profile/">Player Profile</a></li>
              <li><a href="/achievements/">Achievements</a></li>
              <li><a href="/games/himalayan-rush/">Flagship: Himalayan Rush</a></li>
              <li><a href="/games/bagh-chal/">Bagh-Chal Arena</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h3>Studio &amp; Legal</h3>
            <ul class="footer-links">
              <li><a href="/about/">About Nepali Arcade</a></li>
              <li><a href="/privacy/">Privacy Policy</a></li>
              <li><a href="/terms/">Terms of Use</a></li>
              <li><span style="color:var(--text-muted);font-size:0.82rem;">Contact: [studio-contact-placeholder]</span></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>&copy; 2026 Nepali Arcade. All games run 100% locally in your browser with local-only progress storage.</span>
          <span>Zero external trackers · Free static web architecture</span>
        </div>
      </div>
    `;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  global.NepaliNav = {
    renderHeader,
    renderFooter,
    escapeHtml
  };
})(window);
