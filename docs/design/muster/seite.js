// Rahmen einer Musterseite: Hell und Dunkel, Graustufen, breite Proben verkleinern.
// Gehört nicht zur Anwendung.
(function () {
  'use strict';
  var root = document.documentElement;

  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-setze-thema]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-setze-thema') === theme));
    });
  }
  var start = root.getAttribute('data-theme');
  if (start !== 'light' && start !== 'dark') {
    start = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  setTheme(start);

  // Breite Proben: so weit verkleinern, dass sie ohne Rollen in ihre Spalte passen.
  function fit() {
    var original = document.body.classList.contains('original');
    document.querySelectorAll('.passend').forEach(function (box) {
      var inner = box.querySelector('.passend__inhalt');
      var w = Number(box.getAttribute('data-breite'));
      var h = Number(box.getAttribute('data-hoehe'));
      var s = original ? 1 : Math.min(1, box.clientWidth / w);
      inner.style.width = w + 'px';
      inner.style.transform = 'scale(' + s + ')';
      box.style.height = Math.ceil(h * s) + 'px';
    });
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-setze-thema')) setTheme(b.getAttribute('data-setze-thema'));
    if (b.hasAttribute('data-schalte')) {
      var on = document.body.classList.toggle(b.getAttribute('data-schalte'));
      b.setAttribute('aria-pressed', String(on));
      fit();
    }
  });
  window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  fit();
})();
