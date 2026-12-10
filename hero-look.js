/* "She looks at you": when the cursor rests for a moment, the head eases back
   to face the viewer. It only moves the scrub's target, by sending one synthetic
   pointer position at the screen centre (centre frame = facing forward); the
   scrub's own easing does the turn. Real mouse movement takes over instantly. */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var video = document.getElementById('hero-video');
  if (!video) return;
  var IDLE_MS = 2500;
  var timer = 0;
  var visible = true;
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(video);
  var lookAtViewer = function () {
    if (!visible) return;
    window.dispatchEvent(new PointerEvent('pointermove', { clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 }));
  };
  window.addEventListener('pointermove', function (e) {
    if (!e.isTrusted) return; // ignore our own synthetic event
    clearTimeout(timer);
    timer = setTimeout(lookAtViewer, IDLE_MS);
  });
})();
