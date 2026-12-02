/* signup.js — create an account (Phase 2).
 *
 * HTML5 attributes validate the username, email, password and role. JavaScript
 * adds: whitespace-only values, password/confirm equality, and case-insensitive
 * unique username and email checks against stored users. The role picked here is
 * stored with the user; there is no Phase 1 "sign up as admin" checkbox.
 */
(function () {
  'use strict';

  var Auth = window.Auth;
  var Storage = window.Storage;
  var Validation = window.Validation;
  var UI = window.UI;

  /* A logged-in visitor has no reason to register again: send them home. */
if (Auth.redirectIfLoggedIn()) {
    return;
  }

  var form = document.getElementById('signup-form');
  var username = document.getElementById('username');
  var email = document.getElementById('email');
  var password = document.getElementById('password');
  var confirm = document.getElementById('confirm-password');
  var role = document.getElementById('role');

  Validation.watch(username, [Validation.notBlank, Validation.uniqueUsername]);
  Validation.watch(email, [Validation.notBlank, Validation.uniqueEmail]);
  Validation.watch(password, [Validation.notBlank]);
  Validation.watch(confirm, [
    Validation.notBlank,
    Validation.passwordsMatch(password, confirm)
  ]);

  /* Editing the password after confirming must re-check the confirmation. */
  password.addEventListener('input', function () {
    Validation.refresh(confirm);
  });
  password.addEventListener('change', function () {
    Validation.refresh(confirm);
  });

  Validation.handleSubmit(form, function () {
    /* The required select can only hold User or Administrator. */
    var roleValue = role.value;

    Auth.hashPassword(password.value).then(function (hash) {
      var user = Storage.insert('users', {
        username: username.value.trim(),
        email: email.value.trim(),
        password: hash,
        role: roleValue
      });

      Storage.setFlash('Account created for "' + user.username + '". Please log in.');
      window.location.href = 'login.html';
    });
  });

  Nav.render('signup');
  UI.showFlash(document.getElementById('flash-area'));
}());