/* access-denied.js — safe home link for the current role (Phase 2). */
(function () {
  'use strict';

  var Auth = window.Auth;

  Nav.render('');

  var session = Auth.getSession();
  var link = document.getElementById('denied-home');
  if (link && session) {
    link.href = Auth.homeForRole(session.role);
  }
}());