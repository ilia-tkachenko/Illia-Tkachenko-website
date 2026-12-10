/* Live ticker: the bracketed signal line speeds up a little while the cursor
   moves fast and settles back to its normal crawl when it rests. Changes only
   the playback rate of the existing CSS crawl. Mouse screens, not reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var track = document.getElementById('sig-track');
  if (!track || !track.getAnimations) return;
  var MAX = 3.2;           // top speed, x normal
  var lastX = null, lastT = 0, boost = 0, rate = 1;
  window.addEventListener('pointermove', function (e) {
    if (!e.isTrusted) return;
    var now = performance.now();
    if (lastX !== null && now > lastT) {
      var v = Math.abs(e.clientX - lastX) / (now - lastT); // px per ms
      boost = Math.max(boost, Math.min(1, v / 2.5));
    }
    lastX = e.clientX; lastT = now;
  });
  (function tick() {
    var anim = track.getAnimations()[0];
    boost *= 0.94;                              // settles in about a second
    var target = 1 + boost * (MAX - 1);
    rate += (target - rate) * 0.08;
    if (anim && Math.abs(anim.playbackRate - rate) > 0.005) anim.playbackRate = rate;
    requestAnimationFrame(tick);
  })();
})();
