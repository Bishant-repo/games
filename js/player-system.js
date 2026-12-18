/**
 * NEPALI ARCADE — Local Player Profile, Shared XP, Daily Challenges & Local Records
 * Stored strictly in localStorage + IndexedDB (zero external accounts or servers).
 */
(function (global) {
  'use strict';

  const AVATARS = [
    { id: 'sherpa', label: 'Sherpa Guide', src: '/assets/images/avatars/sherpa.svg' },
    { id: 'snow-leopard', label: 'Snow Leopard', src: '/assets/images/avatars/snow-leopard.svg' },
    { id: 'yak', label: 'Himalayan Yak', src: '/assets/images/avatars/yak.svg' },
    { id: 'pagoda', label: 'Patan Pagoda', src: '/assets/images/avatars/pagoda.svg' },
    { id: 'kite', label: 'Dashain Kite', src: '/assets/images/avatars/kite.svg' },
    { id: 'madal', label: 'Madal Drummer', src: '/assets/images/avatars/madal.svg' },
    { id: 'momo', label: 'Momo Chef', src: '/assets/images/avatars/momo.svg' },
    { id: 'everest', label: 'Everest Peak', src: '/assets/images/avatars/everest.svg' }
  ];

  const RANKS = [
    { minLevel: 1, title: 'Trail Novice' },
    { minLevel: 3, title: 'Valley Scout' },
    { minLevel: 6, title: 'Bazaar Regular' },
    { minLevel: 10, title: 'Sherpa Apprentice' },
    { minLevel: 15, title: 'Patan Artisan' },
    { minLevel: 22, title: 'Everest Pathfinder' },
    { minLevel: 30, title: 'Himalayan Legend' }
  ];

  const DAILY_POOL = [
    { id: 'rush-500', gameId: 'himalayan-rush', title: 'Travel 500m in Himalayan Rush', desc: 'Push past the pine ridge in a single run.', xp: 140, check: (r) => r.gameId === 'himalayan-rush' && (r.metrics && r.metrics.distance >= 500) },
    { id: 'momo-3', gameId: 'momo-master', title: 'Serve 3 orders in Momo Master', desc: 'Keep Kathmandu diners happy during a shift.', xp: 130, check: (r) => r.gameId === 'momo-master' && (r.metrics && r.metrics.orders >= 3) },
    { id: 'baghchal-win', gameId: 'bagh-chal', title: 'Win a match in Bagh-Chal Arena', desc: 'Outsmart the AI as Goats or Tigers.', xp: 160, check: (r) => r.gameId === 'bagh-chal' && r.won },
    { id: 'traffic-3', gameId: 'kathmandu-traffic', title: 'Complete 3 fares in Kathmandu Traffic', desc: 'Pick up and drop off passengers safely.', xp: 140, check: (r) => r.gameId === 'kathmandu-traffic' && (r.metrics && r.metrics.deliveries >= 3) },
    { id: 'kite-2', gameId: 'dashain-kite', title: 'Score 2 cuts in Dashain Kite Battle', desc: 'Win two Changa Chet sky clashes.', xp: 140, check: (r) => r.gameId === 'dashain-kite' && (r.metrics && r.metrics.cuts >= 2) },
    { id: 'coins-50', gameId: null, title: 'Score 500+ points in any game', desc: 'Post a strong score anywhere in Nepali Arcade.', xp: 110, check: (r) => (r.score || 0) >= 500 },
    { id: 'madal-play', gameId: 'madal-rhythm', title: 'Finish a track in Madal Rhythm', desc: 'Keep the beat through an entire folk track.', xp: 130, check: (r) => r.gameId === 'madal-rhythm' && (r.score || 0) >= 200 },
    { id: 'carrom-play', gameId: 'carrom-nepal', title: 'Pocket 4 coins in Carrom Nepal', desc: 'Line up sharp shots on the wooden board.', xp: 130, check: (r) => r.gameId === 'carrom-nepal' && (r.metrics && r.metrics.pocketed >= 4) },
    { id: 'dandi-60', gameId: 'dandi-biyo', title: 'Launch 60m+ in Dandi Biyo Legends', desc: 'Nail the sweet spot on your flick and strike.', xp: 125, check: (r) => r.gameId === 'dandi-biyo' && (r.score || 0) >= 60 },
    { id: 'tihar-clear', gameId: 'tihar-lights', title: 'Illuminate a level in Tihar Lights', desc: 'Complete a rangoli and light all diyos.', xp: 130, check: (r) => r.gameId === 'tihar-lights' && (r.won || (r.metrics && r.metrics.levelsCleared >= 1)) }
  ];

  function defaultProfile() {
    return {
      nickname: 'Himalayan Player',
      avatar: 'sherpa',
      xp: 0,
      gamesPlayed: 0,
      totalPlaySeconds: 0,
      favorites: [],
      recentlyPlayed: [],
      statsByGame: {},
      dailyCompleted: {} // { 'YYYY-MM-DD': ['id1', ...] }
    };
  }

  function getProfile() {
    const saved = global.NepaliStorage ? global.NepaliStorage.get('profile', null) : null;
    return Object.assign(defaultProfile(), saved || {});
  }

  function saveProfile(p) {
    if (global.NepaliStorage) global.NepaliStorage.set('profile', p);
    global.dispatchEvent(new CustomEvent('nepali-arcade:profile-change', { detail: p }));
    return p;
  }

  function getAvatarObj(id) {
    return AVATARS.find((a) => a.id === id) || AVATARS[0];
  }

  function getLevelInfo(xp) {
    // Progressive XP curve: Lv1->2 needs 200 XP, scaling smoothly
    let level = 1;
    let remaining = Math.max(0, Math.floor(xp || 0));
    let needed = 200;
    while (remaining >= needed && level < 50) {
      remaining -= needed;
      level++;
      needed = Math.floor(200 + (level - 1) * 90);
    }
    let rankTitle = RANKS[0].title;
    for (const r of RANKS) {
      if (level >= r.minLevel) rankTitle = r.title;
    }
    return {
      level,
      rankTitle,
      currentXpInLevel: remaining,
      xpForNextLevel: needed,
      progressPct: Math.min(100, Math.round((remaining / needed) * 100))
    };
  }

  function getLocalDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getDailyChallenges() {
    const dateKey = getLocalDateKey();
    let hash = 0;
    for (let i = 0; i < dateKey.length; i++) {
      hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
    }
    const picked = [];
    const used = new Set();
    let idx = hash % DAILY_POOL.length;
    while (picked.length < 3) {
      if (!used.has(idx)) {
        used.add(idx);
        picked.push(DAILY_POOL[idx]);
      }
      idx = (idx + 3) % DAILY_POOL.length;
    }
    const profile = getProfile();
    const doneIds = (profile.dailyCompleted && profile.dailyCompleted[dateKey]) || [];
    return {
      dateKey,
      challenges: picked.map((c) => ({
        ...c,
        completed: doneIds.includes(c.id)
      }))
    };
  }

  function getTimeUntilLocalMidnight() {
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const diffSec = Math.max(0, Math.floor((midnight - now) / 1000));
    const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
    const s = String(diffSec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  function updateIdentity(nickname, avatarId) {
    const p = getProfile();
    const clean = String(nickname || '').trim().slice(0, 24);
    if (clean) p.nickname = clean;
    if (AVATARS.some((a) => a.id === avatarId)) p.avatar = avatarId;
    return saveProfile(p);
  }

  function toggleFavorite(gameId) {
    const p = getProfile();
    const idx = p.favorites.indexOf(gameId);
    if (idx >= 0) {
      p.favorites.splice(idx, 1);
    } else {
      p.favorites.unshift(gameId);
    }
    saveProfile(p);
    return idx < 0;
  }

  function isFavorite(gameId) {
    return getProfile().favorites.includes(gameId);
  }

  function markRecentlyPlayed(gameId) {
    const p = getProfile();
    p.recentlyPlayed = [gameId, ...p.recentlyPlayed.filter((id) => id !== gameId)].slice(0, 8);
    if (!p.statsByGame[gameId]) {
      p.statsByGame[gameId] = { plays: 0, bestScore: 0, wins: 0, totalTimeSec: 0, lastPlayedAt: Date.now() };
    } else {
      p.statsByGame[gameId].lastPlayedAt = Date.now();
    }
    saveProfile(p);
  }

  function recordRun(run) {
    // run: { gameId, score, durationSec, won, metrics }
    const p = getProfile();
    const gameId = run.gameId;
    const score = Math.max(0, Math.round(run.score || 0));
    const durationSec = Math.max(1, Math.round(run.durationSec || 0));

    p.gamesPlayed += 1;
    p.totalPlaySeconds += durationSec;
    p.recentlyPlayed = [gameId, ...p.recentlyPlayed.filter((id) => id !== gameId)].slice(0, 8);

    const prev = p.statsByGame[gameId] || { plays: 0, bestScore: 0, wins: 0, totalTimeSec: 0, lastPlayedAt: 0 };
    const isNewRecord = score > prev.bestScore;
    p.statsByGame[gameId] = {
      plays: prev.plays + 1,
      bestScore: Math.max(prev.bestScore, score),
      wins: prev.wins + (run.won ? 1 : 0),
      totalTimeSec: prev.totalTimeSec + durationSec,
      lastPlayedAt: Date.now()
    };

    // Base XP calculation
    let earnedXp = 25 + Math.min(120, Math.floor(score / 15));
    if (run.won) earnedXp += 50;
    if (isNewRecord && score > 0) earnedXp += 35;

    // Evaluate daily challenges
    const daily = getDailyChallenges();
    const completedNow = [];
    if (!p.dailyCompleted) p.dailyCompleted = {};
    if (!p.dailyCompleted[daily.dateKey]) p.dailyCompleted[daily.dateKey] = [];
    for (const ch of daily.challenges) {
      if (!ch.completed && ch.check(run)) {
        p.dailyCompleted[daily.dateKey].push(ch.id);
        earnedXp += ch.xp;
        completedNow.push(ch);
        if (global.NepaliAchievements) {
          global.NepaliAchievements.showToast('Daily Challenge Complete · +' + ch.xp + ' XP', ch.title, '');
        }
      }
    }

    // Evaluate achievements
    let newAchievements = [];
    if (global.NepaliAchievements) {
      newAchievements = global.NepaliAchievements.evaluateRun(p, run);
      newAchievements.forEach((a) => { earnedXp += a.xp; });
    }

    const oldLvl = getLevelInfo(p.xp).level;
    p.xp += earnedXp;
    const newLvl = getLevelInfo(p.xp).level;
    saveProfile(p);

    if (newLvl > oldLvl && global.NepaliAchievements) {
      global.NepaliAchievements.showToast('Level Up!', 'Reached Level ' + newLvl, getLevelInfo(p.xp).rankTitle);
    }

    if (global.NepaliStorage) {
      global.NepaliStorage.logSession({
        gameId,
        score,
        durationSec,
        won: Boolean(run.won),
        earnedXp
      });
    }

    return {
      score,
      bestScore: p.statsByGame[gameId].bestScore,
      isNewRecord,
      earnedXp,
      completedChallenges: completedNow,
      newAchievements,
      levelInfo: getLevelInfo(p.xp)
    };
  }

  function getBestScore(gameId) {
    const p = getProfile();
    return (p.statsByGame[gameId] && p.statsByGame[gameId].bestScore) || 0;
  }

  function getTrendingGames(limit = 4) {
    const p = getProfile();
    const games = global.NepaliRegistry ? global.NepaliRegistry.GAMES.slice() : [];
    games.sort((a, b) => {
      const pa = (p.statsByGame[a.id] && p.statsByGame[a.id].plays) || 0;
      const pb = (p.statsByGame[b.id] && p.statsByGame[b.id].plays) || 0;
      if (pb !== pa) return pb - pa;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
    return games.slice(0, limit);
  }

  function getLocalLeaderboard() {
    const p = getProfile();
    if (!global.NepaliRegistry) return [];
    return global.NepaliRegistry.GAMES.map((g) => {
      const st = p.statsByGame[g.id] || { plays: 0, bestScore: 0, wins: 0, totalTimeSec: 0 };
      return {
        game: g,
        bestScore: st.bestScore,
        plays: st.plays,
        wins: st.wins,
        totalTimeSec: st.totalTimeSec
      };
    }).sort((a, b) => b.bestScore - a.bestScore || b.plays - a.plays);
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    if (s < 60) return s + 's';
    const m = Math.floor(s / 60);
    if (m < 60) return m + 'm ' + (s % 60) + 's';
    const h = Math.floor(m / 60);
    return h + 'h ' + (m % 60) + 'm';
  }

  global.NepaliPlayer = {
    AVATARS,
    getProfile,
    saveProfile,
    getAvatarObj,
    getLevelInfo,
    getDailyChallenges,
    getTimeUntilLocalMidnight,
    updateIdentity,
    toggleFavorite,
    isFavorite,
    markRecentlyPlayed,
    recordRun,
    getBestScore,
    getTrendingGames,
    getLocalLeaderboard,
    formatDuration
  };
})(window);
