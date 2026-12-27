(function () {
  var WL = window.WL, reduce = WL.reduce, secs = WL.secs, pad = WL.pad;

  /* ---------- pages, indicator, keyboard ---------- */
  var pagesEl = document.getElementById('pages');
  var names = ['Intro', 'cpu16', 'Guitar Vision', 'Study Helper', 'Projects', 'About', 'Contact'];
  var segsEl = document.getElementById('segs'), cnt = document.getElementById('cnt'), nm = document.getElementById('nm');
  var segs = [];
  function go(i) {
    i = Math.max(0, Math.min(secs.length - 1, i));
    secs[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  function setActive(i) {
    if (i === WL.cur) return;
    WL.cur = i;
    segs.forEach(function (s, k) { s.classList.toggle('on', k === i); s.setAttribute('aria-current', k === i ? 'page' : 'false'); });
    cnt.textContent = pad(i + 1) + ' / ' + pad(secs.length);
    nm.textContent = names[i];
    secs[i].classList.add('in');
  }
  secs.forEach(function (s, k) {
    var b = document.createElement('button');
    b.className = 'seg'; b.type = 'button';
    b.setAttribute('aria-label', 'Go to ' + names[k]);
    b.addEventListener('click', function () { go(k); });
    segsEl.appendChild(b); segs.push(b);
  });
  document.querySelectorAll('[data-go]').forEach(function (el) {
    el.addEventListener('click', function (e) { e.preventDefault(); go(parseInt(el.getAttribute('data-go'), 10)); });
  });
  setActive(0);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setActive(secs.indexOf(e.target)); });
    }, { root: pagesEl, rootMargin: '-49% 0px -49% 0px', threshold: 0 });
    secs.forEach(function (s) { io.observe(s); });
  } else {
    secs.forEach(function (s) { s.classList.add('in'); });
  }
  window.addEventListener('keydown', function (e) {
    var t = e.target && e.target.tagName;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && t !== 'BUTTON' && t !== 'A')) { e.preventDefault(); go(WL.cur + 1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(WL.cur - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'End') { e.preventDefault(); go(secs.length - 1); }
  });
})();
