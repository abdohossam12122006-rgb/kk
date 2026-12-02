/* home.js — landing page (Phase 2).
 *
 * The navbar reflects the current session. Featured recipes are read from
 * storage; on a brand-new empty site the empty state explains what to do next.
 */
(function () {
  'use strict';

  var Auth = window.Auth;
  var Recipes = window.Recipes;
  var UI = window.UI;

  Nav.render('home');

  var session = Auth.getSession();
  var actions = document.getElementById('hero-actions');
  var status = document.getElementById('home-status');

  if (session && actions) {
    UI.clear(actions);
    var primary = UI.el('a', 'btn btn-primary',
      session.role === 'admin' ? 'Manage Recipes' : 'Browse All Recipes');
    primary.href = Auth.homeForRole(session.role);
    actions.appendChild(primary);

    var secondary = UI.el('a', 'btn btn-outline', 'View My Favorites');
    if (session.role === 'admin') {
      secondary.textContent = 'Add a Recipe';
      secondary.href = 'recipe-form.html';
    } else {
      secondary.href = 'favorites.html';
    }
    actions.appendChild(secondary);

    if (status) {
      status.textContent = 'Signed in as ' + session.username +
        ' (' + (session.role === 'admin' ? 'administrator' : 'user') + ').';
    }
  } else if (status) {
    status.textContent = 'You are browsing as a guest. Log in or sign up to save favorites.';
  }

  var grid = document.getElementById('featured-grid');
  if (!grid) {
    return;
  }

  var recipes = Recipes.all().slice(0, 3);
  UI.clear(grid);

  if (!recipes.length) {
    grid.parentNode.replaceChild(
      UI.emptyState(
        'No recipes yet',
        session && session.role === 'admin'
          ? 'Add the first recipe to start the catalogue.'
          : 'The catalogue is empty. Please check back after an administrator adds a recipe.',
        session && session.role === 'admin' ? 'recipe-form.html' : null,
        session && session.role === 'admin' ? '+ Add New Recipe' : null
      ),
      grid
    );
    return;
  }

  recipes.forEach(function (recipe) {
    grid.appendChild(UI.recipeCard(recipe, {
      showIngredients: false,
      viewText: 'View Recipe'
    }));
  });
}());