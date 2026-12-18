/**
 * NEPALI ARCADE — Local Achievement System
 * Tracks 20 platform & game-specific milestones with live animated toasts.
 */
(function (global) {
  'use strict';

  const ACHIEVEMENTS = [
    { id: 'first-game', title: 'First Footstep', desc: 'Complete your first session in any Nepali Arcade game.', xp: 50, icon: 'flag' },
    { id: 'first-victory', title: 'First Victory', desc: 'Achieve a win or clear a stage in any game.', xp: 100, icon: 'trophy' },
    { id: 'mountain-explorer', title: 'Mountain Explorer', desc: 'Play at least 3 different Himalayan Adventure games.', xp: 120, icon: 'peak' },
    { id: 'city-navigator', title: 'Kathmandu Navigator', desc: 'Play at least 3 different Kathmandu & City games.', xp: 120, icon: 'city' },
    { id: 'festival-explorer', title: 'Festival Explorer', desc: 'Play all 4 Culture & Festivals games.', xp: 150, icon: 'lamp' },
    { id: 'heritage-keeper', title: 'Heritage Keeper', desc: 'Play all 3 Traditional Games.', xp: 150, icon: 'board' },
    { id: 'high-scorer', title: 'High Scorer', desc: 'Score 1,000 or more points in a single run.', xp: 100, icon: 'star' },
    { id: 'himalayan-sprinter', title: 'Alpine Sprinter', desc: 'Travel 500+ meters in Himalayan Rush.', xp: 120, icon: 'peak' },
    { id: 'everest-summiter', title: 'Top of the World', desc: 'Reach the 8,849m summit in Everest: Summit Quest.', xp: 200, icon: 'trophy' },
    { id: 'rapids-survivor', title: 'Rapids Captain', desc: 'Score 600+ in Trishuli Rapids.', xp: 110, icon: 'wave' },
    { id: 'annapurna-lens', title: 'Trail Photographer', desc: 'Photograph 5 landmarks in Trekking Trails Nepal.', xp: 110, icon: 'peak' },
    { id: 'ringroad-ace', title: 'Ring Road Ace', desc: 'Deliver 5 passengers in one Kathmandu Traffic run.', xp: 120, icon: 'city' },
    { id: 'puzzle-expert', title: 'Puzzle Expert', desc: 'Complete a courtyard in Kathmandu Explorer or level in Tihar Lights.', xp: 110, icon: 'lamp' },
    { id: 'momo-master', title: 'Momo Master', desc: 'Serve 5+ momo orders in a single Momo Master shift.', xp: 130, icon: 'star' },
    { id: 'bazaar-mogul', title: 'Bazaar Mogul', desc: 'Earn 2,500+ NPR in Bazaar Boss.', xp: 120, icon: 'city' },
    { id: 'kite-champion', title: 'Kite Champion', desc: 'Score 3 Changa Chet cuts in Dashain Kite Battle.', xp: 130, icon: 'flag' },
    { id: 'madal-virtuoso', title: 'Madal Virtuoso', desc: 'Achieve 80%+ accuracy on a Madal Rhythm track.', xp: 140, icon: 'music' },
    { id: 'lakhe-hero', title: 'Guardian of the Plaza', desc: 'Clear a stage in Lakhe Guardian.', xp: 130, icon: 'trophy' },
    { id: 'baghchal-strategist', title: 'Bagh-Chal Strategist', desc: 'Win a match in Bagh-Chal Arena.', xp: 150, icon: 'board' },
    { id: 'all-rounder', title: 'Nepali Arcade Legend', desc: 'Play at least 10 different games across the portal.', xp: 300, icon: 'trophy' }
  ];

  const ICONS = {
    flag: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 21V4"/><path d="M4 4h13l-2.5 5L17 14H4"/></svg>',
    trophy: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4a2 2 0 0 1-2-2V5h4"/><path d="M18 9h2a2 2 0 0 0 2-2V5h-4"/><path d="M6 4h12v6a6 6 0 0 1-12 0V4Z"/><path d="M12 16v5"/><path d="M8 21h8"/></svg>',
    peak: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 20 10 6l5 9 3-4 3 9H3Z"/></svg>',
    city: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M5 21V9l7-5 7 5v12"/><path d="M9 21v-6h6v6"/></svg>',
    lamp: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3c2 3 2 5 0 7-2-2-2-4 0-7Z"/><path d="M5 13h14a7 7 0 0 1-14 0Z"/><path d="M9 20h6"/></svg>',
    board: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 12h18M12 3v18"/></svg>',
    star: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>',
    wave: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M2 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/></svg>',
    music: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
  };

  function getUnlockedMap() {
    return (global.NepaliStorage && global.NepaliStorage.get('achievements', {})) || {};
  }

  function saveUnlockedMap(map) {
    if (global.NepaliStorage) {
      global.NepaliStorage.set('achievements', map);
    }
  }

  function ensureToastContainer() {
    let stack = document.getElementById('nepali-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'nepali-toast-stack';
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showToast(kicker, title, desc) {
    const stack = ensureToastContainer();
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.innerHTML =
      '<div class="toast-kicker">' + kicker + '</div>' +
      '<div class="toast-title">' + title + '</div>' +
      (desc ? '<div class="toast-desc">' + desc + '</div>' : '');
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px)';
      el.style.transition = 'opacity 220ms ease, transform 220ms ease';
      setTimeout(() => el.remove(), 250);
    }, 4200);
  }

  function unlock(id) {
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return null;
    const map = getUnlockedMap();
    if (map[id]) return null;
    map[id] = { unlockedAt: Date.now() };
    saveUnlockedMap(map);
    if (global.NepaliAudio) global.NepaliAudio.sfx.achievement();
    showToast('Achievement Unlocked · +' + def.xp + ' XP', def.title, def.desc);
    return def;
  }

  function evaluateRun(profile, run) {
    const newlyUnlocked = [];
    const tryUnlock = (id) => {
      const a = unlock(id);
      if (a) newlyUnlocked.push(a);
    };

    tryUnlock('first-game');
    if (run.won) tryUnlock('first-victory');
    if ((run.score || 0) >= 1000) tryUnlock('high-scorer');

    const playedIds = Object.keys(profile.statsByGame || {});
    if (playedIds.length >= 10) tryUnlock('all-rounder');

    if (global.NepaliRegistry) {
      const countCat = (cat) =>
        global.NepaliRegistry.getGamesByCategory(cat).filter((g) => profile.statsByGame && profile.statsByGame[g.id]).length;
      if (countCat('himalayan-adventure') >= 3) tryUnlock('mountain-explorer');
      if (countCat('kathmandu-city') >= 3) tryUnlock('city-navigator');
      if (countCat('culture-festivals') >= 4) tryUnlock('festival-explorer');
      if (countCat('traditional-games') >= 3) tryUnlock('heritage-keeper');
    }

    const m = run.metrics || {};
    if (run.gameId === 'himalayan-rush' && (m.distance || 0) >= 500) tryUnlock('himalayan-sprinter');
    if (run.gameId === 'everest-summit' && run.won) tryUnlock('everest-summiter');
    if (run.gameId === 'trishuli-rapids' && (run.score || 0) >= 600) tryUnlock('rapids-survivor');
    if (run.gameId === 'trekking-trails' && (m.photos || 0) >= 5) tryUnlock('annapurna-lens');
    if (run.gameId === 'kathmandu-traffic' && (m.deliveries || 0) >= 5) tryUnlock('ringroad-ace');
    if ((run.gameId === 'kathmandu-explorer' || run.gameId === 'tihar-lights') && (run.won || (m.levelsCleared || 0) >= 1)) tryUnlock('puzzle-expert');
    if (run.gameId === 'momo-master' && (m.orders || 0) >= 5) tryUnlock('momo-master');
    if (run.gameId === 'bazaar-boss' && (run.score || 0) >= 2500) tryUnlock('bazaar-mogul');
    if (run.gameId === 'dashain-kite' && (m.cuts || 0) >= 3) tryUnlock('kite-champion');
    if (run.gameId === 'madal-rhythm' && (m.accuracy || 0) >= 80) tryUnlock('madal-virtuoso');
    if (run.gameId === 'lakhe-guardian' && (run.won || (m.stagesCleared || 0) >= 1)) tryUnlock('lakhe-hero');
    if (run.gameId === 'bagh-chal' && run.won) tryUnlock('baghchal-strategist');

    return newlyUnlocked;
  }

  function getAllWithStatus() {
    const map = getUnlockedMap();
    return ACHIEVEMENTS.map((a) => ({
      ...a,
      iconSvg: ICONS[a.icon] || ICONS.star,
      unlocked: Boolean(map[a.id]),
      unlockedAt: map[a.id] ? map[a.id].unlockedAt : null
    }));
  }

  global.NepaliAchievements = {
    ACHIEVEMENTS,
    unlock,
    evaluateRun,
    getAllWithStatus,
    showToast
  };
})(window);
