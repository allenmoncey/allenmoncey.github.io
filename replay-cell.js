// Metal printing cell replay, made only from photos of the cell and the parts it printed.
Replay(function (R) {
  var g = R.g, C = R.C, part = R.part, text = R.text;
  var PARTS = [['block', 0, 0, 900, 634], ['tube', 0, 0, 900, 634], ['plate', 60, 60, 640, 860]];
  // part of the cell in the 720 x 1280 photo: x, y, w, h, corner radius
  var spot = function (p, r, name, more) {
    var k = (R.H - 24) / 900, w = 720 * k, x = R.small() ? 12 : R.W / 2 - w - 10, y = 12, a = part(p, .1, .5);
    var bx = x + r[0] * k, by = y + (r[1] - 360) * k, bw = r[2] * k, bh = r[3] * k;
    R.img('cell', x, y, w, 900 * k, [0, 360, 720, 900]);
    g.save(); g.beginPath(); g.rect(x, y, w, 900 * k); g.roundRect ? g.roundRect(bx, by, bw, bh, 12) : g.rect(bx, by, bw, bh); g.fillStyle = 'rgba(10,16,22,' + .62 * a + ')'; g.fill('evenodd'); g.restore();
    var tx = x + w + (R.small() ? 14 : 34), ty = Math.max(40, Math.min(R.H - 70, by + bh / 2));
    R.fade(a, function () {
      R.box(bx, by, bw, bh, null, '#ffb27d', 12, 2); R.line([[bx + bw, ty - 6], [tx - 8, ty - 6]], C.real, 2);
      text(name, tx, ty, C.ink, 'left', true, R.small() ? 14 : 20); more.forEach(function (m, i) { text(m, tx, ty + 24 + i * 19, C.muted, 'left', false, R.small() ? 12 : 15); });
    });
  };
  return {
    start: .8, images: { cell: 'images/meltio-cell-front.jpg', hot: 'images/meltio-printing.jpg', block: 'images/ded-block.jpg', tube: 'images/ded-cylinder.jpg', plate: 'images/ded-parts-plate.jpg' },
    picks: { from: 4, label: 'Test part', names: ['Block', 'Cylinder', 'Tall bar'] },
    steps: [
      ['Robot', 'A FANUC robot with six axes carries the print head along each layer.'],
      ['Laser head', 'The Meltio head feeds metal wire into its lasers, which melt it onto the plate.'],
      ['Positioner', 'A second FANUC machine holds the plate and can tilt and turn it, so the part faces the head.'],
      ['Print', 'Up close, the glow is wire melting onto the steel plate.'],
      ['Parts', function () { return ['A solid block. You can see each layer and the crisscross base it was built on.', 'A hollow cylinder, one wall built up in a circle.', 'A tall, thin bar standing on its small base.'][R.choice]; }]
    ],
    scenes: [
      function (p) { spot(p, [20, 372, 275, 480], 'Robot', R.small() ? ['FANUC', 'six axes'] : ['FANUC', 'R-1000iA/80F']); },
      function (p) { spot(p, [292, 420, 160, 345], 'Laser head', ['Meltio,', 'wire and laser']); },
      function (p) { spot(p, [270, 765, 420, 480], 'Positioner', ['2 axes:', 'tilt and turn']); },
      function (p) {
        var k = part(p, .15, .85), as = (R.W - 24) / (R.H - 24), w = Math.min(720, 700 * as), full = [360 - w / 2, 330, w, w / as], z = Math.min(430, w), near = [390 - z / 2, 640 - z / as / 2, z, z / as];
        R.img('hot', 12, 12, R.W - 24, R.H - 24, full.map(function (v, i) { return R.mix(v, near[i], k); }));
      },
      function (p) {
        var q = PARTS[R.choice], k = Math.min((R.W - 24) / q[3], (R.H - 24) / q[4]), w = q[3] * k, h = q[4] * k, z = R.mix(1, .82, part(p, 0, 1));
        R.img(q[0], (R.W - w) / 2, (R.H - h) / 2, w, h, [q[1] + q[3] * (1 - z) / 2, q[2] + q[4] * (1 - z) / 2, q[3] * z, q[4] * z]);
      }
    ]
  };
});
