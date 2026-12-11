/* Reference-style pixel orbs (canvas.orb-ref, data-state=...).
   A real 3D sphere, orthographic: a 12 x 7 latitude/longitude checker whose
   cells are sized like a halftone by the light (a lamp up to the right), so the
   lit side has big cells and the far side small ones. Geometry and light were
   fitted to frames of the reference video; timings were measured at 60 fps.
   States: think, search, explore, decide, generate, extract, accelerate,
   define, and idle (still). Colour comes from CSS color (white or black page).
   Runs only while visible; a still frame under reduced motion. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D = Math.PI / 180, TAU = Math.PI * 2;
  var N = 12, M = 7, AMAX = .92, SMIN = .52, GAM = .94, LON0 = 4.05 + .2;
  var LIGHT = (function (t, p) { return [Math.cos(p) * Math.sin(t), Math.sin(p), Math.cos(p) * Math.cos(t)]; })(1.04, -.04);
  var sstep = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  var hash = function (a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); };
  var seg = function (p, segs) {
    var acc = 0;
    for (var i = 0; i < segs.length; i++) { var g = segs[i]; if (p < acc + g[0]) return g[1] + (g[2] - g[1]) * sstep(0, 1, (p - acc) / g[0]); acc += g[0]; }
    return segs[segs.length - 1][2];
  };
  var sph = function (l, p) { var cp = Math.cos(p); return [cp * Math.sin(l), Math.sin(p), cp * Math.cos(l)]; };

  var draw = function (cv, ctx, size, state, t) {
    var c = size / 2, R = size * .41;
    var yaw = 0, pitch = 0, flat = 0, scale = 1, i, j;
    if (state === 'explore') { yaw = 14 * D * Math.sin(TAU * t / 2.27); pitch = 8 * D * Math.cos(TAU * t / 2.27); }
    if (state === 'decide') { var n = Math.floor(t / .533), f = t / .533 - n; yaw = (n + sstep(.75, 1, f)) * TAU / N; }
    if (state === 'generate') { var ng = Math.floor(t / 2.6), fg = t / 2.6 - ng; pitch = (ng + sstep(0, .615, fg)) * 120 * D; }
    if (state === 'accelerate') yaw = t * 60 * D;
    if (state === 'extract') { var m = seg((t % 1.6) / 1.6, [[.42, 1, 1], [.125, 1, 0], [.33, 0, 0], [.125, 0, 1]]); flat = 1 - m; scale = .67 + .33 * m; }
    if (state === 'define') flat = seg((t % 1.6) / 1.6, [[.42, 0, 0], [.08, 0, 1], [.42, 1, 1], [.08, 1, 0]]);
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cpi = Math.cos(pitch), spi = Math.sin(pitch);
    var rot = function (v) { // yaw about Y, then pitch about X
      var x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy, y = v[1];
      return [x, y * cpi - z * spi, y * spi + z * cpi];
    };
    var dl = TAU / N, dp = Math.PI / M, cells = [];
    for (i = 0; i < N; i++) for (j = 0; j < M; j++) {
      if ((i + j) % 2) continue;
      if (j === 0 || j === M - 1) continue; // the polar caps only read as slivers
      var lc = i * dl + LON0, pc = -Math.PI / 2 + (j + .5) * dp;
      var axis = state === 'generate' ? function (v) { return [v[1], v[0], v[2]]; } : function (v) { return v; };
      var cn = rot(axis(sph(lc, pc)));
      if (cn[2] <= .03 && flat < .5) continue;
      var sh = Math.max(0, cn[0] * LIGHT[0] + cn[1] * LIGHT[1] + cn[2] * LIGHT[2]);
      var k = SMIN + (1 - SMIN) * Math.pow(sh, GAM);
      var h1 = dl * AMAX * k / 2, h2 = dp * AMAX * k / 2, pts = [], q;
      for (q = 0; q <= 4; q++) pts.push([lc + h1 * (-1 + q / 2), pc - h2]);
      for (q = 0; q <= 4; q++) pts.push([lc + h1, pc + h2 * (-1 + q / 2)]);
      for (q = 0; q <= 4; q++) pts.push([lc - h1 * (-1 + q / 2), pc + h2]);
      for (q = 0; q <= 4; q++) pts.push([lc - h1, pc - h2 * (-1 + q / 2)]);
      var P = pts.map(function (a) { return rot(axis(sph(a[0], a[1]))); });
      // flat grid target: where the cell sits as seen from the front, laid out evenly
      if (flat > 0) {
        var gl = Math.atan2(cn[0], cn[2]), gp = Math.asin(Math.max(-1, Math.min(1, cn[1])));
        if ((Math.abs(gl) > 70 * D || Math.abs(gp) > 70 * D) && flat > .5) continue;
        var big = state === 'define', gx = gl / dl * (big ? .42 : .32), gyy = gp / dp * (big ? .4 : .3), hs = (big ? .145 : .11) * (SMIN + (1 - SMIN) * .8);
        var corners = [[gx - hs, gyy - hs], [gx + hs, gyy - hs], [gx + hs, gyy + hs], [gx - hs, gyy + hs]];
        P = P.map(function (p, idx) {
          var e = Math.floor(idx / 5), w = (idx % 5) / 4, A = corners[e], B = corners[(e + 1) % 4];
          var fx = A[0] + (B[0] - A[0]) * w, fy = A[1] + (B[1] - A[1]) * w;
          return [p[0] + (fx - p[0]) * flat, p[1] + (fy - p[1]) * flat, p[2]];
        });
      }
      var vis = flat > .5 ? 1 : sstep(.2, .42, cn[2]);
      var b = 1;
      if (state === 'think') b = .38 + .62 * (.5 + .5 * Math.cos(TAU * t / 1.27 - (cn[0] + 1) * 1.7 + hash(i, j) * .5));
      if (state === 'search') {
        var la = -TAU * t / 1.53, lx = .12 + Math.cos(la) * .5, ly = Math.sin(la) * .55;
        b = .32 + .68 * Math.exp(-(Math.pow(cn[0] - lx, 2) + Math.pow(cn[1] - ly, 2)) / .03);
      }
      if (state === 'accelerate') b = .18 + .82 * Math.pow(Math.max(0, cn[2] * .9 - cn[0] * .35), 2.2);
      cells.push([cn[2], P, b * vis]);
    }
    ctx.clearRect(0, 0, size, size);
    cells.sort(function (a, b2) { return a[0] - b2[0]; });
    cells.forEach(function (cl) {
      ctx.globalAlpha = Math.max(0, Math.min(1, cl[2]));
      ctx.beginPath();
      cl[1].forEach(function (p, idx) { var x = c + p[0] * R * scale, y = c - p[1] * R * scale; if (idx) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.closePath(); ctx.fill();
    });
    ctx.globalAlpha = 1;
  };

  var list = Array.prototype.slice.call(document.querySelectorAll('canvas.orb-ref'));
  var items = list.map(function (cv) {
    var it = { cv: cv, ctx: cv.getContext('2d'), vis: false, t0: performance.now() - Math.random() * 2000 };
    var fit = function () {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      it.size = cv.clientWidth; cv.width = cv.height = Math.round(it.size * dpr);
      it.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit(); it.fit = fit;
    cv._ref = { set: function (s) { if (cv.dataset.state !== s) { cv.dataset.state = s; it.t0 = performance.now(); } } };
    new IntersectionObserver(function (e) { it.vis = e[0].isIntersecting; }).observe(cv);
    return it;
  });
  var frame = function (now) {
    items.forEach(function (it) {
      if (!it.vis && !reduce) return;
      it.ctx.fillStyle = getComputedStyle(it.cv).color;
      draw(it.cv, it.ctx, it.size, it.cv.dataset.state || 'idle', reduce ? 0 : (now - it.t0) / 1000);
    });
    if (!reduce) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  window.addEventListener('resize', function () { items.forEach(function (it) { it.fit(); }); if (reduce) requestAnimationFrame(frame); });
  window.drawRefOrb = draw;
})();
