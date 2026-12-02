/* favorites.js — the signed-in user's saved recipes (Phase 2).
 *
 * Only favorites whose userId matches the session are shown. Remove deletes the
 * stored favorite and refreshes the list; an empty collection shows the
 * Phase 1 empty state.
 */
(function () {
  'use strict';

  var session = Auth.requireRole('user');
  if (!session) {
    return;
  }

  var Recipes = window.Recipes;
  var UI = window.UI;

  var countLine = document.getElementById('favorites-count');
  var grid = document.getElementById('favorites-grid');
  var emptyHost = document.getElementById('favorites-empty');

  Nav.render('favorites');
  UI.showFlash(document.getElementById('flash-area'));
  UI.unlockPage();

  function render() {
    var recipes = Recipes.favoriteRecipesForUser(session.id);
    UI.clear(grid);
    UI.clear(emptyHost);

    countLine.textContent = recipes.length +
      (recipes.length === 1 ? ' saved recipe' : ' saved recipes');

    if (!recipes.length) {
      grid.hidden = true;
      emptyHost.appendChild(UI.emptyState(
        'No favorites yet',
        'You have not saved any recipes. Start exploring!',
        'recipes.html',
        'Browse Recipes'
      ));
      return;
    }

    grid.hidden = false;
    recipes.forEach(function (recipe) {
      grid.appendChild(UI.recipeCard(recipe, {
        actionLabel: 'Remove',
        actionClass: 'btn btn-danger',
        onAction: function (record) {
          try {
            Recipes.removeFavorite(record.id);
          } catch (error) {
            window.alert(error.message);
            return;
          }
          render();
        }
      }));
    });
  }

  render();
}());