(function () {
  var root = document.documentElement;

  // Everything that is not plain text: titles, labels, screenshots and mail subjects.
  function apply(lang) {
    root.lang = root.dataset.lang = lang;
    var title = document.querySelector('title');
    document.title = title.getAttribute('data-' + lang) || document.title;
    ['aria-label', 'alt', 'src', 'href'].forEach(function (name) {
      document.querySelectorAll('[data-' + name + '-' + lang + ']').forEach(function (el) {
        el.setAttribute(name, el.getAttribute('data-' + name + '-' + lang));
      });
    });
    document.querySelectorAll('[data-set]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.set === lang));
    });
  }

  // An address with ?lang= keeps its language on the next pages without storing anything.
  var asked = new URLSearchParams(location.search).has('lang');
  function carry(lang) {
    if (!asked) return;
    var here = new URL(location.href);
    here.searchParams.set('lang', lang);
    history.replaceState(null, '', here);
    document.querySelectorAll('a[href]').forEach(function (a) {
      if (a.origin !== location.origin || a.getAttribute('href')[0] === '#') return;
      var to = new URL(a.href);
      to.searchParams.set('lang', lang);
      a.href = to.href;
    });
  }

  document.querySelectorAll('[data-set]').forEach(function (button) {
    button.addEventListener('click', function () {
      try { localStorage.setItem('lang', button.dataset.set); } catch (e) {}
      apply(button.dataset.set);
      carry(button.dataset.set);
    });
  });
  apply(root.dataset.lang);
  carry(root.dataset.lang);

  // Contents list: open on wide screens, folded on phones, and it marks the section being read.
  var details = document.querySelector('.doc details');
  if (details) {
    var wide = matchMedia('(min-width: 960px)');
    var fold = function () { details.open = wide.matches; };
    fold();
    wide.addEventListener('change', fold);
    var links = {};
    details.querySelectorAll('a').forEach(function (a) { links[a.hash.slice(1)] = a; });
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(links).forEach(function (id) { links[id].removeAttribute('aria-current'); });
        links[e.target.id].setAttribute('aria-current', 'location');
      });
    }, { rootMargin: '-15% 0px -70% 0px' });
    document.querySelectorAll('.doc article section[id]').forEach(function (s) { if (links[s.id]) seen.observe(s); });
  }

  // Keep the current page visible in an app's scrolling menu.
  var here = document.querySelector('.appbar nav [aria-current]');
  if (here) {
    var bar = here.parentElement;
    if (here.offsetLeft + here.offsetWidth > bar.clientWidth) bar.scrollLeft = here.offsetLeft - 24;
  }
})();
