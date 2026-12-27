(function () {
  var WL = window.WL;

  /* ---------- copy ---------- */
  var mailBtn = document.getElementById('mailcopy'), mailEl = document.getElementById('mailv');
  mailBtn.addEventListener('click', function () {
    var done = function () { mailBtn.textContent = 'copied'; setTimeout(function () { mailBtn.textContent = 'copy'; }, 1200); };
    var fallback = function () {
      var rg = document.createRange(); rg.selectNodeContents(mailEl);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(rg);
    };
    try { navigator.clipboard.writeText(mailEl.textContent.trim()).then(done, fallback); } catch (e) { fallback(); }
  });
})();
