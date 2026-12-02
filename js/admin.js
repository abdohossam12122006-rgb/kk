/* admin.js — admin recipe list and delete confirmation (Phase 2).
 *
 * Lists every recipe from storage. Delete opens a dialog that names the recipe,
 * says it will be removed from the catalogue and from every user's favorites,
 * and warns that it cannot be undone. Cancel leaves the data untouched; only
 * Delete runs Recipes.remove(), which also cleans the favorites table.
 */
(function () {
  'use strict';

  var session = Auth.requireRole('admin');
  if (!session) {
    return;
  }

  var Recipes = window.Recipes;
  var UI = window.UI;

  var tableWrap = document.getElementById('table-wrap');
  var tbody = document.getElementById('recipe-rows');
  var emptyHost = document.getElementById('empty-host');
  var dialog = document.getElementById('delete-dialog');
  var dialogText = document.getElementById('delete-text');
  var cancelButton = document.getElementById('delete-cancel');
  var confirmButton = document.getElementById('delete-confirm-button');
  var pendingId = null;

  Nav.render('admin');
  UI.showFlash(document.getElementById('flash-area'));
  UI.unlockPage();

  function closeDialog() {
    pendingId = null;
    if (dialog && typeof dialog.close === 'function' && dialog.open) {
      dialog.close();
    } else if (dialog) {
      dialog.removeAttribute('open');
    }
  }

  function openDialog(recipe) {
    pendingId = recipe.id;
    dialogText.textContent = 'Delete "' + recipe.name + '"? It will be removed from '
      + 'the recipe catalogue and from every user\'s favorites. This data will be '
      + 'deleted permanently and the action cannot be undone.';
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', 'open');
    }
  }

  function render() {
    var recipes = Recipes.all();
    UI.clear(tbody);
    UI.clear(emptyHost);

    if (!recipes.length) {
      tableWrap.hidden = true;
      emptyHost.appendChild(UI.emptyState(
        'No recipes yet',
        'Click "Add New Recipe" to create the first one.',
        'recipe-form.html',
        '+ Add New Recipe'
      ));
      return;
    }

    tableWrap.hidden = false;
    recipes.forEach(function (recipe) {
      var row = document.createElement('tr');

      var idCell = document.createElement('th');
      idCell.scope = 'row';
      idCell.textContent = UI.formatRecipeId(recipe.id);
      row.appendChild(idCell);

      var nameCell = document.createElement('td');
      nameCell.textContent = recipe.name;
      row.appendChild(nameCell);

      var courseCell = document.createElement('td');
      courseCell.appendChild(UI.el('span', 'badge', UI.courseLabel(recipe.course)));
      row.appendChild(courseCell);

      var countCell = document.createElement('td');
      countCell.textContent = String((recipe.ingredients || []).length);
      row.appendChild(countCell);

      var actions = document.createElement('td');
      actions.className = 'actions';

      var edit = UI.el('a', 'btn btn-outline', 'Edit');
      edit.href = 'recipe-form.html?id=' + encodeURIComponent(recipe.id);
      edit.setAttribute('aria-label', 'Edit ' + recipe.name);
      actions.appendChild(edit);

      var remove = UI.el('button', 'btn btn-danger', 'Delete');
      remove.type = 'button';
      remove.setAttribute('aria-label', 'Delete ' + recipe.name);
      remove.addEventListener('click', function () {
        openDialog(recipe);
      });
      actions.appendChild(remove);

      row.appendChild(actions);
      tbody.appendChild(row);
    });
  }

  if (cancelButton) {
    cancelButton.addEventListener('click', closeDialog);
  }

  if (dialog) {
    dialog.addEventListener('cancel', function () {
      pendingId = null;
    });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        closeDialog();
      }
    });
  }

  if (confirmButton) {
    confirmButton.addEventListener('click', function () {
      if (pendingId === null) {
        closeDialog();
        return;
      }
      var recipe = Recipes.get(pendingId);
      var name = recipe ? recipe.name : 'Recipe';
      try {
        Recipes.remove(pendingId);
        Storage.setFlash('"' + name + '" was deleted permanently.');
      } catch (error) {
        window.alert(error.message);
      }
      closeDialog();
      render();
      UI.showFlash(document.getElementById('flash-area'));
    });
  }

  render();
}());