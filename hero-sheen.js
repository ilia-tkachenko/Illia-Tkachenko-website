/* Hero headline: a slow, silky shimmer. Two soft, wide graphite glows drift
   across "Where ideas become solutions." and back, each at its own pace, so
   the tone flows like light on fabric instead of one band sweeping by.
   The words themselves stay still. Each word carries its own slice of
   gradients that span the whole headline, so the glow reads as one surface.
   Runs only while the hero is on screen; off under reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var h1 = document.querySelector('.hero-h1-c');
  if (!h1) return;
  var words = Array.prototype.slice.call(h1.querySelectorAll('.hw'));
  if (!words.length) return;
  var INK = '#151515';
  // soft glow: transparent at the edges, eased in the middle (no hard stops)
  var glow = function (c) {
    return 'linear-gradient(95deg, transparent 0%, transparent 34%, ' + c + '33 40%, ' + c + '99 45%, ' + c + ' 50%, ' + c + '99 55%, ' + c + '33 60%, transparent 66%, transparent 100%)';
  };
  var A = { col: '#8d8d88', period: 17000, phase: 0 };
  var B = { col: '#6e6e6a', period: 23000, phase: 0.37 };
  var W = 0, H = 0, lefts = [], tops = [];
  var measure = function () {
    var box = h1.getBoundingClientRect();
    W = box.width || 1; H = box.height || 1;
    lefts = words.map(function (w) { return w.getBoundingClientRect().left - box.left; });
    tops = words.map(function (w) { return w.getBoundingClientRect().top - box.top; });
    words.forEach(function (w) {
      w.style.backgroundColor = 'transparent';
      w.style.backgroundImage = glow(A.col) + ',' + glow(B.col) + ',linear-gradient(' + INK + ',' + INK + ')';
      w.style.backgroundSize = (W * 3) + 'px ' + H + 'px,' + (W * 3.6) + 'px ' + H + 'px,100% 100%';
      w.style.backgroundRepeat = 'no-repeat';
      w.style.webkitBackgroundClip = 'text';
      w.style.backgroundClip = 'text';
      w.style.color = 'transparent';
    });
  };
  var pos = function (g, now, span) { // band centre goes 0 -> 1 -> 0, eased at both ends
    var k = (1 - Math.cos(((now / g.period) + g.phase) * Math.PI * 2)) / 2;
    return -0.3 * W + k * 1.6 * W - span / 2;
  };
  var place = function (now) {
    var xa = pos(A, now, W * 3), xb = pos(B, now, W * 3.6);
    words.forEach(function (w, i) {
      w.style.backgroundPosition = (xa - lefts[i]) + 'px ' + (-tops[i]) + 'px,' + (xb - lefts[i]) + 'px ' + (-tops[i]) + 'px,0 0';
    });
  };
  var visible = true;
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(h1);
  var frame = function (now) {
    if (visible && !document.hidden) place(now);
    requestAnimationFrame(frame);
  };
  var start = function () { measure(); place(performance.now()); requestAnimationFrame(frame); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { setTimeout(start, 1200); });
  window.addEventListener('resize', measure);
})();
