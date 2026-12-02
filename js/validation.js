/* validation.js — shared JavaScript validation helpers (Phase 2).
 *
 * HTML5 attributes own every rule they can express (required, type, minlength,
 * maxlength, pattern, select options). This file only covers what attributes
 * cannot do: whitespace-only text, comparing two fields, and checks against
 * stored data or rows created at run time.
 *
 * Every failing check is reported with field.setCustomValidity(message), so the
 * browser blocks the submit and shows the message exactly like its own. Checks
 * run on input, on change, and again on submit.
 */
(function (global) {
  'use strict';

  var SPACE_MESSAGE = 'Please enter a value, not only spaces.';

  function trimmedValue(field) {
    return field ? field.value.trim() : '';
  }

  /* Reject text that is only spaces. Empty values belong to `required`. */
  function notBlank(field) {
    if (!field || field.disabled) {
      return '';
    }
    var raw = field.value;
    if (raw !== '' && raw.trim() === '') {
      return SPACE_MESSAGE;
    }
    return '';
  }

  /* Run every check registered on a field and apply the first message. */
  function refresh(field) {
    if (!field || !field.setCustomValidity) {
      return true;
    }
    var checks = field._validationChecks || [];
    var message = '';
    for (var i = 0; i < checks.length; i += 1) {
      message = checks[i](field) || '';
      if (message) {
        break;
      }
    }
    field.setCustomValidity(message);
    return message === '';
  }

  function refreshAll(fields) {
    var ok = true;
    Array.prototype.forEach.call(fields || [], function (field) {
      if (!refresh(field)) {
        ok = false;
      }
    });
    return ok;
  }

  /* Register checks and wire input/change. Safe to call more than once. */
  function watch(field, checks) {
    if (!field) {
      return;
    }
    field._validationChecks = (field._validationChecks || []).concat(checks || []);
    if (!field._validationWired) {
      field._validationWired = true;
      field.addEventListener('input', function () {
        refresh(field);
      });
      field.addEventListener('change', function () {
        refresh(field);
      });
    }
    refresh(field);
  }

  /* Set a one-off message that is not part of the registered checks. */
  function setMessage(field, message) {
    if (field && field.setCustomValidity) {
      field.setCustomValidity(message || '');
    }
  }

  /* Run every watched field, then let the browser check the HTML5 rules. */
  function validateForm(form) {
    refreshAll(form.querySelectorAll('input, select, textarea'));
    return form.checkValidity();
  }

  function handleSubmit(form, onValid) {
    form.addEventListener('submit', function (event) {
      /* Always cancel the GET navigation; saving is done in JavaScript. */
      event.preventDefault();
      if (!validateForm(form)) {
        if (form.reportValidity) {
          form.reportValidity();
        }
        return;
      }
      onValid();
    });
  }

  /* Confirm-password check, re-run whenever either password field changes. */
  function passwordsMatch(passwordField, confirmField) {
    return function () {
      if (!confirmField.value) {
        return '';
      }
      return confirmField.value === passwordField.value
        ? ''
        : 'Passwords do not match.';
    };
  }

  function uniqueUsername(field) {
    var value = trimmedValue(field).toLowerCase();
    if (!value) {
      return '';
    }
    var existing = global.Auth.findUserByUsername(value);
    return existing ? 'That username is already taken.' : '';
  }

  function uniqueEmail(field) {
    var value = trimmedValue(field).toLowerCase();
    if (!value) {
      return '';
    }
    var existing = global.Auth.findUserByEmail(value);
    return existing ? 'That email address is already registered.' : '';
  }

  /* Recipe name must be unique, ignoring case, except for the edited record. */
  function uniqueRecipeName(field, editingId) {
    return function () {
      var value = trimmedValue(field).toLowerCase();
      if (!value) {
        return '';
      }
      var match = global.Storage.find('recipes', function (recipe) {
        return String(recipe.name).trim().toLowerCase() === value;
      })[0];
      if (match && Number(match.id) !== Number(editingId)) {
        return 'A recipe with this name already exists.';
      }
      return '';
    };
  }

  /* Ingredient names inside one recipe must be different (ignoring case). */
  function duplicateIngredientName(input, getInputs) {
    return function () {
      var value = trimmedValue(input).toLowerCase();
      if (!value) {
        return '';
      }
      var inputs = getInputs();
      for (var i = 0; i < inputs.length; i += 1) {
        if (inputs[i] !== input && trimmedValue(inputs[i]).toLowerCase() === value) {
          return 'The same ingredient cannot appear twice in one recipe.';
        }
      }
      return '';
    };
  }

  global.Validation = {
    SPACE_MESSAGE: SPACE_MESSAGE,
    notBlank: notBlank,
    trimmedValue: trimmedValue,
    refresh: refresh,
    refreshAll: refreshAll,
    watch: watch,
    setMessage: setMessage,
    validateForm: validateForm,
    handleSubmit: handleSubmit,
    passwordsMatch: passwordsMatch,
    uniqueUsername: uniqueUsername,
    uniqueEmail: uniqueEmail,
    uniqueRecipeName: uniqueRecipeName,
    duplicateIngredientName: duplicateIngredientName
  };
}(window));