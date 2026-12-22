// Registers the offline worker. When a new version takes over an open page, the app shows a reload notice
// instead of switching under the person in the middle of practice.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    var had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!had) { had = true; return; }
      window.dispatchEvent(new Event('relnback-update'));
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
      var last = Date.now();
      // Installed apps can stay open for days: look for a new version when brought back, at most once an hour.
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible' && Date.now() - last > 3600000) {
          last = Date.now();
          reg.update().catch(function () { /* offline */ });
        }
      });
    }).catch(function () { /* offline mode unavailable */ });
  });
}
