/* nav.js — the one navigation bar used by every page.
 *
 * Phase 1 had static guest/user/admin navbar variants. Phase 2 builds a single
 * navbar from the current session: guests see Home, Login and Sign up; users
 * see their pages; admins see theirs. The username and a Logout link are shown
 * while logged in. No page stores its own role-specific nav.
 */
(function (global) {
  'use strict';

  var LINKS = {
    guest: [
      { href: 'index.html', key: 'home', label: 'Home' },
      { href: 'login.html', key: 'login', label: 'Login' },
      { href: 'signup.html', key: 'signup', label: 'Sign Up' }
    ],
    user: [
      { href: 'index.html', key: 'home', label: 'Home' },
      { href: 'recipes.html', key: 'recipes', label: 'Browse Recipes' },
      { href: 'favorites.html', key: 'favorites', label: 'My Favorites' }
    ],
    admin: [
      { href: 'admin-dashboard.html', key: 'admin', label: 'Manage Recipes' },
      { href: 'recipe-form.html', key: 'add-recipe', label: 'Add Recipe' }
    ]
  };

  function render(currentKey) {
    var nav = document.getElementById('main-nav');
    var session = global.Auth.getSession();
    var role = session ? session.role : 'guest';
    var links = LINKS[role] || LINKS.guest;
    var logo = document.getElementById('site-logo');

    if (logo) {
      logo.href = role === 'admin' ? 'admin-dashboard.html' : 'index.html';
    }
    if (!nav) {
      return;
    }

    global.UI.clear(nav);

    links.forEach(function (item) {
      var link = document.createElement('a');
      link.href = item.href;
      link.textContent = item.label;
      if (item.key === currentKey) {
        link.setAttribute('aria-current', 'page');
      }
      nav.appendChild(link);
    });

    if (session) {
      var user = document.createElement('span');
      user.className = 'nav-user';
      user.textContent = session.username;
      nav.appendChild(user);

      var logout = document.createElement('a');
      logout.href = 'login.html';
      logout.textContent = 'Logout';
      logout.addEventListener('click', function (event) {
        event.preventDefault();
        global.Auth.clearSession();
        global.Storage.setFlash('You have been logged out.');
        global.location.href = 'login.html';
      });
      nav.appendChild(logout);
    }
  }

  global.Nav = { render: render };
}(window));