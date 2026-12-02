/* storage.js — the single storage layer for Recipe Finder (Phase 2).
 *
 * Every other script reads and writes data through this file. No page script
 * touches localStorage or sessionStorage directly.
 *
 * localStorage tables (each one JSON array, one key per table):
 *   recipeFinder_users       -> { id, username, email, password, role }
 *   recipeFinder_recipes     -> { id, name, course, ingredients, description, createdBy }
 *   recipeFinder_favorites   -> { id, userId, recipeId }
 *
 * Counter keys (never reuse an id after a delete):
 *   recipeFinder_users_nextId, recipeFinder_recipes_nextId,
 *   recipeFinder_favorites_nextId
 *
 * sessionStorage:
 *   recipeFinder_session     -> { id, username, role }   (current login)
 *   recipeFinder_flash       -> one-shot message shown after a redirect
 *
 * localStorage (optional "remember me"):
 *   recipeFinder_remember    -> { id, username, role }
 */
(function (global) {
  'use strict';

  var PREFIX = 'recipeFinder_';
  var SESSION_KEY = PREFIX + 'session';
  var REMEMBER_KEY = PREFIX + 'remember';
  var FLASH_KEY = PREFIX + 'flash';

  function tableKey(table) {
    return PREFIX + table;
  }

  function counterKey(table) {
    return PREFIX + table + '_nextId';
  }

  /* Parse safely: missing or corrupted data behaves as an empty table. */
  function readJSON(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (raw === null) {
        return fallback;
      }
      var value = JSON.parse(raw);
      return value === null ? fallback : value;
    } catch (error) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    global.localStorage.setItem(key, JSON.stringify(value));
  }

  function getAll(table) {
    var rows = readJSON(tableKey(table), []);
    return Array.isArray(rows) ? rows : [];
  }

  function saveAll(table, rows) {
    writeJSON(tableKey(table), rows);
  }

  /* Read the counter, falling back to max(existing id) + 1 if it is missing. */
  function takeNextId(table) {
    var key = counterKey(table);
    var current = Number(global.localStorage.getItem(key));
    if (!Number.isFinite(current) || current < 1) {
      current = getAll(table).reduce(function (max, record) {
        var id = Number(record.id);
        return Number.isFinite(id) && id > max ? id : max;
      }, 0) + 1;
    }
    global.localStorage.setItem(key, String(current + 1));
    return current;
  }

  function getById(table, id) {
    var wanted = Number(id);
    var rows = getAll(table);
    for (var i = 0; i < rows.length; i += 1) {
      if (Number(rows[i].id) === wanted) {
        return rows[i];
      }
    }
    return null;
  }

  function insert(table, record) {
    var rows = getAll(table);
    var stored = {};
    Object.keys(record || {}).forEach(function (key) {
      stored[key] = record[key];
    });
    stored.id = takeNextId(table);
    rows.push(stored);
    saveAll(table, rows);
    return stored;
  }

  function update(table, id, changes) {
    var rows = getAll(table);
    var wanted = Number(id);
    var updated = null;

    for (var i = 0; i < rows.length; i += 1) {
      if (Number(rows[i].id) === wanted) {
        var merged = {};
        var existing = rows[i];
        Object.keys(existing).forEach(function (key) {
          merged[key] = existing[key];
        });
        Object.keys(changes || {}).forEach(function (key) {
          merged[key] = changes[key];
        });
        /* The id and the creator are immutable. */
        merged.id = existing.id;
        if (Object.prototype.hasOwnProperty.call(existing, 'createdBy')) {
          merged.createdBy = existing.createdBy;
        }
        rows[i] = merged;
        updated = merged;
        break;
      }
    }

    if (updated) {
      saveAll(table, rows);
    }
    return updated;
  }

  function remove(table, id) {
    var rows = getAll(table);
    var wanted = Number(id);
    var remaining = rows.filter(function (record) {
      return Number(record.id) !== wanted;
    });
    if (remaining.length === rows.length) {
      return false;
    }
    saveAll(table, remaining);
    return true;
  }

  function find(table, predicate) {
    return getAll(table).filter(predicate);
  }

  /* ---- session storage helpers (used only by auth.js) ---- */

  function getSessionRecord() {
    try {
      var raw = global.sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  function setSessionRecord(session) {
    global.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSessionRecord() {
    global.sessionStorage.removeItem(SESSION_KEY);
  }

  function getRememberedRecord() {
    var remembered = readJSON(REMEMBER_KEY, null);
    return remembered && typeof remembered === 'object' ? remembered : null;
  }

  function setRememberedRecord(session) {
    writeJSON(REMEMBER_KEY, session);
  }

  function clearRememberedRecord() {
    global.localStorage.removeItem(REMEMBER_KEY);
  }

  /* ---- one-shot flash message (used after redirects) ---- */

  function setFlash(message) {
    try {
      global.sessionStorage.setItem(FLASH_KEY, String(message));
    } catch (error) {
      /* A full/blocked sessionStorage must not break saving. */
    }
  }

  function consumeFlash() {
    try {
      var message = global.sessionStorage.getItem(FLASH_KEY);
      global.sessionStorage.removeItem(FLASH_KEY);
      return message;
    } catch (error) {
      return null;
    }
  }

  global.Storage = {
    getAll: getAll,
    getById: getById,
    insert: insert,
    update: update,
    remove: remove,
    find: find,
    setFlash: setFlash,
    consumeFlash: consumeFlash,
    session: {
      get: getSessionRecord,
      set: setSessionRecord,
      clear: clearSessionRecord,
      getRemembered: getRememberedRecord,
      setRemembered: setRememberedRecord,
      clearRemembered: clearRememberedRecord
    }
  };
}(window));