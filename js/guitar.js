(function () {
  var WL = window.WL, reduce = WL.reduce, mk = WL.mk;

  /* ---------- guitar fretboard ---------- */
  (function () {
    var fb = document.getElementById('fb');
    if (!fb) return;
    var CH = [
      { n: 'Am', f: [-1, 0, 2, 2, 1, 0] },
      { n: 'C', f: [-1, 3, 2, 0, 1, 0] },
      { n: 'G', f: [3, 2, 0, 0, 0, 3] },
      { n: 'Em', f: [0, 2, 2, 0, 0, 0] },
      { n: 'D', f: [-1, -1, 0, 2, 3, 2] }
    ];
    var OPEN = [4, 9, 2, 7, 11, 4], NN = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
    var NUT = 64, FW = 80;
    function sy(i) { return 30 + (5 - i) * 26; }
    function fx(f) { return NUT + FW * (f - 0.5); }
    var g = mk('g', {}, fb), dots = mk('g', {}, fb);
    mk('rect', { x: 60, y: 26, width: 5, height: 138, 'class': 'nut' }, g);
    var f, i;
    for (f = 1; f <= 5; f++) mk('line', { x1: NUT + FW * f, y1: 30, x2: NUT + FW * f, y2: 160, 'class': 'fl' }, g);
    for (i = 0; i < 6; i++) mk('line', { x1: NUT, y1: sy(i), x2: NUT + FW * 5, y2: sy(i), 'class': 'fl', 'stroke-width': (1.8 - i * 0.2).toFixed(1) }, g);
    [3, 5].forEach(function (n) { mk('circle', { cx: fx(n), cy: 95, r: 5, 'class': 'inlay' }, g); });
    for (f = 1; f <= 5; f++) mk('text', { x: fx(f), y: 182, 'class': 'fn' }, g).textContent = f;

    var gname = document.getElementById('gname'), gnotes = document.getElementById('gnotes'), gstat = document.getElementById('gstat');
    var pips = document.querySelectorAll('#pips .pip'), nd = document.getElementById('nd'), cts = document.getElementById('cts');
    function setPips(n) { pips.forEach(function (p, k) { p.classList.toggle('on', k < n); }); }
    function draw(ch) {
      dots.textContent = '';
      var names = [];
      ch.f.forEach(function (fr, s) {
        if (fr < 0) { mk('text', { x: 40, y: sy(s) + 4, 'class': 'xm' }, dots).textContent = '×'; return; }
        if (fr === 0) mk('circle', { cx: 40, cy: sy(s), r: 6, 'class': 'dot ring' }, dots);
        else mk('circle', { cx: fx(fr).toFixed(1), cy: sy(s), r: 9, 'class': 'dot' }, dots);
        var nm = NN[(OPEN[s] + fr) % 12];
        if (names.indexOf(nm) < 0) names.push(nm);
      });
      return names;
    }
    var gi = 0, gt = 6;
    function confirmChord() { var nm = draw(CH[gi]); gname.textContent = CH[gi].n; gnotes.textContent = nm.join('  '); gstat.textContent = '● confirmed'; setPips(4); }
    function listen() { dots.textContent = ''; gname.textContent = '···'; gnotes.textContent = 'listening'; gstat.textContent = '● listening'; setPips(0); }
    function meter(ph) {
      var d = ph < 5 ? Math.sin(gt * 1.7) * 28 : Math.sin(gt * 1.1) * 3;
      nd.style.setProperty('--p', (50 + d).toFixed(1) + '%');
      var c = Math.round(d);
      cts.textContent = (c < 0 ? '−' : '+') + Math.abs(c) + '¢';
    }
    confirmChord(); meter(6);
    if (!reduce) setInterval(function () {
      if (WL.cur !== 2) return;
      var ph = gt % 7; gt++;
      if (ph === 0) { gi = (gi + 1) % CH.length; listen(); }
      else if (ph < 5) setPips(ph);
      else if (ph === 5) confirmChord();
      meter(ph);
    }, 450);
  })();
})();
