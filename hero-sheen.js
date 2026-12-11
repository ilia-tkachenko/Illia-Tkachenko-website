/* Hero headline: a slow, soft tone wave. A wide diagonal band drifts across
   "Where ideas become solutions." and back again, easing at each end, so the
   black breathes into graphite and silver and back. The words themselves stay still.
   Each word carries its own slice of one gradient that spans the whole
   headline, so the band reads as one continuous wave across both lines.
   Runs only while the hero is on screen; off under reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var h1 = document.querySelector('.hero-h1-c');
  if (!h1) return;
  var words = Array.prototype.slice.call(h1.querySelectorAll('.hw'));
  if (!words.length) return;
  var INK = '#151515';
  var GRAD = 'linear-gradient(118deg,' + INK + ' 0%,' + INK + ' 30%,#5c5c58 38%,#a9a9a3 46%,#c4c4bd 49%,#8a8a85 54%,#4a4a47 61%,' + INK + ' 68%,' + INK + ' 100%)';
  var PERIOD = 13000;          // there and back again
  var W = 0, H = 0, lefts = [], tops = [];
  var measure = function () {
    var box = h1.getBoundingClientRect();
    W = box.width || 1; H = box.height || 1;
    lefts = words.map(function (w) { return w.getBoundingClientRect().left - box.left; });
    tops = words.map(function (w) { return w.getBoundingClientRect().top - box.top; });
    words.forEach(function (w) {
      w.style.backgroundImage = GRAD;
      w.style.backgroundSize = (W * 3) + 'px ' + H + 'px';
      w.style.backgroundRepeat = 'no-repeat';
      w.style.webkitBackgroundClip = 'text';
      w.style.backgroundClip = 'text';
      w.style.color = 'transparent';
    });
  };
  var place = function (bandX) { // band centre, in headline coordinates
    words.forEach(function (w, i) { w.style.backgroundPosition = (bandX - 1.5 * W - lefts[i]) + 'px ' + (-tops[i]) + 'px'; });
  };
  var visible = true, t0 = performance.now();
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(h1);
  var frame = function (now) {
    if (visible && !document.hidden) {
      var k = (1 - Math.cos(((now - t0) / PERIOD) * Math.PI * 2)) / 2; // 0 -> 1 -> 0, eased at both ends
      place(-0.25 * W + k * 1.5 * W);
    }
    requestAnimationFrame(frame);
  };
  var start = function () { measure(); place(-0.25 * W); t0 = performance.now(); requestAnimationFrame(frame); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(start, 1200); });
  window.addEventListener('resize', measure);
})();
