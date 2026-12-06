/* Document gates are handled by site.js, using the file map in site-config.js.
   This file stays so an older page that still references it does not 404.
   It does not add a second form. */
(function () {
  if (window.SITE_CONFIG || window.__dopBoot) return;
})();
