/* login.js — authenticate against stored users (Phase 2).
 *
 * HTML5 required does the empty-field check. JavaScript compares the stored
 * username and password hash and reports one generic message, so the form
 * never reveals which of the two was wrong. A logged-in visitor is redirected
 * to the home page for their role.
 */
(function () {
  'use strict';

  var Auth = window.Auth;
  var Storage = window.Storage;
  var Validation = window.Validation;
  var UI = window.UI;

  if (Auth.redirectIfLoggedIn()) {
    return;
  }

  var form = document.getElementById('login-form');
  var username = document.getElementById('username');
  var password = document.getElementById('password');
  var remember = document.getElementById('remember');
  var errorBox = document.getElementById('login-error');

  function showError(message) {
    Validation.setMessage(password, message || 'Invalid username or password.');
    if (errorBox) {
      errorBox.textContent = message || 'Invalid username or password.';
      errorBox.hidden = false;
    }
  }

  function clearError() {
    Validation.setMessage(password, '');
    if (errorBox) {
      errorBox.textContent = '';
      errorBox.hidden = true;
    }
  }

  username.addEventListener('input', clearError);
  password.addEventListener('input', clearError);

  Validation.watch(username, [Validation.notBlank]);
  Validation.watch(password, [Validation.notBlank]);

  Validation.handleSubmit(form, function () {
    clearError();
    var user = Auth.findUserByUsername(username.value);

    Auth.verifyPassword(user, password.value).then(function (matches) {
      if (!user || !matches) {
        showError('Invalid username or password.');
        return;
      }
      Auth.setSession(user, Boolean(remember && remember.checked));
      window.location.href = Auth.homeForRole(user.role);
    });
  });

  Nav.render('login');
  UI.showFlash(document.getElementById('flash-area'));
}());