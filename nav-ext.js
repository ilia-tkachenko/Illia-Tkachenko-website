/* Menu file extensions: hidden by default. Hovering an item lets a small
   extension fade in beside it and drift slowly through the formats
   (.exe -> .bio -> .id -> .exe), then rest on the first while the cursor stays.
   It sits out of the layout, so the menu never shifts. Mouse screens only. */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var STEP = 700, SWAP = 320;
  document.querySelectorAll('.nav-in a').forEach(function (a) {
    var el = a.querySelector('.ext');
    if (!el) return;
    var list = el.dataset.ext.split(','), timers = [];
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    var swapTo = function (text) {
      el.classList.add('is-swap');
      timers.push(setTimeout(function () { el.textContent = text; el.classList.remove('is-swap'); }, SWAP));
    };
    a.addEventListener('mouseenter', function () {
      clear();
      el.textContent = '.' + list[0];
      el.classList.remove('is-swap');
      el.classList.add('is-on');
      if (reduce) return;
      var seq = list.slice(1).concat(list[0]); // ends on the default
      seq.forEach(function (x, i) { timers.push(setTimeout(function () { swapTo('.' + x); }, STEP * (i + 1))); });
    });
    a.addEventListener('mouseleave', function () { clear(); el.classList.remove('is-on', 'is-swap'); });
  });
})();
