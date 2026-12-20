(function () {
  var WL = window.WL, reduce = WL.reduce, pad = WL.pad;

  /* ---------- CPU pipeline simulation ---------- */
  var prog = [
    { op: 'LW', rd: 1, rs: [2], load: true, c: 1 },
    { op: 'ADD', rd: 3, rs: [1, 4], c: 2 },
    { op: 'SUB', rd: 5, rs: [3, 6], c: 3 },
    { op: 'SW', rd: 0, rs: [5, 2], c: 4 },
    { op: 'BEQ', rd: 0, rs: [5, 0], c: 5 }
  ];
  var st = [null, null, null, null, null], pc = 0, cycle = 0;
  var slots = document.querySelectorAll('#pipe .slot');
  var cyc = document.getElementById('cyc'), note = document.getElementById('note');
  function render(stalled) {
    for (var i = 0; i < 5; i++) {
      var it = st[i];
      if (slots[i].__item === it) continue;
      slots[i].__item = it;
      slots[i].textContent = '';
      if (!it) continue;
      var chip = document.createElement('span');
      if (it.bubble) { chip.className = 'chip bubble'; chip.textContent = 'stall'; }
      else { chip.className = 'chip c' + it.c; chip.textContent = it.op; }
      slots[i].appendChild(chip);
    }
    cyc.textContent = pad(cycle);
    if (stalled) { note.textContent = 'load-use hazard: bubble inserted in EX'; note.className = 'haz'; }
    else { note.textContent = 'forwarding handles data dependencies'; note.className = ''; }
  }
  function step() {
    cycle++;
    var id = st[1], ex = st[2];
    var stalled = !!(id && ex && !ex.bubble && ex.load && id.rs.indexOf(ex.rd) !== -1);
    st[4] = st[3]; st[3] = st[2];
    if (stalled) { st[2] = { bubble: true }; }
    else { st[2] = st[1]; st[1] = st[0]; st[0] = prog[pc % prog.length]; pc++; }
    render(stalled);
  }
  for (var k = 0; k < 4; k++) step();
  if (!reduce && 'IntersectionObserver' in window) {
    var timer = null;
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (!timer) timer = setInterval(function () { if (!WL.paused) step(); }, 2000); }
      else { clearInterval(timer); timer = null; }
    }).observe(document.getElementById('pipe'));
  }
})();
