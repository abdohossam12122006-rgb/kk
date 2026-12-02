/* ingredient-rows.js — repeatable ingredient name/quantity rows.
 *
 * Phase 2: the form starts with one row. "Add ingredient" creates more, each
 * with a remove button, and the last remaining row cannot be removed. Rows
 * created at run time carry the same HTML5 attributes as the first row.
 */
(function (global) {
  'use strict';

  var Validation = global.Validation;
  var UI = global.UI;

  var NAME_MIN = 2;
  var NAME_MAX = 40;

  function Ingredients(container, addButton) {
    this.container = container;
    this.addButton = addButton;
    this.counter = 0;
    this.rows = [];

    var self = this;
    if (addButton) {
      addButton.addEventListener('click', function () {
        self.addRow();
        self.refreshRemoveButtons();
      });
    }
  }

  Ingredients.prototype.createRow = function (name, quantity) {
    var self = this;
    this.counter += 1;
    var index = this.counter;

    var row = document.createElement('div');
    row.className = 'ingredient-row';

    var nameGroup = document.createElement('div');
    nameGroup.className = 'form-group';
    var nameLabel = document.createElement('label');
    nameLabel.setAttribute('for', 'ingredient-name-' + index);
    nameLabel.textContent = 'Ingredient name ';
    var nameReq = UI.el('span', 'req', '*');
    nameReq.setAttribute('aria-hidden', 'true');
    nameLabel.appendChild(nameReq);
    var nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.id = 'ingredient-name-' + index;
    nameInput.name = 'ingredient-name-' + index;
    nameInput.required = true;
    nameInput.minLength = NAME_MIN;
    nameInput.maxLength = NAME_MAX;
    nameInput.placeholder = 'e.g. Flour';
    nameInput.value = name || '';
    nameGroup.appendChild(nameLabel);
    nameGroup.appendChild(nameInput);

    var qtyGroup = document.createElement('div');
    qtyGroup.className = 'form-group';
    var qtyLabel = document.createElement('label');
    qtyLabel.setAttribute('for', 'ingredient-qty-' + index);
    qtyLabel.textContent = 'Quantity ';
    var qtyReq = UI.el('span', 'req', '*');
    qtyReq.setAttribute('aria-hidden', 'true');
    qtyLabel.appendChild(qtyReq);
    var qtyInput = document.createElement('input');
    qtyInput.type = 'text';
    qtyInput.id = 'ingredient-qty-' + index;
    qtyInput.name = 'ingredient-qty-' + index;
    qtyInput.required = true;
    qtyInput.placeholder = 'e.g. 2 cups';
    qtyInput.value = quantity || '';
    qtyGroup.appendChild(qtyLabel);
    qtyGroup.appendChild(qtyInput);

    var removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'btn btn-outline ingredient-remove';
    removeButton.textContent = 'Remove';
    removeButton.addEventListener('click', function () {
      self.removeRow(row);
    });

    row.appendChild(nameGroup);
    row.appendChild(qtyGroup);
    row.appendChild(removeButton);

    var entry = {
      row: row,
      nameInput: nameInput,
      qtyInput: qtyInput,
      removeButton: removeButton
    };
    this.rows.push(entry);
    this.container.appendChild(row);

    /* Whitespace-only text and duplicate names are JavaScript rules. */
    Validation.watch(nameInput, [
      Validation.notBlank,
      Validation.duplicateIngredientName(nameInput, function () {
        return self.nameInputs();
      })
    ]);
    Validation.watch(qtyInput, [Validation.notBlank]);

    nameInput.addEventListener('input', function () {
      self.refreshNames();
    });

    return entry;
  };

  Ingredients.prototype.addRow = function (name, quantity) {
    var entry = this.createRow(name, quantity);
    this.refreshRemoveButtons();
    return entry;
  };

  Ingredients.prototype.nameInputs = function () {
    return this.rows.map(function (entry) {
      return entry.nameInput;
    });
  };

  Ingredients.prototype.refreshNames = function () {
    this.rows.forEach(function (entry) {
      Validation.refresh(entry.nameInput);
    });
  };

  Ingredients.prototype.removeRow = function (row) {
    if (this.rows.length <= 1) {
      return;
    }
    for (var i = 0; i < this.rows.length; i += 1) {
      if (this.rows[i].row === row) {
        this.rows.splice(i, 1);
        break;
      }
    }
    row.parentNode.removeChild(row);
    this.refreshRemoveButtons();
    this.refreshNames();
  };

  Ingredients.prototype.refreshRemoveButtons = function () {
    var onlyOne = this.rows.length <= 1;
    this.rows.forEach(function (entry) {
      entry.removeButton.disabled = onlyOne;
      entry.removeButton.textContent = onlyOne ? 'Keep one ingredient' : 'Remove';
    });
  };

  Ingredients.prototype.validate = function () {
    var ok = true;
    var seen = {};
    this.rows.forEach(function (entry) {
      if (!Validation.refresh(entry.nameInput)) {
        ok = false;
      }
      if (!Validation.refresh(entry.qtyInput)) {
        ok = false;
      }
      var key = entry.nameInput.value.trim().toLowerCase();
      if (key) {
        if (seen[key]) {
          ok = false;
        }
        seen[key] = true;
      }
    });
    return ok;
  };

  Ingredients.prototype.values = function () {
    return this.rows.map(function (entry) {
      return {
        name: entry.nameInput.value.trim(),
        quantity: entry.qtyInput.value.trim()
      };
    });
  };

  global.IngredientRows = Ingredients;
}(window));