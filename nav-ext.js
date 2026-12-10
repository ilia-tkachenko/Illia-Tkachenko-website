/* Menu file extensions: Human.exe, Process.doc, Output.mp4, Connect.url stay
   still. Hovering an item runs its extension once through the other formats
   (.exe -> .bio -> .id -> .exe) and stops where it started. Mouse screens only;
   static under reduced motion. Width is fixed, so nothing in the menu shifts. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('.nav-in a').forEach(function (a) {
    var el = a.querySelector('.ext');
    if (!el) return;
    var list = el.dataset.ext.split(','), busy = false;
    var show = function (text) {
      el.classList.add('is-out');
      setTimeout(function () {
        el.textContent = text;
        el.classList.remove('is-out'); el.classList.add('is-in');
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('is-in'); }); });
      }, 140);
    };
    a.addEventListener('mouseenter', function () {
      if (busy) return;
      busy = true;
      var seq = list.slice(1).concat(list[0]); // ends on the default
      seq.forEach(function (x, i) { setTimeout(function () { show('.' + x); }, 120 + i * 380); });
      setTimeout(function () { busy = false; }, 120 + seq.length * 380 + 200);
    });
  });
})();
