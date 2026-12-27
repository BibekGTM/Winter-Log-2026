(function () {
  var WL = window.WL, reduce = WL.reduce, secs = WL.secs, mk = WL.mk;

  /* ---------- isometric chip scene ---------- */
  var S = 34, CX = 235, CY = 96;
  var iso = document.getElementById('iso');
  function P(x, y, z) { return [CX + (x - y) * S * 0.866, CY + (x + y) * S * 0.5 - z * S]; }
  function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
  function seg(g, a, b, cls, op) {
    var p = P(a[0], a[1], a[2]), q = P(b[0], b[1], b[2]);
    var attrs = { x1: p[0].toFixed(1), y1: p[1].toFixed(1), x2: q[0].toFixed(1), y2: q[1].toFixed(1), 'class': cls };
    if (op != null) attrs['stroke-opacity'] = op.toFixed(3);
    return mk('line', attrs, g);
  }
  function box(g, x, y, w, d, h, z0, cls) {
    var z1 = z0 + h, grp = mk('g', { 'class': cls }, g);
    mk('polygon', { points: pts([P(x, y + d, z1), P(x + w, y + d, z1), P(x + w, y + d, z0), P(x, y + d, z0)]), 'class': 'f' }, grp);
    mk('polygon', { points: pts([P(x + w, y, z1), P(x + w, y + d, z1), P(x + w, y + d, z0), P(x + w, y, z0)]), 'class': 'f f2' }, grp);
    mk('polygon', { points: pts([P(x, y, z1), P(x + w, y, z1), P(x + w, y + d, z1), P(x, y + d, z1)]), 'class': 'tp' }, grp);
    return grp;
  }
  var gFloor = mk('g', {}, iso), gPlate = mk('g', {}, iso), gTrace = mk('g', {}, iso), gBlocks = mk('g', {}, iso), gPulse = mk('g', {}, iso), gLab = mk('g', {}, iso);

  var gx, gy;
  for (gx = -2; gx <= 12; gx++) for (gy = -2; gy <= 6; gy++) {
    var d1 = Math.sqrt(Math.pow(gx - 5.2, 2) + Math.pow(gy + 0.5 - 2.3, 2));
    var o1 = 0.28 - d1 * 0.03;
    if (o1 > 0.02) seg(gFloor, [gx, gy, 0], [gx, gy + 1, 0], 'sl', o1);
    var d2 = Math.sqrt(Math.pow(gx + 0.5 - 5.2, 2) + Math.pow(gy - 2.3, 2));
    var o2 = 0.28 - d2 * 0.03;
    if (o2 > 0.02) seg(gFloor, [gx, gy, 0], [gx + 1, gy, 0], 'sl', o2);
  }

  var pin;
  for (pin = 0.5; pin < 10.2; pin += 0.55) seg(gPlate, [pin, 4.6, 0.17], [pin, 4.95, 0.17], 'sl');
  for (pin = 0.5; pin < 4.4; pin += 0.55) seg(gPlate, [10.4, pin, 0.17], [10.75, pin, 0.17], 'sl');
  box(gPlate, 0, 0, 10.4, 4.6, 0.35, 0, 'plate');

  var TY = 3.9, TZ = 0.35, TX0 = 0.3, TX1 = 10.1;
  mk('polyline', { points: pts([P(TX0, TY, TZ), P(TX1, TY, TZ)]), 'class': 'trace' }, gTrace);
  var stages = ['IF', 'ID', 'EX', 'MEM', 'WB'], heights = [0.9, 1.3, 1.7, 1.2, 0.8], blocks = [], centers = [];
  stages.forEach(function (name, i) {
    var bx = 0.9 + i * 1.85, w = 1.3, by = 0.9, bd = 2.2, h = heights[i], z1 = TZ + h, cx = bx + w / 2;
    centers.push(cx);
    seg(gTrace, [cx, TY, TZ], [cx, by + bd, TZ], 'trace');
    var g = box(gBlocks, bx, by, w, bd, h, TZ, 'blk');
    mk('polygon', { points: pts([P(bx + 0.3, by + 0.35, z1), P(bx + w - 0.3, by + 0.35, z1), P(bx + w - 0.3, by + bd - 0.35, z1), P(bx + 0.3, by + bd - 0.35, z1)]), 'class': 'die' }, g);
    blocks.push(g);
    var t = P(cx, by + bd / 2, z1);
    mk('line', { x1: t[0].toFixed(1), y1: (t[1] - 6).toFixed(1), x2: t[0].toFixed(1), y2: (t[1] - 22).toFixed(1), 'class': 'lead' }, gLab);
    var tx = mk('text', { x: t[0].toFixed(1), y: (t[1] - 30).toFixed(1), 'class': 'slab' }, gLab);
    tx.textContent = name;
  });

  var pulses = [];
  function spawn(x) {
    var els = [];
    [3.4, 2.6, 1.8].forEach(function (r, k) {
      els.push(mk('circle', { r: r, 'class': 'pulse', 'fill-opacity': [1, 0.55, 0.28][k] }, gPulse));
    });
    var p = { x: x, els: els };
    pulses.push(p);
    place(p);
  }
  function place(p) {
    for (var k = 0; k < 3; k++) {
      var q = P(Math.max(TX0, p.x - k * 0.28), TY, TZ);
      p.els[k].setAttribute('cx', q[0].toFixed(1));
      p.els[k].setAttribute('cy', q[1].toFixed(1));
    }
  }
  function light() {
    blocks.forEach(function (g, i) {
      var on = pulses.some(function (p) { return Math.abs(p.x - centers[i]) < 0.55; });
      g.classList.toggle('on', on);
    });
  }
  spawn(2.6); spawn(6.6); light();
  var last = 0, lastSpawn = 0;
  function frame(t) {
    requestAnimationFrame(frame);
    var dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (WL.paused || reduce || WL.cur !== 0) return;
    if (t - lastSpawn > 1700) { spawn(TX0); lastSpawn = t; }
    for (var i = pulses.length - 1; i >= 0; i--) {
      var p = pulses[i];
      p.x += 2.3 * dt;
      if (p.x > TX1 + 0.6) { p.els.forEach(function (e) { e.remove(); }); pulses.splice(i, 1); }
      else place(p);
    }
    light();
  }
  requestAnimationFrame(frame);
  var heroEl = secs[0];
  heroEl.addEventListener('pointermove', function (e) {
    if (reduce) return;
    var tx = (e.clientX / window.innerWidth - 0.5) * 14, ty = (e.clientY / window.innerHeight - 0.5) * 10;
    iso.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
  }, { passive: true });
  var pauseBtn = document.getElementById('pause'), pauseLab = document.getElementById('pauseLab');
  pauseBtn.addEventListener('click', function () {
    WL.paused = !WL.paused;
    pauseBtn.setAttribute('aria-pressed', String(WL.paused));
    pauseLab.textContent = WL.paused ? 'Play' : 'Pause';
  });
})();
