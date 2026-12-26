// Runs before the page paints, so the text never flashes in the wrong language.
// English unless the visitor chose Spanish or the address asks for it (?lang=es).
(function () {
  var asked = new URLSearchParams(location.search).get('lang'), saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var ok = function (l) { return l === 'es' || l === 'en' ? l : null; };
  var lang = ok(asked) || ok(saved) || 'en';
  document.documentElement.lang = document.documentElement.dataset.lang = lang;
})();
