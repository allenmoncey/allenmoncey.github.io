// Two small demos: "spot the bad teeth" (inspection page) and the network check (sensor page).
(function () {
  // --- Spot the bad teeth. Scores are in the page, so it still reads without JavaScript. ---
  var quiz = document.querySelector('.teeth');
  if (quiz) {
    var LIMIT = 17.1;
    var teeth = Array.prototype.slice.call(quiz.querySelectorAll('.tooth'));
    var check = quiz.querySelector('.teeth-check'), again = quiz.querySelector('.teeth-again');
    var said = quiz.querySelector('.teeth-out');
    var show = function (done) {
      quiz.classList.toggle('done', done);
      teeth.forEach(function (t) {
        var box = t.querySelector('input'), bad = +t.dataset.score > LIMIT;
        t.classList.toggle('miss', done && box.checked !== bad);
        box.disabled = done;
      });
      check.hidden = done; again.hidden = !done;
    };
    quiz.classList.add('ready');
    show(false);
    check.addEventListener('click', function () {
      show(true);
      var right = teeth.filter(function (t) { return !t.classList.contains('miss'); }).length;
      said.textContent = 'You matched the chart on ' + right + ' of ' + teeth.length + ' teeth. It flags three: every tooth that scores above ' + LIMIT + '.';
      again.focus();
    });
    again.addEventListener('click', function () {
      teeth.forEach(function (t) { t.querySelector('input').checked = false; });
      show(false);
      said.textContent = '';
      teeth[0].querySelector('input').focus();
    });
  }

  // --- How many sensors fit on the network ---
  var net = document.querySelector('.net');
  if (net) {
    var RAW = 352.8, LOW = 16, FULL = 360, LINK = 100; // kbps per sensor, kbps per sensor, chart width in Mbps, network in Mbps
    var range = net.querySelector('input'), count = net.querySelector('output');
    var rows = net.querySelectorAll('.net-row'), line = net.querySelector('.net-out');
    var mbps = function (v) { return (v < 10 ? v.toFixed(1) : Math.round(v)) + ' Mbps'; };
    var update = function () {
      var n = +range.value;
      count.textContent = n;
      [RAW, LOW].forEach(function (rate, i) {
        var v = n * rate / 1000;
        rows[i].querySelector('i').style.width = Math.max(.4, v / FULL * 100) + '%';
        rows[i].querySelector('b').textContent = mbps(v);
        rows[i].classList.toggle('over', v > LINK);
      });
      line.textContent = n * RAW / 1000 > LINK
        ? 'Raw audio no longer fits on a 100 Mbps network. The low-cost sensors use ' + mbps(n * LOW / 1000) + '.'
        : 'Raw audio still fits. Add sensors to see where it stops.';
    };
    range.addEventListener('input', update);
    net.classList.add('ready');
    update();
  }
})();
