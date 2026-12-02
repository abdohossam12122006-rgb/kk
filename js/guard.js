/* guard.js — hide protected content until the page guard has passed.
 *
 * Loaded synchronously in <head> of protected pages. The page script removes
 * the class after Auth.requireRole() succeeds; a failed guard redirects while
 * the content is still hidden. If JavaScript is disabled this file never runs,
 * so the (empty) page stays visible and its <noscript> message is shown.
 */
(function (global) {
  'use strict';

  if (document.documentElement.getAttribute('data-guard')) {
    document.documentElement.classList.add('guard-pending');
  }
}(window));