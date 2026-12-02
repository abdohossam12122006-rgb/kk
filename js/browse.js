/* browse.js — recipe browse and search, user only (Phase 2).
 *
 * The three filled filters combine with AND. Matching ignores case and works on
 * part of a word. An empty filter is ignored, so an empty search shows every
 * recipe (recorded in the README). Results use the same card layout as the full
 * list, the count is announced, and Clear resets the filters.
 */
(function () {
  'use strict';

  var session = Auth.requireRole('user');
  if (!session) {
    return;
  }

  var Recipes = window.Recipes;
  var UI = window.UI;

  var form = document.getElementById('search-form');
  var nameInput = document.getElementById('name');
  var ingredientInput = document.getElementById('ingredient');
  var courseSelect = document.getElementById('course');
  var status = document.getElementById('results-status');
  var grid = document.getElementById('recipe-grid');
  var emptyHost = document.getElementById('empty-host');

  function readCriteria() {
    return {
      name: nameInput.value,
      ingredient: ingredientInput.value,
      course: courseSelect.value
    };
  }

  function hasFilters(criteria) {
    return Boolean(criteria.name.trim() || criteria.ingredient.trim() || criteria.course);
  }

  function render() {
    var criteria = readCriteria();
    var results = Recipes.search(criteria);
    var total = Recipes.all().length;

    UI.clear(grid);
    UI.clear(emptyHost);

    if (!total) {
      status.textContent = '0 recipes found';
      emptyHost.appendChild(UI.emptyState(
        'No recipes yet',
        'The catalogue is empty. An administrator needs to add a recipe first.'
      ));
      grid.hidden = true;
      return;
    }

    grid.hidden = false;

    if (!results.length) {
      status.textContent = '0 recipes found';
      emptyHost.appendChild(UI.emptyState(
        'No recipes found',
        'Try a different name, ingredient or course.',
        'recipes.html',
        'Back to all recipes'
      ));
      return;
    }

    status.textContent = hasFilters(criteria)
      ? 'Showing ' + results.length + ' of ' + total + ' recipes'
      : 'Showing ' + results.length + (results.length === 1 ? ' recipe' : ' recipes');

    results.forEach(function (recipe) {
      var card = UI.recipeCard(recipe, {
        actionLabel: Recipes.isFavorite(session.id, recipe.id)
          ? '♥ In Favorites'
          : '♡ Add to Favorites',
        actionClass: 'btn btn-outline fav-label',
        onAction: function (record, button) {
          try {
            var saved = Recipes.toggleFavorite(record.id);
            button.textContent = saved ? '♥ In Favorites' : '♡ Add to Favorites';
            button.classList.toggle('is-favorite', saved);
          } catch (error) {
            window.alert(error.message);
          }
        }
      });
      grid.appendChild(card);
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    render();
  });

  form.addEventListener('reset', function () {
    /* The reset happens after this handler, so read the fields on the next tick. */
    window.setTimeout(render, 0);
  });

  courseSelect.addEventListener('change', render);
  nameInput.addEventListener('input', render);
  ingredientInput.addEventListener('input', render);

  Nav.render('recipes');
  UI.showFlash(document.getElementById('flash-area'));
  UI.unlockPage();
  render();
}());