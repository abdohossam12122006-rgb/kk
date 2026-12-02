/* recipes.js — recipe and favorites business rules (Phase 2).
 *
 * Permissions are checked inside these functions, not only by hiding buttons.
 * A user who types an admin URL or id is still blocked here. All admins share
 * one catalogue: any administrator may edit or delete any recipe, while
 * createdBy is stored and never changed.
 */
(function (global) {
  'use strict';

  var Storage = global.Storage;

  function currentSession() {
    return global.Auth.getSession();
  }

  function isAdmin() {
    var session = currentSession();
    return Boolean(session) && session.role === 'admin';
  }

  /* ---- reads ---- */

  function allRecipes() {
    return Storage.getAll('recipes');
  }

  function getRecipe(id) {
    return Storage.getById('recipes', id);
  }

  function recipesByCreator(userId) {
    return Storage.find('recipes', function (recipe) {
      return Number(recipe.createdBy) === Number(userId);
    });
  }

  /* ---- writes: permission checks live here ---- */

  function createRecipe(data) {
    if (!isAdmin()) {
      throw new Error('Only an administrator can add recipes.');
    }
    var session = currentSession();
    return Storage.insert('recipes', {
      name: data.name,
      course: data.course,
      ingredients: data.ingredients,
      description: data.description,
      createdBy: session.id
    });
  }

  function updateRecipe(id, changes) {
    if (!isAdmin()) {
      throw new Error('Only an administrator can edit recipes.');
    }
    var existing = getRecipe(id);
    if (!existing) {
      throw new Error('Recipe not found.');
    }
    /* update() keeps id and createdBy unchanged. */
    var updated = Storage.update('recipes', id, {
      name: changes.name,
      course: changes.course,
      ingredients: changes.ingredients,
      description: changes.description
    });
    if (!updated) {
      throw new Error('Recipe not found.');
    }
    return updated;
  }

  function deleteRecipe(id) {
    if (!isAdmin()) {
      throw new Error('Only an administrator can delete recipes.');
    }
    if (!getRecipe(id)) {
      return false;
    }
    Storage.remove('recipes', id);
    /* Keep the tables consistent: remove favorites that point at it. */
    favoritesForRecipe(id).forEach(function (favorite) {
      Storage.remove('favorites', favorite.id);
    });
    return true;
  }

  /* ---- favorites ---- */

  function favoritesForRecipe(recipeId) {
    return Storage.find('favorites', function (favorite) {
      return Number(favorite.recipeId) === Number(recipeId);
    });
  }

  function favoriteFor(userId, recipeId) {
    var matches = Storage.find('favorites', function (favorite) {
      return Number(favorite.userId) === Number(userId) &&
        Number(favorite.recipeId) === Number(recipeId);
    });
    return matches.length ? matches[0] : null;
  }

  function favoritesForUser(userId) {
    return Storage.find('favorites', function (favorite) {
      return Number(favorite.userId) === Number(userId);
    });
  }

  function isFavorite(userId, recipeId) {
    return Boolean(favoriteFor(userId, recipeId));
  }

  /* A recipe can be a favorite only once per user. Two users are independent. */
  function addFavorite(recipeId) {
    var session = currentSession();
    if (!session || session.role !== 'user') {
      throw new Error('Only a signed-in user can save favorites.');
    }
    if (!getRecipe(recipeId)) {
      throw new Error('Recipe not found.');
    }
    if (favoriteFor(session.id, recipeId)) {
      return favoriteFor(session.id, recipeId);
    }
    return Storage.insert('favorites', {
      userId: session.id,
      recipeId: Number(recipeId)
    });
  }

  function removeFavorite(recipeId) {
    var session = currentSession();
    if (!session || session.role !== 'user') {
      throw new Error('Only a signed-in user can change favorites.');
    }
    var favorite = favoriteFor(session.id, recipeId);
    if (!favorite) {
      return false;
    }
    return Storage.remove('favorites', favorite.id);
  }

  function toggleFavorite(recipeId) {
    var session = currentSession();
    if (!session || session.role !== 'user') {
      throw new Error('Only a signed-in user can save favorites.');
    }
    if (isFavorite(session.id, recipeId)) {
      removeFavorite(recipeId);
      return false;
    }
    addFavorite(recipeId);
    return true;
  }

  /* Favorites store ids; the page looks up the recipe to display it. */
  function favoriteRecipesForUser(userId) {
    return favoritesForUser(userId).map(function (favorite) {
      return getRecipe(favorite.recipeId);
    }).filter(function (recipe) {
      return Boolean(recipe);
    });
  }

  /* ---- search: one predicate per filled criterion, combined with AND ---- */

  function searchRecipes(criteria) {
    var name = String(criteria.name || '').trim().toLowerCase();
    var ingredient = String(criteria.ingredient || '').trim().toLowerCase();
    var course = String(criteria.course || '').trim();

    return allRecipes().filter(function (recipe) {
      if (name && String(recipe.name).toLowerCase().indexOf(name) === -1) {
        return false;
      }
      if (course && recipe.course !== course) {
        return false;
      }
      if (ingredient) {
        var found = (recipe.ingredients || []).some(function (item) {
          return String(item.name).toLowerCase().indexOf(ingredient) !== -1;
        });
        if (!found) {
          return false;
        }
      }
      return true;
    });
  }

  global.Recipes = {
    all: allRecipes,
    get: getRecipe,
    byCreator: recipesByCreator,
    create: createRecipe,
    update: updateRecipe,
    remove: deleteRecipe,
    isFavorite: isFavorite,
    addFavorite: addFavorite,
    removeFavorite: removeFavorite,
    toggleFavorite: toggleFavorite,
    favoritesForUser: favoritesForUser,
    favoriteRecipesForUser: favoriteRecipesForUser,
    search: searchRecipes
  };
}(window));