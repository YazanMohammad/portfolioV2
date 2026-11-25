/* Loads the design-kit modules from /assets and exposes them on window.__kit. A public file, so Vite never
   bundles or rewrites it; plain script/import() needs no 'unsafe-eval'. One failing module does not stop the rest. */
(async function () {
  var urls = ["/assets/system.js", "/assets/layout/layout.js", "/assets/motion/motion.js", "/assets/moments/moments.js"];
  var results = await Promise.allSettled(urls.map(function (u) { return import(u); }));
  window.__kit = {
    modules: results.map(function (r) { return r.status === "fulfilled" ? r.value : {}; }),
    errors: results.filter(function (r) { return r.status === "rejected"; }).map(function (r) { return r.reason; }),
  };
})();
