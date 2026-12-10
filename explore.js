/* Explorations + line reveal. Small, self-contained; no dependencies.
   - data-fx="lines": text rises line by line (words grouped by their rendered line), once, on enter.
   - .ex-track: concept carousel on native scroll-snap, with prev/next buttons.
   - .ex-card: Idea / Result toggle. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- line reveal ---------- */
  var blocks = Array.prototype.slice.call(document.querySelectorAll('[data-fx="lines"]'));
  if (!reduce && blocks.length && 'IntersectionObserver' in window) {
    var wrapWords = function (node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
            var w = document.createElement('span');
            w.className = 'ln-w';
            w.textContent = t;
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          wrapWords(n);
        }
      });
    };
    var group = function (el) {
      var top = null, line = -1;
      el.querySelectorAll('.ln-w').forEach(function (w) {
        var t = w.getBoundingClientRect().top;
        if (top === null || Math.abs(t - top) > 6) { line++; top = t; }
        w.style.setProperty('--l', line);
      });
    };
    blocks.forEach(function (el) {
      wrapWords(el);
      el.style.setProperty('--ld', (parseInt(el.dataset.delay, 10) || 0) + 'ms');
      el.classList.add('ln-on');
      group(el);
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        group(e.target); // measure at the moment of reveal, after fonts and layout settle
        e.target.classList.add('ln-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });
    blocks.forEach(function (el) { io.observe(el); });
  }

  /* ---------- carousel ---------- */
  document.querySelectorAll('.ex').forEach(function (ex) {
    var track = ex.querySelector('.ex-track');
    var btns = ex.querySelectorAll('.ex-btn');
    if (!track) return;
    var step = function () {
      var c = track.querySelector('.ex-card');
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return c ? c.getBoundingClientRect().width + gap : track.clientWidth;
    };
    var sync = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      btns.forEach(function (b) {
        var dir = +b.dataset.dir;
        b.disabled = dir < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max;
      });
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        track.scrollBy({ left: +b.dataset.dir * step(), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    track.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  });

  /* ---------- Idea / Result toggle ---------- */
  document.querySelectorAll('.ex-card').forEach(function (card) {
    card.querySelectorAll('.ex-toggle button').forEach(function (b) {
      b.addEventListener('click', function () {
        card.dataset.view = b.dataset.v;
        card.querySelectorAll('.ex-toggle button').forEach(function (o) {
          o.setAttribute('aria-pressed', o === b ? 'true' : 'false');
        });
      });
    });
  });

  /* ---------- portrait: small on the page, opens larger on click ---------- */
  var view = document.getElementById('pt-view');
  var openBtn = document.querySelector('.pt-btn');
  if (view && openBtn) {
    var close = function () { view.classList.remove('is-open'); setTimeout(function () { view.hidden = true; }, reduce ? 0 : 400); openBtn.focus(); };
    openBtn.addEventListener('click', function () {
      view.hidden = false;
      requestAnimationFrame(function () { view.classList.add('is-open'); });
      view.querySelector('.pt-close').focus();
    });
    view.addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !view.hidden) close(); });
  }
})();
