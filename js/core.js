/* Shared state and helpers for the other scripts. Load this first. */
window.WL = {
  reduce: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  paused: false,   /* hero animation paused by the viewer */
  cur: -1,         /* index of the page currently on screen */
  secs: Array.prototype.slice.call(document.querySelectorAll('.page')),
  pad: function (n) { return (n < 10 ? '0' : '') + n; },
  mk: function (name, attrs, parent) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
};
document.documentElement.classList.add('js');
