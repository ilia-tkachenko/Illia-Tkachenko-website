/* Hero headline depth: the two headline lines drift a few pixels against the
   head turn (front line further than back line), so the type reads as a layer
   in front of the video. Reads the video's current frame only; the scrub itself
   is untouched. Mouse/trackpad screens only, off under reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var video = document.getElementById('hero-video');
  var lines = document.querySelectorAll('.hero-h1-c > .block');
  if (!video || lines.length < 2) return;
  var AMP = [4, 8]; // px: italic line behind, big line in front
  var visible = true;
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(video);
  var cur = 0;
  (function tick() {
    if (visible && video.duration) {
      var turn = video.currentTime / video.duration - 0.5; // -0.5 (left) .. 0.5 (right)
      cur += (-turn * 2 - cur) * 0.12;
      lines[0].style.transform = 'translate3d(' + (cur * AMP[0]).toFixed(2) + 'px,0,0)';
      lines[1].style.transform = 'translate3d(' + (cur * AMP[1]).toFixed(2) + 'px,0,0)';
    }
    requestAnimationFrame(tick);
  })();
})();
