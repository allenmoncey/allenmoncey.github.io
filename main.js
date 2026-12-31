(function () {
  // split-pages redirect
  var moved = { '#work': 'work.html', '#publications': 'publications.html', '#news': 'news.html', '#lab': 'hardware.html' };
  var here = location.pathname.split('/').pop();
  if ((here === '' || here === 'index.html') && moved[location.hash]) { location.replace(moved[location.hash]); return; }
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('navlinks');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    });
  }
  var links = window.PROJECT_LINKS || {};
  document.querySelectorAll('[data-code]').forEach(function (el) {
    var url = links[el.getAttribute('data-code')];
    if (url) {
      var a = el.querySelector('a');
      a.href = url;
      el.hidden = false;
    }
  });
  var root = document.documentElement;
  var tb = document.querySelector('.theme-btn');
  function isDark() {
    var t = root.getAttribute('data-theme');
    if (t) return t === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function label() { if (tb) tb.setAttribute('aria-label', isDark() ? 'Switch to light theme' : 'Switch to dark theme'); }
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (mq) {
    if (mq.addEventListener) mq.addEventListener('change', label);
    else if (mq.addListener) mq.addListener(label);
  }
  if (tb) {
    label();
    tb.addEventListener('click', function () {
      var next = isDark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      label();
    });
  }
  // Silent clips start when they come into view, unless the visitor prefers less motion.
  var clips = document.querySelectorAll('video[data-play]');
  if (clips.length && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        var p = e.target.play();
        if (p) p.catch(function () {});
      });
    }, { threshold: .5 });
    clips.forEach(function (v) { seen.observe(v); });
  }
  // A looping clip gets a pause button.
  document.querySelectorAll('.film-btn').forEach(function (b) {
    var v = b.parentNode.querySelector('video');
    function name() { b.textContent = v.paused ? 'Play' : 'Pause'; }
    v.addEventListener('play', name);
    v.addEventListener('pause', name);
    b.addEventListener('click', function () { if (v.paused) v.play().catch(function () {}); else v.pause(); });
    name();
    b.hidden = false;
  });
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
