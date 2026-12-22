// Machine-sound panel (audio page) and the machine/twin wave (home page).
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  // --- Sound panel ---
  var panel = document.querySelector('.listen');
  var canvas = panel && panel.querySelector('canvas');
  var g = canvas && canvas.getContext('2d');
  if (g) {
    var TOP = 11025;
    // Average level (dB) of each clip per bar, shown while nothing plays.
    var REST = {
      full: [-99, -99, -87, -66, -52, -52, -59, -42, -58, -60, -49, -65, -53, -60, -45, -64, -63, -60, -63, -69, -56, -69, -78, -72, -69, -72, -76, -77, -68, -58, -72, -60, -54, -74, -79, -55, -65, -77, -67, -71, -68, -61, -61, -59, -56, -78, -75, -81, -80, -81, -76, -69, -84, -87, -81, -81, -87, -83, -84, -84, -88, -89, -92, -97],
      low: [-100, -100, -87, -66, -52, -52, -59, -42, -58, -60, -49, -65, -54, -71, -92, -136, -135, -135, -136, -136, -136, -136, -136, -136, -136, -136, -136, -137, -136, -136, -136, -136, -137, -136, -136, -135, -136, -136, -136, -136, -136, -136, -136, -136, -136, -136, -136, -136, -136, -136, -136, -135, -136, -136, -136, -136, -136, -136, -136, -135, -136, -136, -135, -136]
    };
    var SRC = { full: 'audio/cnc-sample-1.wav', low: 'audio/cnc-sample-1-as-1khz.wav' };
    var N = REST.full.length;
    var btn = panel.querySelector('.listen-play');
    var out = panel.querySelector('.listen-out');
    var msg = panel.querySelector('.listen-msg');
    var mode = 'full', playing = false, loading = null, frame = 0;
    var ctx, analyser, bins, gains = {}, buffers = {}, sources = [];
    var bars = REST.full.map(level);

    function level(db) { return Math.min(1, Math.max(0, (db + 112) / 78)); }

    function target() {
      if (!playing) return REST[mode].map(level);
      analyser.getFloatFrequencyData(bins);
      var hz = ctx.sampleRate / analyser.fftSize, t = [];
      for (var i = 0; i < N; i++) {
        var lo = Math.floor(TOP * Math.pow(i / N, 2) / hz);
        var hi = Math.max(lo + 1, Math.floor(TOP * Math.pow((i + 1) / N, 2) / hz));
        var m = -200;
        for (var k = lo; k < hi && k < bins.length; k++) if (bins[k] > m) m = bins[k];
        t.push(level(m));
      }
      return t;
    }

    function draw() {
      frame = 0;
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w) return;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      }
      var css = getComputedStyle(panel), t = target(), moving = playing;
      var step = w / N, gap = step > 7 ? 3 : 1.5;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      for (var i = 0; i < N; i++) {
        var d = t[i] - bars[i];
        if (still.matches || Math.abs(d) < .004) bars[i] = t[i];
        else { bars[i] += d * .22; moving = true; }
        // outline of the full signal, so the missing part stays visible
        if (mode === 'low') {
          var full = level(REST.full[i]) * (h - 4);
          g.fillStyle = css.getPropertyValue('--line');
          g.fillRect(i * step, h - full, step - gap, full);
        }
        var bh = Math.max(2, bars[i] * (h - 4));
        g.fillStyle = css.getPropertyValue('--accent');
        g.fillRect(i * step, h - bh, step - gap, bh);
      }
      if (moving && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function redraw() { if (!frame) frame = requestAnimationFrame(draw); }

    function load() {
      if (loading) return loading;
      var AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      analyser = ctx.createAnalyser();
      analyser.fftSize = 4096;
      analyser.smoothingTimeConstant = .75;
      bins = new Float32Array(analyser.frequencyBinCount);
      analyser.connect(ctx.destination);
      loading = Promise.all(Object.keys(SRC).map(function (k) {
        gains[k] = ctx.createGain();
        gains[k].gain.value = k === mode ? 1 : 0;
        gains[k].connect(analyser);
        return fetch(SRC[k]).then(function (r) {
          if (!r.ok) throw new Error(r.status);
          return r.arrayBuffer();
        }).then(function (b) {
          return new Promise(function (ok, no) { ctx.decodeAudioData(b, ok, no); });
        }).then(function (b) { buffers[k] = b; });
      })).catch(function (e) { loading = null; ctx.close(); throw e; });
      return loading;
    }

    function stop() {
      sources.forEach(function (s) { s.stop(); });
      sources = []; playing = false; label(); redraw();
    }
    function label() {
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.querySelector('span').textContent = playing ? 'Stop' : 'Play the machine';
    }
    btn.addEventListener('click', function () {
      if (playing) { stop(); return; }
      msg.textContent = '';
      btn.disabled = true;
      Promise.resolve().then(load).then(function () { return ctx.resume(); }).then(function () {
        var at = ctx.currentTime + .05;
        // both clips run together, so switching keeps your place in the sound
        sources = Object.keys(SRC).map(function (k) {
          var s = ctx.createBufferSource();
          s.buffer = buffers[k]; s.loop = true; s.connect(gains[k]); s.start(at);
          return s;
        });
        playing = true; label(); redraw();
      }).catch(function () {
        msg.textContent = 'The sound could not load. Please try again.';
      }).then(function () { btn.disabled = false; });
    });

    function setMode(m) {
      mode = m;
      if (gains.low) Object.keys(gains).forEach(function (k) {
        gains[k].gain.setTargetAtTime(k === m ? 1 : 0, ctx.currentTime, .03);
      });
      out.textContent = out.getAttribute('data-' + m);
      redraw();
    }
    panel.querySelectorAll('input[name=ear]').forEach(function (r) {
      r.addEventListener('change', function () { setMode(r.value); });
      if (r.checked) setMode(r.value);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (playing) stop(); } else redraw();
    });
    window.addEventListener('pagehide', function () { if (playing) stop(); });
    window.addEventListener('resize', redraw);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
    new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    panel.classList.add('ready');
    label(); redraw();
  }

  // --- Hero wave: the solid line is the machine, the dashed twin follows it ---
  var hero = document.querySelector('.hero-panel');
  var a = hero && hero.querySelector('.w-machine'), b = hero && hero.querySelector('.w-twin');
  if (a && b && !still.matches) {
    var m = { x: 600, amp: 0 }, tw = { x: 600, amp: 0 }, want = { x: 600, amp: 0 };
    var phase = 0, energy = 1, raf = 0;
    function path(p, ph) {
      var d = '';
      for (var x = 0; x <= 1200; x += 12) {
        var near = Math.exp(-Math.pow((x - p.x) / 130, 2));
        var y = 40 + 13 * Math.sin(x / 45 + ph) * (.6 + .4 * Math.sin(x / 210)) + 24 * p.amp * near * Math.sin(x / 16 + ph * 3);
        d += (x ? 'L' : 'M') + x + ' ' + y.toFixed(1);
      }
      return d;
    }
    function tick() {
      raf = 0;
      m.x += (want.x - m.x) * .25; m.amp += (want.amp - m.amp) * .2;
      tw.x += (m.x - tw.x) * .09; tw.amp += (m.amp - tw.amp) * .09;
      phase -= .045 * energy;
      want.amp *= .985; energy *= .992;
      a.setAttribute('d', path(m, phase));
      b.setAttribute('d', path(tw, phase + .12));
      if (energy > .02 && !document.hidden && !still.matches) raf = requestAnimationFrame(tick);
    }
    function wake() { if (!raf) raf = requestAnimationFrame(tick); }
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      want.x = (e.clientX - r.left) / r.width * 1200; want.amp = 1; energy = 1; wake();
    });
    wake();
  }
})();
