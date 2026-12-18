/**
 * NEPALI ARCADE — Storage Manager
 * Dual-layer browser storage: localStorage for quick profile/settings +
 * IndexedDB for larger play session history & per-game save payloads.
 * Gracefully degrades if storage is restricted or full.
 */
(function (global) {
  'use strict';

  const LS_PREFIX = 'nepali_arcade_v1_';
  const IDB_NAME = 'NepaliArcadeDB';
  const IDB_VERSION = 1;
  const STORE_SESSIONS = 'sessions';
  const STORE_SAVES = 'game_saves';

  let memoryFallback = {};
  let dbPromise = null;

  function canUseLocalStorage() {
    try {
      const k = LS_PREFIX + '__probe__';
      global.localStorage.setItem(k, '1');
      global.localStorage.removeItem(k);
      return true;
    } catch (_) {
      return false;
    }
  }

  const hasLS = canUseLocalStorage();

  function get(key, fallback = null) {
    try {
      const raw = hasLS ? global.localStorage.getItem(LS_PREFIX + key) : memoryFallback[key];
      if (raw === null || raw === undefined) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function set(key, value) {
    try {
      const encoded = JSON.stringify(value);
      if (hasLS) {
        global.localStorage.setItem(LS_PREFIX + key, encoded);
      } else {
        memoryFallback[key] = encoded;
      }
      return true;
    } catch (_) {
      memoryFallback[key] = JSON.stringify(value);
      return false;
    }
  }

  function remove(key) {
    try {
      if (hasLS) global.localStorage.removeItem(LS_PREFIX + key);
      delete memoryFallback[key];
    } catch (_) {
      // ignore
    }
  }

  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve) => {
      if (!('indexedDB' in global)) {
        resolve(null);
        return;
      }
      try {
        const req = global.indexedDB.open(IDB_NAME, IDB_VERSION);
        req.onupgradeneeded = (ev) => {
          const db = ev.target.result;
          if (!db.objectStoreNames.contains(STORE_SESSIONS)) {
            const s = db.createObjectStore(STORE_SESSIONS, { keyPath: 'id', autoIncrement: true });
            s.createIndex('gameId', 'gameId', { unique: false });
            s.createIndex('timestamp', 'timestamp', { unique: false });
          }
          if (!db.objectStoreNames.contains(STORE_SAVES)) {
            db.createObjectStore(STORE_SAVES, { keyPath: 'gameId' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return dbPromise;
  }

  async function logSession(record) {
    const db = await openDB();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_SESSIONS, 'readwrite');
        tx.objectStore(STORE_SESSIONS).add({
          ...record,
          timestamp: Date.now()
        });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function getRecentSessions(limit = 20) {
    const db = await openDB();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_SESSIONS, 'readonly');
        const store = tx.objectStore(STORE_SESSIONS);
        const req = store.getAll();
        req.onsuccess = () => {
          const list = (req.result || []).sort((a, b) => b.timestamp - a.timestamp);
          resolve(list.slice(0, limit));
        };
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }

  async function saveGameState(gameId, data) {
    set('save_' + gameId, data);
    const db = await openDB();
    if (!db) return true;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_SAVES, 'readwrite');
        tx.objectStore(STORE_SAVES).put({ gameId, data, updatedAt: Date.now() });
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function loadGameState(gameId, fallback = null) {
    const db = await openDB();
    if (db) {
      const res = await new Promise((resolve) => {
        try {
          const tx = db.transaction(STORE_SAVES, 'readonly');
          const req = tx.objectStore(STORE_SAVES).get(gameId);
          req.onsuccess = () => resolve(req.result ? req.result.data : null);
          req.onerror = () => resolve(null);
        } catch (_) {
          resolve(null);
        }
      });
      if (res !== null) return res;
    }
    return get('save_' + gameId, fallback);
  }

  async function resetAllData() {
    try {
      if (hasLS) {
        const keys = [];
        for (let i = 0; i < global.localStorage.length; i++) {
          const k = global.localStorage.key(i);
          if (k && k.startsWith(LS_PREFIX)) keys.push(k);
        }
        keys.forEach((k) => global.localStorage.removeItem(k));
      }
      memoryFallback = {};
      const db = await openDB();
      if (db) {
        await new Promise((resolve) => {
          try {
            const tx = db.transaction([STORE_SESSIONS, STORE_SAVES], 'readwrite');
            tx.objectStore(STORE_SESSIONS).clear();
            tx.objectStore(STORE_SAVES).clear();
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
          } catch (_) {
            resolve(false);
          }
        });
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  global.NepaliStorage = {
    get,
    set,
    remove,
    logSession,
    getRecentSessions,
    saveGameState,
    loadGameState,
    resetAllData
  };
})(window);
