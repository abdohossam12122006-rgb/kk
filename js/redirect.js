/* redirect.js — forwards a Phase 1 state-variant page to its dynamic parent.
 *
 * Phase 2 renders empty and no-results states inside the real pages, so the
 * extra Phase 1 demo pages are kept as aliases. The target is stored in the
 * body's data-target attribute; the current query string is preserved so
 * recipe-form-edit.html?id=4 still opens that recipe.
 */
(function () {
  'use strict';

  function go() {
    var target = document.body.getAttribute('data-target');
    if (!target) {
      return;
    }
    window.location.replace(target + window.location.search);
  }

  if (document.body) {
    go();
  } else {
    document.addEventListener('DOMContentLoaded', go);
  }
}());