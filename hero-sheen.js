/* Hero headline: a slow, quiet light passing through "become solutions." now
   and then. The headline itself stays still. Each word carries a slice of one
   gradient that spans the whole line, so the light reads as one continuous band.
   Off under reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var line = document.querySelectorAll('.hero-h1-c > .block')[1];
  if (!line) return;
  var words = Array.prototype.slice.call(line.querySelectorAll('.hw'));
  var INK = '#171717', LIGHT = '#a8a8a8';
  var FIRST = 2600, EVERY = 9000, DUR = 2600;
  var W = 0, lefts = [];
  var measure = function () {
    var box = line.getBoundingClientRect();
    W = box.width;
    lefts = words.map(function (w) { return w.getBoundingClientRect().left - box.left; });
    words.forEach(function (w) {
      w.style.backgroundImage = 'linear-gradient(100deg,' + INK + ' 0%,' + INK + ' 44%,' + LIGHT + ' 50%,' + INK + ' 56%,' + INK + ' 100%)';
      w.style.backgroundSize = (W * 3) + 'px 100%';
      w.style.backgroundRepeat = 'no-repeat';
      w.style.webkitBackgroundClip = 'text';
      w.style.backgroundClip = 'text';
      w.style.color = 'transparent';
    });
  };
  var place = function (bandX) { // band centre, in line coordinates
    words.forEach(function (w, i) { w.style.backgroundPosition = (bandX - 1.5 * W - lefts[i]) + 'px 0'; });
  };
  var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };
  var pass = function () {
    measure();
    var t0 = performance.now(), from = -0.35 * W, to = 1.35 * W;
    (function step(now) {
      var k = Math.min(1, (now - t0) / DUR);
      place(from + (to - from) * ease(k));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  };
  setTimeout(function () {
    measure(); place(-W);
    pass();
    setInterval(function () { if (!document.hidden) pass(); }, EVERY);
  }, FIRST);
  window.addEventListener('resize', function () { measure(); place(-W); });
})();
