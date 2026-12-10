/* Menu file extensions: each item carries a small extension that quietly changes
   now and then (Human.exe -> .bio -> .id), one item at a time, so the menu hints
   at what each section holds. Width is fixed, so nothing in the menu shifts.
   Static under reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var exts = Array.prototype.slice.call(document.querySelectorAll('.nav-in .ext, .nav-panel .ext'));
  if (!exts.length) return;
  var groups = {}; // same section in desktop and mobile menus changes together
  exts.forEach(function (el) {
    var key = el.parentNode.getAttribute('data-section');
    (groups[key] = groups[key] || { list: el.dataset.ext.split(','), i: 0, els: [] }).els.push(el);
  });
  var keys = Object.keys(groups), turn = 0;
  var swap = function () {
    if (document.hidden) return;
    var g = groups[keys[turn++ % keys.length]];
    g.i = (g.i + 1) % g.list.length;
    var next = '.' + g.list[g.i];
    g.els.forEach(function (el) {
      el.classList.add('is-out');
      setTimeout(function () { el.textContent = next; el.classList.remove('is-out'); el.classList.add('is-in');
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('is-in'); }); }); }, 260);
    });
  };
  setTimeout(function () { swap(); setInterval(swap, 2400); }, 3000);
})();
