/* details.js — one recipe, read by ?id= from the URL (Phase 2).
 *
 * The favorite button adds or removes this user's favorite and changes its own
 * label right away. A missing or non-numeric id shows a not-found state.
 */
(function () {
  'use strict';

  var session = Auth.requireRole('user');
  if (!session) {
    return;
  }

  var Recipes = window.Recipes;
  var UI = window.UI;

  var host = document.getElementById('recipe-detail');
  var id = UI.queryParam('id');
  var recipe = id ? Recipes.get(id) : null;

  Nav.render('recipes');
  UI.showFlash(document.getElementById('flash-area'));
  UI.unlockPage();

  if (!recipe) {
    UI.clear(host);
    document.title = 'Recipe Not Found | Recipe Finder';
    host.appendChild(UI.emptyState(
      'Recipe not found',
      'That recipe does not exist or may have been deleted.',
      'recipes.html',
      'Back to all recipes'
    ));
    return;
  }

  document.title = recipe.name + ' | Recipe Finder';

  function render() {
    UI.clear(host);
    var saved = Recipes.isFavorite(session.id, recipe.id);

    var article = UI.el('article', 'card recipe-detail');
    article.id = 'r-' + String(recipe.id).padStart(3, '0');
    article.setAttribute('aria-labelledby', 'recipe-title');

    var header = UI.el('header', 'recipe-header');
    var heading = UI.el('div');
    heading.appendChild(UI.el('span', 'badge', UI.courseLabel(recipe.course)));
    var title = UI.el('h2', '', recipe.name);
    title.id = 'recipe-title';
    heading.appendChild(title);
    heading.appendChild(UI.el('p', 'muted', UI.shortDescription(recipe)));

    var favoriteButton = UI.el('button',
      'btn ' + (saved ? 'btn-primary' : 'btn-outline') + ' favorite-button',
      saved ? '♥ In Favorites' : '♡ Add to Favorites');
    favoriteButton.type = 'button';
    favoriteButton.setAttribute('aria-pressed', saved ? 'true' : 'false');
    favoriteButton.addEventListener('click', function () {
      var nowSaved;
      try {
        nowSaved = Recipes.toggleFavorite(recipe.id);
      } catch (error) {
        window.alert(error.message);
        return;
      }
      render();
      var message = document.getElementById('favorite-status');
      if (message) {
        message.textContent = nowSaved
          ? 'Added to your favorites.'
          : 'Removed from your favorites.';
      }
    });

    header.appendChild(heading);
    header.appendChild(favoriteButton);
    article.appendChild(header);

    var ingredientsSection = UI.el('section');
    ingredientsSection.appendChild(UI.el('h3', '', 'Ingredients'));
    var list = UI.el('ul', 'ingredient-list');
    (recipe.ingredients || []).forEach(function (item) {
      var li = document.createElement('li');
      li.appendChild(UI.el('span', '', item.name));
      li.appendChild(UI.el('span', '', item.quantity));
      list.appendChild(li);
    });
    ingredientsSection.appendChild(list);
    article.appendChild(ingredientsSection);

    var stepsSection = UI.el('section');
    stepsSection.appendChild(UI.el('h3', '', 'Instructions'));
    var steps = UI.el('ol', 'steps-list');
    UI.instructionSteps(recipe).forEach(function (step) {
      steps.appendChild(UI.el('li', '', step));
    });
    stepsSection.appendChild(steps);
    article.appendChild(stepsSection);

    host.appendChild(article);
  }

  render();
}());