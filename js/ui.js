/* ui.js — small DOM, formatting and message helpers shared by every page.
 *
 * All stored text is inserted with textContent, never innerHTML, so a value
 * such as "<script>" typed into a form cannot run on the page.
 */
(function (global) {
  'use strict';

  var COURSES = {
    appetizer: 'Appetizer',
    'main-course': 'Main Course',
    dessert: 'Dessert'
  };

  function el(tag, className, textValue) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (textValue !== undefined && textValue !== null) {
      node.textContent = String(textValue);
    }
    return node;
  }

  function clear(node) {
    if (!node) {
      return;
    }
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function courseLabel(value) {
    return COURSES[value] || value || '';
  }

  function formatRecipeId(id) {
    var number = Number(id);
    if (!Number.isFinite(number)) {
      return String(id);
    }
    return 'R-' + String(number).padStart(3, '0');
  }

  /* Instructions are stored one step per line. */
  function instructionSteps(recipe) {
    return String(recipe.description || '')
      .split(/\r?\n/)
      .map(function (line) { return line.trim(); })
      .filter(function (line) { return line !== ''; });
  }

  /* Cards show the first line, shortened when it is long. */
  function shortDescription(recipe) {
    var steps = instructionSteps(recipe);
    var first = steps.length ? steps[0] : '';
    return first.length > 140 ? first.slice(0, 137) + '...' : first;
  }

  function ingredientPreview(recipe) {
    return (recipe.ingredients || []).map(function (item) {
      return item.name;
    }).join(', ');
  }

  function queryParam(name) {
    return new URLSearchParams(global.location.search).get(name);
  }

  /* Show the one-shot message left by the previous page, if any. */
  function showFlash(container) {
    var message = global.Storage.consumeFlash();
    if (!message || !container) {
      return null;
    }
    var alert = el('div', 'alert alert-success', message);
    alert.setAttribute('role', 'status');
    alert.setAttribute('aria-live', 'polite');
    container.insertBefore(alert, container.firstChild);
    return alert;
  }

  /* Success message rendered without a redirect. */
  function showMessage(container, message) {
    if (!container) {
      return;
    }
    var old = container.querySelector('[data-flash]');
    if (old) {
      old.parentNode.removeChild(old);
    }
    var alert = el('div', 'alert alert-success', message);
    alert.setAttribute('role', 'status');
    alert.setAttribute('aria-live', 'polite');
    alert.setAttribute('data-flash', 'true');
    container.insertBefore(alert, container.firstChild);
  }

  function emptyState(title, message, actionHref, actionText) {
    var box = el('div', 'empty-state');
    box.appendChild(el('h2', '', title));
    box.appendChild(el('p', '', message));
    if (actionHref && actionText) {
      var link = el('a', 'btn btn-primary', actionText);
      link.href = actionHref;
      box.appendChild(link);
    }
    return box;
  }

  function unlockPage() {
    document.documentElement.classList.remove('guard-pending');
  }

  /* Build a recipe card used on Home, Browse and Favorites. */
  function recipeCard(recipe, options) {
    var settings = options || {};
    var card = el('article', 'card recipe-card');

    card.appendChild(el('span', 'badge', courseLabel(recipe.course)));
    card.appendChild(el('h3', '', recipe.name));
    card.appendChild(el('p', '', shortDescription(recipe)));

    if (settings.showIngredients !== false) {
      card.appendChild(el('p', 'card-ingredients muted', ingredientPreview(recipe)));
    }

    var actions = el('div', 'card-actions');
    var view = el('a', 'btn btn-primary', settings.viewText || 'View Recipe');
    view.href = settings.viewHref || ('recipe-details.html?id=' + encodeURIComponent(recipe.id));
    actions.appendChild(view);

    if (settings.actionLabel) {
      var action = el('button', settings.actionClass || 'btn btn-outline', settings.actionLabel);
      action.type = 'button';
      if (settings.onAction) {
        action.addEventListener('click', function () {
          settings.onAction(recipe, action);
        });
      }
      actions.appendChild(action);
    }

    card.appendChild(actions);
    return card;
  }

  global.UI = {
    el: el,
    clear: clear,
    courseLabel: courseLabel,
    formatRecipeId: formatRecipeId,
    instructionSteps: instructionSteps,
    shortDescription: shortDescription,
    ingredientPreview: ingredientPreview,
    queryParam: queryParam,
    showFlash: showFlash,
    showMessage: showMessage,
    emptyState: emptyState,
    unlockPage: unlockPage,
    recipeCard: recipeCard
  };
}(window));