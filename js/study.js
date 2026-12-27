(function () {
  var WL = window.WL, reduce = WL.reduce;

  /* ---------- study helper request flow ---------- */
  var nodes = document.querySelectorAll('#flow .node');
  var stepEl = document.getElementById('step'), pay = document.getElementById('payload'), stat = document.getElementById('sstat');
  if (!nodes.length) return;
  var seq = [0, 1, 2, 1, 0];
  var steps = [
    'The browser sends your topic to the server.',
    'The server picks the instructions for the chosen mode.',
    'Gemini writes the answer.',
    'The server sends it back as JSON.',
    'The page shows the answer.'
  ];
  var modes = ['explain', 'quiz'], topics = ['photosynthesis', 'derivatives'];
  var t = 0, m = 0;
  function show(i) {
    nodes.forEach(function (n, k) { n.classList.toggle('on', k === seq[i]); });
    stepEl.textContent = steps[i];
  }
  function setMode() {
    pay.textContent = 'POST /api/explain\n{ "topic": "' + topics[m] + '", "mode": "' + modes[m] + '" }';
    stat.textContent = '\u25cf ' + modes[m];
  }
  show(0); setMode();
  if (!reduce) setInterval(function () {
    if (WL.cur !== 3) return;
    t = (t + 1) % seq.length;
    if (t === 0) { m = (m + 1) % modes.length; setMode(); }
    show(t);
  }, 1500);
})();
