/* "She looks at you": after the cursor rests for a few seconds, the head turns
   back to face the viewer, slowly (about 3.5 s, ease-in-out). It only moves the
   scrub's target, by feeding synthetic pointer positions that glide from the last
   cursor X to the screen centre (centre frame = facing forward); the scrub's own
   easing smooths it further. Any real mouse movement takes over at once. */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var video = document.getElementById('hero-video');
  if (!video) return;
  var IDLE_MS = 3000, DURATION = 3500;
  var timer = 0, raf = 0, lastX = window.innerWidth / 2, visible = true;
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(video);
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var send = function (x) { window.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: window.innerHeight / 2 })); };
  var lookAtViewer = function () {
    if (!visible) return;
    var from = lastX, to = window.innerWidth / 2, t0 = performance.now();
    if (Math.abs(from - to) < 4) return;
    (function step(now) {
      var k = Math.min(1, (now - t0) / DURATION);
      send(from + (to - from) * ease(k));
      if (k < 1) raf = requestAnimationFrame(step);
    })(t0);
  };
  window.addEventListener('pointermove', function (e) {
    if (!e.isTrusted) return; // our own synthetic events
    cancelAnimationFrame(raf);
    lastX = e.clientX;
    clearTimeout(timer);
    timer = setTimeout(lookAtViewer, IDLE_MS);
  });
})();
