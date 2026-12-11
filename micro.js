/* Micro moments with the small reference orbs (orb-ref.js).
   - "Get in touch": the orb wakes up while the pointer is on the button.
   - Selected work: the "case coming soon" pill searches while a card is hovered.
   No dependencies. */
(function () {
  var set = function (cv, s) { if (cv && cv._ref) cv._ref.set(s); };
  var btn = document.getElementById('sendb');
  if (btn) {
    var cv = btn.querySelector('canvas.orb-ref');
    var on = function () { set(cv, 'generate'); };
    var off = function () { set(cv, 'think'); };
    btn.addEventListener('pointerenter', on); btn.addEventListener('pointerleave', off);
    btn.addEventListener('focus', on); btn.addEventListener('blur', off);
  }
  document.querySelectorAll('.sw-card').forEach(function (card) {
    var c = card.querySelector('.sw-load canvas.orb-ref');
    card.addEventListener('pointerenter', function () { set(c, 'search'); });
    card.addEventListener('pointerleave', function () { set(c, 'idle'); });
    if (!window.matchMedia('(hover: hover)').matches) return;
    set(c, 'idle');
  });
})();

/* The path so far: each row opens for a little more, one at a time. */
(function () {
  var rows = Array.prototype.slice.call(document.querySelectorAll('.path-row'));
  rows.forEach(function (row) {
    var btn = row.querySelector('.path-top');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var open = !row.classList.contains('is-open');
      rows.forEach(function (r) { r.classList.remove('is-open'); var b = r.querySelector('.path-top'); if (b) b.setAttribute('aria-expanded', 'false'); });
      if (open) { row.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
})();

/* Breadcrumb extensions turn over quietly, like a counter (exe -> bio -> id ...).
   Staggered, slow, paused when the tab is hidden; off under reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = Array.prototype.slice.call(document.querySelectorAll('.cr-ext[data-ext]'));
  els.forEach(function (el, n) {
    var list = el.dataset.ext.split(','), i = 0;
    el.textContent = '';
    var roll = document.createElement('span'); roll.className = 'cr-roll';
    var a = document.createElement('span'); a.textContent = '.' + list[0];
    roll.appendChild(a); el.appendChild(roll);
    el.style.width = a.offsetWidth + 'px';
    var turn = function () {
      if (document.hidden) return;
      i = (i + 1) % list.length;
      var b = document.createElement('span'); b.textContent = '.' + list[i];
      roll.appendChild(b);
      el.style.width = b.offsetWidth + 'px';
      requestAnimationFrame(function () { roll.classList.add('go'); });
      setTimeout(function () { roll.classList.remove('go'); roll.removeChild(roll.firstChild); }, 900);
    };
    setTimeout(function () { turn(); setInterval(turn, 4200); }, 1800 + n * 700);
  });
})();
