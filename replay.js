// Shared player for the project replays. Each page's own script calls Replay(function (R) { return {steps, scenes, ...}; }).
window.Replay = function (make) {
  var box = document.querySelector('.replay[data-replay]');
  if (!box) return;
  var el = function (tag, cls, parent) { var e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; };
  var tip = box.querySelector('.tip'), add = function (tag, cls) { var e = el(tag, cls); box.insertBefore(e, tip); return e; };
  var ol = add('ol', 'rp-steps'), stage = add('div', 'rp-stage'), cv = el('canvas', '', stage), g = cv.getContext && cv.getContext('2d');
  if (!g) return;
  var info = add('div', 'rp-words'), title = el('h3', 'rp-title', info), say = el('p', 'rp-say', info), pick = add('div', 'rp-pick');
  var bar = add('div', 'rp-bar'), play = el('button', 'btn primary rp-play', bar), seek = el('input', 'rp-seek', bar);
  cv.setAttribute('role', 'img'); play.type = 'button'; seek.type = 'range'; seek.min = 0; seek.step = .01; seek.setAttribute('aria-label', 'Position in the replay');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)'), SEC = 4.2, t = 0, on = false, last = 0;

  var R = { g: g, W: 0, H: 0, C: {}, pics: {}, choice: 0 }, C = R.C;
  R.mix = function (a, b, k) { return a + (b - a) * k; };
  R.part = function (p, a, b) { var x = Math.max(0, Math.min(1, (p - a) / (b - a))); return x * x * (3 - 2 * x); };
  R.small = function () { return R.W < 520; };
  R.text = function (s, x, y, col, align, bold, size) {
    g.font = (bold ? '600 ' : '') + (size || 14) + 'px "IBM Plex Sans",system-ui,sans-serif';
    g.fillStyle = col || C.ink; g.textAlign = align || 'left'; g.fillText(s, x, y);
  };
  R.line = function (pts, col, w, dash) {
    g.beginPath(); pts.forEach(function (q, i) { i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); });
    g.setLineDash(dash || []); g.strokeStyle = col; g.lineWidth = w || 1; g.lineJoin = 'round'; g.stroke(); g.setLineDash([]);
  };
  R.box = function (x, y, w, h, fill, edge, r, lw) {
    g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r || 0) : g.rect(x, y, w, h);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (edge) { g.strokeStyle = edge; g.lineWidth = lw || 1; g.stroke(); }
  };
  R.arrow = function (x0, y0, x1, y1, col, k) {
    if (k <= 0) return;
    x1 = R.mix(x0, x1, k); y1 = R.mix(y0, y1, k);
    var a = Math.atan2(y1 - y0, x1 - x0); R.line([[x0, y0], [x1, y1]], col, 2);
    g.beginPath(); g.moveTo(x1 + 2 * Math.cos(a), y1 + 2 * Math.sin(a)); g.lineTo(x1 - 9 * Math.cos(a - .5), y1 - 9 * Math.sin(a - .5)); g.lineTo(x1 - 9 * Math.cos(a + .5), y1 - 9 * Math.sin(a + .5)); g.fillStyle = col; g.fill();
  };
  R.fade = function (a, f) { if (a <= 0) return; g.save(); g.globalAlpha *= a; f(); g.restore(); };
  R.img = function (k, x, y, w, h, crop) {
    var i = R.pics[k]; if (!i || !i.naturalWidth) return;
    crop ? g.drawImage(i, crop[0], crop[1], crop[2], crop[3], x, y, w, h) : g.drawImage(i, x, y, w, h);
  };
  // frequency spectrum: v holds one height (0 to 600) for every 25 Hz; k draws it from left to right, dir -1 hangs it from the line
  R.spectrum = function (v, x, y, w, h, col, k, dir) {
    var n = Math.round(v.length * k), s = w / v.length; g.fillStyle = col;
    for (var i = 0; i < n; i++) { var b = Math.max(.6, v[i] / 600 * h); g.fillRect(x + i * s, dir < 0 ? y : y - b, Math.max(1, s), b); }
  };
  R.pitch = function (x, y, w) {
    [0, 2, 4, 6, 8, 10].forEach(function (f) { R.text(f ? f + (R.small() ? '' : ' kHz') : '0', x + w * f / 11, y, C.muted, f ? 'center' : 'left', false, 13); });
  };

  var D = make(R), N = D.steps.length, from = D.picks ? D.picks.from : N, to = D.picks && D.picks.to || N;
  ol.style.setProperty('--n', N); seek.max = N;
  var tabs = D.steps.map(function (s, k) {
    var b = el('button', '', el('li', '', ol)); b.type = 'button'; b.textContent = s[0];
    // a step button plays just that step; with reduced motion it shows the finished step
    b.addEventListener('click', function () { t = k + (calm.matches ? .999 : .001); run(!calm.matches); });
    return b;
  });
  if (D.picks) {
    pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', D.picks.label); el('span', '', pick).textContent = D.picks.label;
    var bs = D.picks.names.map(function (n, k) {
      var b = el('button', '', pick); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', k === 0);
      b.addEventListener('click', function () {
        R.choice = k; bs.forEach(function (o, j) { o.setAttribute('aria-pressed', j === k); });
        t = Math.floor(Math.min(t, N - .001)) + (calm.matches ? .999 : 0); run(!calm.matches);
      });
      return b;
    });
  } else pick.remove();

  function draw() {
    if (!R.W) return;
    var i = Math.min(N - 1, Math.floor(t)), p = t >= N ? 1 : t - i, r = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(R.W * r)) { cv.width = Math.round(R.W * r); cv.height = Math.round(R.H * r); }
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, R.W, R.H); g.globalAlpha = 1;
    D.scenes[i](calm.matches && !on ? Math.max(p, .999) : p);
    var w = D.steps[i][1], line = typeof w === 'function' ? w() : w, head = 'Step ' + (i + 1) + ' of ' + N + ': ' + D.steps[i][0];
    seek.value = t; seek.setAttribute('aria-valuetext', head);
    if (title.textContent !== head) title.textContent = head;
    if (say.textContent !== line) { say.textContent = line; cv.setAttribute('aria-label', D.steps[i][0] + '. ' + line); }
    tabs.forEach(function (b, k) { k === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
    var hide = i < from || i >= to; pick.classList.toggle('off', hide); pick.inert = hide;
  }
  function run(v) { on = v; play.textContent = v ? 'Pause' : t >= N ? 'Play again' : 'Play'; if (v) { last = 0; requestAnimationFrame(tick); } else draw(); }
  function tick(now) {
    if (!on) return;
    if (last) t = Math.min(N, t + Math.min(100, now - last) / 1000 / SEC);
    last = now; draw();
    t >= N ? run(false) : requestAnimationFrame(tick);
  }
  play.addEventListener('click', function () { if (!on && t >= N) t = 0; run(!on); });
  seek.addEventListener('input', function () { t = +seek.value; run(false); });
  new ResizeObserver(function () {
    var w = stage.clientWidth; if (w === R.W) return;
    R.W = w; R.H = Math.round(Math.max(290, Math.min(400, w * .46))); cv.style.height = R.H + 'px'; draw();
  }).observe(stage);
  var colors = function () {
    var s = getComputedStyle(box);
    ['ink', 'muted', 'line', 'real', 'made', 'bg', 'surface'].forEach(function (k) { C[k] = s.getPropertyValue('--' + k).trim(); });
    draw();
  };
  new MutationObserver(colors).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', colors);
  document.addEventListener('visibilitychange', function () { if (document.hidden && on) run(false); });
  Object.keys(D.images || {}).forEach(function (k) { var i = new Image(); i.onload = draw; i.src = D.images[k]; R.pics[k] = i; });
  box.classList.add('ready'); colors(); t = D.start || .6; run(false);
};
