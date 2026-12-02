/* auth.js — login session helpers and password hashing.
 *
 * The session stores only id, username and role. Passwords never go in the
 * session. sessionStorage is the primary session store; the optional
 * "remember me" copy lives in localStorage.
 */
(function (global) {
  'use strict';

  var Storage = global.Storage;

  function publicUser(user) {
    return {
      id: user.id,
      username: user.username,
      role: user.role
    };
  }

  function setSession(user, remember) {
    var session = publicUser(user);
    Storage.session.set(session);
    if (remember) {
      Storage.session.setRemembered(session);
    } else {
      Storage.session.clearRemembered();
    }
    return session;
  }

  function getSession() {
    var session = Storage.session.get();
    if (session && session.id !== undefined && session.id !== null) {
      return session;
    }
    /* A remembered login restores the session in a new tab. */
    var remembered = Storage.session.getRemembered();
    if (remembered && remembered.id !== undefined && remembered.id !== null) {
      Storage.session.set(remembered);
      return remembered;
    }
    return null;
  }

  function clearSession() {
    Storage.session.clear();
    Storage.session.clearRemembered();
  }

  function homeForRole(role) {
    return role === 'admin' ? 'admin-dashboard.html' : 'recipes.html';
  }

  /* Guests are sent to login. Returns the session or null. */
  function requireLogin() {
    var session = getSession();
    if (!session) {
      global.location.replace('login.html');
      return null;
    }
    return session;
  }

  /* Role guard. Guests go to login; a wrong role goes to access-denied. */
  function requireRole(role) {
    var session = getSession();
    if (!session) {
      global.location.replace('login.html');
      return null;
    }
    if (session.role !== role) {
      global.location.replace('access-denied.html');
      return null;
    }
    return session;
  }

  /* Used by login/sign-up: an already logged-in visitor goes to their home. */
  function redirectIfLoggedIn() {
    var session = getSession();
    if (session) {
      global.location.replace(homeForRole(session.role));
      return true;
    }
    return false;
  }

  function findUserByUsername(username) {
    var wanted = String(username).trim().toLowerCase();
    var matches = Storage.find('users', function (user) {
      return String(user.username).toLowerCase() === wanted;
    });
    return matches.length ? matches[0] : null;
  }

  function findUserByEmail(email) {
    var wanted = String(email).trim().toLowerCase();
    var matches = Storage.find('users', function (user) {
      return String(user.email).toLowerCase() === wanted;
    });
    return matches.length ? matches[0] : null;
  }

  /* Small non-cryptographic fallback for browsers without Web Crypto.
     It still avoids storing the plain password; modern browsers use SHA-256. */
  function fallbackHash(text) {
    var h1 = 0xdeadbeef;
    var h2 = 0x41c6ce57;
    for (var i = 0; i < text.length; i += 1) {
      var code = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ code, 2654435761);
      h2 = Math.imul(h2 ^ code, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return 'fallback$' + (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
  }

  function hashPassword(password) {
    var text = String(password);
    if (global.crypto && global.crypto.subtle && global.TextEncoder) {
      var data = new global.TextEncoder().encode(text);
      return global.crypto.subtle.digest('SHA-256', data).then(function (buffer) {
        return Array.prototype.map.call(new Uint8Array(buffer), function (byte) {
          return ('0' + byte.toString(16)).slice(-2);
        }).join('');
      });
    }
    return Promise.resolve(fallbackHash(text));
  }

  function verifyPassword(user, password) {
    return hashPassword(password).then(function (hash) {
      return Boolean(user) && user.password === hash;
    });
  }

  global.Auth = {
    setSession: setSession,
    getSession: getSession,
    clearSession: clearSession,
    homeForRole: homeForRole,
    requireLogin: requireLogin,
    requireRole: requireRole,
    redirectIfLoggedIn: redirectIfLoggedIn,
    findUserByUsername: findUserByUsername,
    findUserByEmail: findUserByEmail,
    hashPassword: hashPassword,
    verifyPassword: verifyPassword
  };
}(window));