// Machining experiment replay. Settings are Tables 3 and 4 and spectra Figure 6 of the 2025 Manufacturing Letters paper.
Replay(function (R) {
  var D = {"a":[7,22,90,380,380,600,600,87,28,294,599,600,600,197,266,267,383,383,382,47,221,403,407,407,403,478,480,480,82,81,44,120,121,140,141,140,15,21,21,16,18,26,29,53,53,95,95,71,69,70,74,76,75,36,28,28,22,16,14,12,8,13,24,24,23,10,9,72,74,74,13,9,11,33,36,36,21,55,62,62,42,44,44,43,42,68,68,58,21,41,69,600,600,41,18,19,18,18,16,22,37,37,55,55,54,43,45,52,118,117,36,18,37,53,54,54,16,15,26,49,49,47,9,24,48,54,54,49,17,38,77,79,79,19,23,23,76,77,76,13,38,42,59,59,57,10,18,29,54,54,22,22,21,15,16,13,11,11,11,69,69,68,8,8,18,20,19,10,8,8,40,41,41,28,37,74,139,139,137,23,24,89,335,336,335,33,71,113,115,115,46,68,131,135,135,135,41,23,56,74,75,73,36,84,87,100,100,89,41,79,110,110,109,80,57,58,58,36,34,29,22,38,38,33,31,21,29,29,33,33,31,13,9,10,11,9,8,6,6,7,8,7,7,9,11,11,9,8,6,7,11,15,15,9,6,6,7,8,8,8,7,7,8,8,8,8,8,22,23,23,17,18,21,22,28,28,23,18,37,40,39,26,27,27,41,49,49,44,16,16,16,22,22,20,8,8,9,9,8,7,8,8,12,13,13,8,6,6,6,6,6,6,6,5,6,6,6,6,8,14,16,16,14,8,7,10,12,12,11,8,10,11,10,8,8,10,33,34,34,28,28,28,31,32,32,32,21,27,28,28,27,29,31,36,37,36,34,33,37,38,38,40,40,23,26,27,26,20,16,15,21,34,35,34,25,24,29,41,41,39,31,31,30,20,17,13,21,22,27,28,27,26,32,35,35,23,23,28,29,30,31,31,23,13,14,18,19,19,11,17,19,19,17,16,13,15,17,17,13,7,6,6,6,6,4,4,4,5,4,4,4,4,4,4,4,4,4,4,4,4],"b":[14,24,69,505,505,600,600,150,111,235,599,600,600,397,396,327,599,600,599,56,181,182,592,592,150,151,150,142,67,33,31,46,46,501,503,502,58,50,49,54,54,32,69,69,44,64,64,53,31,30,29,58,59,59,41,36,91,91,91,15,12,12,17,19,19,18,13,90,93,93,18,15,14,38,41,40,26,33,63,62,51,57,57,57,28,227,227,70,13,26,105,107,107,12,26,25,71,71,70,17,25,30,135,135,134,69,71,71,29,28,20,22,45,226,227,227,45,27,34,40,41,39,19,21,50,52,52,33,33,31,146,147,147,31,27,24,43,45,44,38,38,35,135,136,134,18,16,23,62,62,30,20,18,28,32,31,19,13,13,49,50,49,14,13,13,24,24,23,12,11,23,55,55,53,33,35,55,56,54,54,54,54,159,160,159,47,47,87,118,119,118,27,25,43,79,79,61,18,19,70,74,74,23,23,44,117,117,115,38,40,74,128,128,125,24,23,107,110,109,37,24,25,58,59,59,24,42,42,26,27,26,21,17,16,22,23,16,17,18,19,19,18,12,23,23,23,16,14,17,17,19,23,23,21,13,14,22,23,23,13,22,23,35,36,36,29,28,23,33,33,32,21,23,51,54,54,22,17,14,28,38,40,38,25,26,36,37,37,24,19,17,25,28,28,23,17,43,44,44,28,28,26,18,20,21,16,13,15,33,33,31,18,22,21,23,23,13,11,11,47,49,49,43,18,19,89,91,89,40,22,19,40,41,40,19,18,15,19,20,22,23,23,55,56,58,58,38,38,30,43,43,43,54,54,52,52,51,39,77,79,79,29,26,18,18,34,36,35,29,22,23,36,36,32,47,48,48,51,50,47,29,30,38,38,29,24,39,39,38,38,38,17,18,20,26,26,23,20,23,34,37,37,35,30,31,31,27,25,19,21,21,27,27,26,27,25,21,29,32,32,25,22,23,24,24,14,8,7,6,7,7,6,6,5,6,5,4,4,4,4]};
  var g = R.g, C = R.C, part = R.part, text = R.text, RPM = ['5,500', '7,000', '8,500'], FEED = ['0.0006', '0.0008', '0.001'];
  // rows are feed, columns are spindle speed; the paper's table goes through the speeds first
  var grid = function (a, done, marks) {
    var s = R.small(), L = s ? 70 : 150, w = Math.min(R.W - L - 16, 620), x0 = s ? L : (R.W - w - L) / 2 + L, cw = w / 3, top = 48, ch = (R.H - top - 14) / 3;
    text(s ? 'Speed' : 'Spindle speed (RPM)', x0 - 12, 34, C.muted, 'right', false, 13); text(s ? 'Feed' : 'Feed per tooth (in)', x0 - 12, 34 + 22, C.muted, 'right', false, 13);
    RPM.forEach(function (r, i) { R.fade(part(a, i * .12, i * .12 + .15), function () { text(r, x0 + cw * (i + .5), 34, C.ink, 'center', true); }); });
    FEED.forEach(function (f, j) { R.fade(part(a, .35 + j * .12, .5 + j * .12), function () { text(f, x0 - 12, top + ch * (j + .5) + 8, C.ink, 'right', true); }); });
    for (var n = 0; n < 9; n++) {
      var x = x0 + (n % 3) * cw + 4, y = top + Math.floor(n / 3) * ch + 4, k = Math.max(0, Math.min(1, done - n));
      R.fade(part(a, .7, .95), function () { R.box(x, y, cw - 8, ch - 8, C.surface, C.line, 8); });
      if (k > 0) {
        g.save(); g.beginPath(); g.rect(x, y, (cw - 8) * k, ch - 8); g.clip(); R.box(x, y, cw - 8, ch - 8, marks && marks[n] ? marks[n] : C.made, null, 8); g.restore();
        if (k >= 1) { text('Run twice', x + cw / 2 - 4, y + ch / 2 - (s ? 0 : 6), C.bg, 'center', true, s ? 13 : 15); if (!s) text('about 30 min', x + cw / 2 - 4, y + ch / 2 + 14, C.bg, 'center', false, 13); }
      }
    }
  };
  return {
    start: .9, images: { rig: 'images/pocketnc-rig.jpg' },
    steps: [
      ['Set up', 'A desktop CNC mill cuts wood blocks while a microphone inside the cover records every pass.'],
      ['Plan', 'Two settings change: spindle speed and feed per tooth. Three levels of each make nine combinations.'],
      ['Cut', 'Every combination is run twice, about 30 minutes of sound each and about 4 hours in all.'],
      ['Listen', 'Two of the nine settings by pitch, from 0 to 11 kHz. Change the settings and the machine’s tones move.']
    ],
    scenes: [
      function (p) {
        var k = Math.min((R.W - 24) / 1600, (R.H - 24) / 907), w = 1600 * k, h = 907 * k, x = (R.W - w) / 2, y = (R.H - h) / 2, s = R.small();
        R.img('rig', x, y, w, h);
        // name, label centre, end of the pointer: fractions of the photo
        [['Microphone', s ? .17 : .13, .22, .055, .4], ['Wood block', s ? .17 : .2, .6, .33, .72], ['Cutting tool', .53, .12, .53, .47], ['Spindle', .72, .25, .76, .42], ['Base plate', .43, .94, .43, .83]].forEach(function (l, i) {
          R.fade(part(p, .08 + i * .15, .26 + i * .15), function () {
            g.font = '600 ' + (s ? 11 : 14) + 'px ' + getComputedStyle(document.body).fontFamily;
            var tw = g.measureText(l[0]).width + (s ? 12 : 20), th = s ? 20 : 28, lx = x + w * l[1], ly = y + h * l[2];
            R.line([[lx, ly], [x + w * l[3], y + h * l[4]]], '#ffb27d', 2);
            R.box(lx - tw / 2, ly - th / 2, tw, th, C.surface, '#ffb27d', 6);
            text(l[0], lx, ly + (s ? 4 : 5), C.ink, 'center', true, s ? 11 : 14);
          });
        });
      },
      function (p) { grid(p, 0); },
      function (p) { grid(1, 9.01 * Math.min(1, p / .92)); },
      function (p) {
        var x = 16, w = R.W - 32, y = R.H / 2 - 4, h = R.H / 2 - 44, s = R.small();
        R.spectrum(D.a, x, y - 10, w, h, C.real, part(p, 0, .45), 1); R.spectrum(D.b, x, y + 10, w, h, C.made, part(p, .4, .85), -1);
        R.line([[x, y], [x + w, y]], C.line); R.pitch(x, R.H - 12, w);
        text(s ? '8,500 RPM, 0.0006 in' : '8,500 RPM, 0.0006 in per tooth', x + w, 28, C.real, 'right', true); R.fade(part(p, .4, .6), function () { text(s ? '7,000 RPM, 0.0008 in' : '7,000 RPM, 0.0008 in per tooth', x + w, R.H - 40, C.made, 'right', true); });
      }
    ]
  };
});
