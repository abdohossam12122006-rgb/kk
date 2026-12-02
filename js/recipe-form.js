/* recipe-form.js — add and edit one recipe on a single page (Phase 2).
 *
 * Mode comes from the query string: recipe-form.html is Add; recipe-form.html?id=4
 * is Edit. Edit mode pre-fills every field, including one ingredient row per
 * stored ingredient. Saving inserts or updates through Recipes, which checks
 * the admin role again inside the write function.
 */
(function () {
  'use strict';

  var session = Auth.requireRole('admin');
  if (!session) {
    return;
  }

  var Recipes = window.Recipes;
  var Validation = window.Validation;
  var UI = window.UI;

  var form = document.getElementById('recipe-form');
  var heading = document.getElementById('form-heading');
  var idLine = document.getElementById('recipe-id-line');
  var nameInput = document.getElementById('recipe-name');
  var courseSelect = document.getElementById('course');
  var instructions = document.getElementById('instructions');
  var ingredientContainer = document.getElementById('ingredient-rows');
  var addButton = document.getElementById('add-ingredient');
  var saveButton = document.getElementById('save-recipe');

  var editingId = UI.queryParam('id');
  var recipe = editingId ? Recipes.get(editingId) : null;

  Nav.render('add-recipe');
  UI.showFlash(document.getElementById('flash-area'));

  if (editingId && !recipe) {
    /* Unknown id: never show an empty form that could create a new record. */
    form.hidden = true;
    heading.textContent = 'Edit Recipe';
    idLine.textContent = '';
    document.getElementById('not-found-host').appendChild(UI.emptyState(
      'Recipe not found',
      'That recipe does not exist or may have been deleted.',
      'admin-dashboard.html',
      'Back to Manage Recipes'
    ));
    UI.unlockPage();
    return;
  }

  var ingredients = new IngredientRows(ingredientContainer, addButton);

  if (recipe) {
    heading.textContent = 'Edit Recipe';
    document.title = 'Edit ' + recipe.name + ' | Recipe Finder';
    idLine.textContent = 'Recipe ID: ' + UI.formatRecipeId(recipe.id) + ' (system-generated)';
    nameInput.value = recipe.name;
    courseSelect.value = recipe.course;
    instructions.value = recipe.description;
    (recipe.ingredients || []).forEach(function (item) {
      ingredients.addRow(item.name, item.quantity);
    });
    saveButton.textContent = 'Save Changes';
  } else {
    heading.textContent = 'Add Recipe';
    document.title = 'Add Recipe | Recipe Finder';
    idLine.textContent = 'The recipe ID is generated automatically when you save.';
    ingredients.addRow();
    saveButton.textContent = 'Save Recipe';
  }

  ingredients.refreshRemoveButtons();

  Validation.watch(nameInput, [
    Validation.notBlank,
    Validation.uniqueRecipeName(nameInput, recipe ? recipe.id : null)
  ]);
  Validation.watch(instructions, [Validation.notBlank]);

  Validation.handleSubmit(form, function () {
    if (!ingredients.validate()) {
      /* Make the browser show the first invalid ingredient field. */
      var invalid = form.querySelector('.ingredient-row input:invalid');
      if (invalid) {
        invalid.reportValidity();
      } else {
        window.alert('Please fix the ingredient rows.');
      }
      return;
    }

    var data = {
      name: nameInput.value.trim(),
      course: courseSelect.value,
      ingredients: ingredients.values(),
      description: instructions.value.trim()
    };

    try {
      if (recipe) {
        Recipes.update(recipe.id, data);
        Storage.setFlash('"' + data.name + '" was updated successfully.');
      } else {
        Recipes.create(data);
        Storage.setFlash('"' + data.name + '" was added to the catalogue.');
      }
      window.location.href = 'admin-dashboard.html';
    } catch (error) {
      window.alert(error.message);
    }
  });

  UI.unlockPage();
}());