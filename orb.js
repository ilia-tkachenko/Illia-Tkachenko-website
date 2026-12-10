/* Pixel "thinking" orbs: a sphere drawn from checkerboard squares on a small
   canvas, each with its own motion character. Used beside the Process steps:
   search (a light sweeps across), explore (cells drift out and back),
   shape (the checker flips in waves), deliver (steady and whole).
   Hover a step and its orb turns to follow the cursor. Runs only while visible;
   a still frame under reduced motion. No dependencies. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var orbs = Array.prototype.slice.call(document.querySelectorAll('canvas.orb'));
  if (!orbs.length) return;
  var LAT = 6, LON = 12;

  orbs.forEach(function (cv) {
    var ctx = cv.getContext('2d');
    var state = cv.dataset.state || 'deliver';
    var host = cv.closest('[data-orb-host]') || cv.parentNode;
    var ink = getComputedStyle(cv).color;
    var size = 0, dpr = 1;
    var spin = Math.random() * 6.28, follow = 0, followTarget = 0, hover = 0, hoverTarget = 0;
    var visible = false, running = false, t0 = performance.now();

    var resize = function () {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      size = cv.clientWidth;
      cv.width = cv.height = Math.round(size * dpr);
    };

    var draw = function (now) {
      var t = (now - t0) / 1000;
      var c = size / 2, R = size * 0.38;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = ink;
      var speed = { search: 0.35, explore: 0.55, shape: 0.45, deliver: 0.22 }[state] || 0.3;
      if (!reduce) spin += speed * (1 + hover * 0.8) / 60;
      follow += (followTarget - follow) * 0.08;
      hover += (hoverTarget - hover) * 0.08;
      var rot = spin + follow;
      for (var i = 0; i < LAT; i++) {
        var lat = (-0.5 + (i + 0.5) / LAT) * Math.PI * 0.92;
        var cl = Math.cos(lat), sl = Math.sin(lat);
        for (var j = 0; j < LON; j++) {
          var on = (i + j) % 2 === 0;
          if (state === 'shape') on = ((i + j + Math.floor(t * 1.6 + i * 0.45)) % 2) === 0;
          if (!on) continue;
          var lon = (j / LON) * Math.PI * 2 + rot;
          var z = cl * Math.cos(lon);
          if (z < 0.04) continue;
          var r = R;
          if (state === 'explore') r = R * (1 + 0.2 * Math.sin(t * 1.8 + i * 1.3 + j * 2.1) * (0.55 + 0.45 * Math.sin(t * 0.7)));
          var x = c + r * cl * Math.sin(lon), y = c - r * sl;
          var s = R * 0.34 * Math.sqrt(cl) * (0.3 + 0.7 * z);
          var a = 0.18 + 0.82 * z;
          if (state === 'search') {
            var sweep = Math.cos(Math.atan2(x - c, R) * 2.2 - Math.sin(t * 1.1) * 2.2);
            a *= 0.22 + 0.78 * Math.pow(Math.max(0, sweep), 3);
          }
          if (state === 'explore') a *= 0.55 + 0.45 * Math.sin(t * 2 + i + j * 1.7);
          ctx.globalAlpha = Math.max(0, Math.min(1, a));
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    var loop = function (now) {
      if (!visible) { running = false; return; }
      draw(now);
      requestAnimationFrame(loop);
    };
    var start = function () { if (!running && !reduce) { running = true; requestAnimationFrame(loop); } };

    resize();
    draw(performance.now());
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; if (visible) start(); }).observe(cv);
    window.addEventListener('resize', function () { resize(); draw(performance.now()); });

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      host.addEventListener('pointermove', function (e) {
        var b = host.getBoundingClientRect();
        followTarget = ((e.clientX - b.left) / b.width - 0.5) * 2.4; // the orb turns toward the cursor
        hoverTarget = 1;
        if (reduce) { follow = followTarget; draw(performance.now()); }
      });
      host.addEventListener('pointerleave', function () { followTarget = 0; hoverTarget = 0; });
    }
  });
})();
