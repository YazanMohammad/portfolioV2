/* Early boot flags the design kit needs before first paint. External (not inline) so a strict
   script-src 'self' CSP allows it. Loaded as a render-blocking classic script in <head>. */
(function () {
  var root = document.documentElement;
  root.classList.add("m-enter");
  setTimeout(function () { root.classList.add("m-enter-done"); }, 700);
  root.classList.add("mo-js");
  setTimeout(function () { root.classList.add("mo-safe"); }, 2500);
})();
