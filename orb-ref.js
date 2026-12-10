/* Reference-style pixel orbs (canvas.orb-ref, data-state=...).
   A checker of curved cells on a sphere: 30 degree cells, five rows, cells
   swell toward the right side. Eight states after the reference:
   think (cells dim and return at random), search (all dim, one light travels),
   explore (slow turn), decide (turns one way, stops, turns back),
   generate (tumbles forward over the top), extract (shrinks to a small flat
   grid and opens back into a sphere), accelerate (spins with a moving light),
   define (flattens into an even grid and bulges back).
   Colour comes from CSS color, so it works on white and on black.
   Runs only while visible; still frame under reduced motion. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D = Math.PI / 180;
  var ROWS = [-60, -30, 0, 30, 60];
  var sstep = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  var hash = function (a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); };
  // a smooth 0..1..0 pulse that repeats with a random offset per cell
  var pulse = function (t, seed, period, width) {
    var ph = ((t / period + seed) % 1 + 1) % 1;
    return Math.exp(-Math.pow((ph - .5) / width, 2));
  };
  // 0 -> 1 -> hold -> 0 cycle (for flat/sphere morphs)
  var cycle = function (t, period) {
    var p = (t % period) / period;
    return p < .3 ? sstep(0, .3, p) : p < .55 ? 1 : p < .85 ? 1 - sstep(.55, .85, p) : 0;
  };

  var draw = function (cv, ctx, size, state, t) {
    var c = size / 2, R = size * .44;
    // timings measured from the reference video at 60 fps
    var phase = -5, pitch = 0, flat = 0, scale = 1, TAU = Math.PI * 2;
    var hold = function (p, segs) { // segs: [[len, from, to]...] in fractions of the period, eased between
      var acc = 0;
      for (var i = 0; i < segs.length; i++) { var g = segs[i]; if (p < acc + g[0]) return g[1] + (g[2] - g[1]) * sstep(0, 1, (p - acc) / g[0]); acc += g[0]; }
      return segs[segs.length - 1][2];
    };
    if (state === 'explore') { phase = -5 + 13 * Math.sin(TAU * t / 2.27); pitch = 9 * Math.cos(TAU * t / 2.27); }
    if (state === 'decide') { var n = Math.floor(t / .533), f = (t / .533) - n; phase = -5 + 30 * (n + sstep(.75, 1, f)); }
    if (state === 'generate') { var ng = Math.floor(t / 2.6), fg = (t / 2.6) - ng; pitch = 120 * (ng + sstep(0, .615, fg)); }
    if (state === 'accelerate') phase = -5 + 60 * t;
    if (state === 'extract') { var m = hold((t % 1.6) / 1.6, [[.42, 1, 1], [.125, 1, 0], [.33, 0, 0], [.125, 0, 1]]); flat = 1 - m; scale = .67 + .33 * m; }
    if (state === 'define') flat = hold((t % 1.6) / 1.6, [[.42, 0, 0], [.08, 0, 1], [.42, 1, 1], [.08, 1, 0]]);
    var cp = Math.cos(pitch * D), sp = Math.sin(pitch * D);
    var lonOff = ((phase % 30) + 30) % 30; // keep the checker parity stable while it turns
    var turns = Math.floor((phase - lonOff) / 30 + .5);
    var lightAng = state === 'accelerate' ? (Math.sin(t * 1.7) * 60) : 0;
    var latShift = 0, latTurns = 0;
    if (pitch) { latShift = ((pitch % 30) + 30) % 30; latTurns = Math.floor((pitch - latShift) / 30 + .5); }

    ctx.clearRect(0, 0, size, size);
    var cells = [];
    // measured from the reference: cells sit on an orthographic sphere (centres at sin of 30 degree steps)
    // but their size grows from the left rim to the right side; edges are keystoned along the sphere
    var WT = [[-1, .13], [-.93, .15], [-.52, .17], [-.07, .235], [.37, .33], [.78, .37], [1, .38]];
    var wOf = function (x) {
      for (var i = 1; i < WT.length; i++) if (x <= WT[i][0]) { var a = WT[i - 1], b = WT[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); }
      return .38;
    };
    for (var k = -4; k <= 4; k++) {
      for (var r = -3; r <= 3; r++) {
        var th = k * 30 + lonOff - 30, ph = r * 30 + latShift;
        var on = ((k - turns + r - latTurns) % 2 + 2) % 2 === 0;
        if (!on) continue;
        if (Math.abs(th) > 88 || Math.abs(ph) > 88) continue;
        var X = Math.sin(th * D), Y = Math.sin(ph * D);
        var ct = Math.cos(th * D), cph = Math.cos(ph * D);
        var w = wOf(X) * Math.pow(cph, .15) * Math.min(1, Math.pow(Math.max(0, ct) / .3, .6));
        var h = wOf(X) * Math.pow(cph, .45) * (1 + .3 * Math.max(0, X - .4) / .4);
        var hw = w / 2, hh = h / 2;
        var tx = -X * Y * .22, ty = -X * Y * .12; // keystone: edges follow the sphere
        var corners = [[X - hw, Y - hh + tx * hw * -1], [X + hw, Y - hh + tx * hw], [X + hw, Y + hh + ty * hw * 0 + tx * hw], [X - hw, Y + hh - tx * hw]];
        corners = [
          [X - hw - ty * hh, Y - hh - tx * hw], [X + hw - ty * hh, Y - hh + tx * hw],
          [X + hw + ty * hh, Y + hh + tx * hw], [X - hw + ty * hh, Y + hh - tx * hw]
        ];
        var z = ct * cph, ctr = [X, Y, z];
        if (flat > 0) {
          var gx = th / 30 * .36, gy = ph / 30 * .36, hs = .125;
          var fl = [[gx - hs, gy - hs], [gx + hs, gy - hs], [gx + hs, gy + hs], [gx - hs, gy + hs]];
          corners = corners.map(function (p, i) { return [p[0] + (fl[i][0] - p[0]) * flat, p[1] + (fl[i][1] - p[1]) * flat]; });
          ctr = [X + (gx - X) * flat, Y + (gy - Y) * flat, z];
          if ((Math.abs(th) > 61 || Math.abs(ph) > 61) && flat > .5) continue;
        }
        var vis = sstep(.3, .5, ct) * sstep(.2, .45, cph) * (1 - sstep(1.0, 1.12, Math.hypot(X, Y)));
        if (vis <= 0) continue;
        var b = 1, id = k - turns, idr = r - latTurns;
        if (state === 'think') b = .38 + .62 * (.5 + .5 * Math.cos(TAU * t / 1.27 - (ctr[0] + 1) * 1.7 + hash(id, idr) * .5));
        if (state === 'search') {
          var la = -TAU * t / 1.53, lx = .12 + Math.cos(la) * .5, ly = Math.sin(la) * .55;
          var dd = Math.pow(ctr[0] - lx, 2) + Math.pow(ctr[1] - ly, 2);
          b = .32 + .68 * Math.exp(-dd / .03);
        }
        if (state === 'accelerate') b = .2 + .8 * Math.pow(sstep(-.9, .6, ctr[0]), 1.4) * (.75 + .25 * Math.cos(th * D));
        cells.push([z, corners, b * vis, flat]);
      }
    }
    cells.sort(function (p, q) { return p[0] - q[0]; });
    cells.forEach(function (cl) {
      ctx.globalAlpha = Math.max(0, Math.min(1, cl[2]));
      var P = cl[1].map(function (p) { return [c + p[0] * R * scale, c - p[1] * R * scale]; });
      var cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2;
      var dx = cx - c, dy = cy - c, dl = Math.hypot(dx, dy) || 1, rr = dl / (R * scale);
      ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
      for (var i = 0; i < 4; i++) {
        var A = P[i], B = P[(i + 1) % 4], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
        var nx = mx - cx, ny = my - cy, nl = Math.hypot(nx, ny) || 1;
        var out = Math.max(0, (nx * dx + ny * dy) / (nl * dl)) * rr * rr * .15 * Math.hypot(B[0] - A[0], B[1] - A[1]) * (1 - (cl[3] || 0));
        ctx.quadraticCurveTo(mx + nx / nl * out, my + ny / nl * out, B[0], B[1]);
      }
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
    cv._ref = { set: function (s) { cv.dataset.state = s; } };
    new IntersectionObserver(function (e) { it.vis = e[0].isIntersecting; }).observe(cv);
    return it;
  });
  var frame = function (now) {
    items.forEach(function (it) {
      if (!it.vis && !reduce) return;
      it.ctx.fillStyle = getComputedStyle(it.cv).color;
      draw(it.cv, it.ctx, it.size, it.cv.dataset.state || 'explore', reduce ? 1.2 : (now - it.t0) / 1000);
    });
    if (!reduce) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  window.addEventListener('resize', function () { items.forEach(function (it) { it.fit(); }); if (reduce) requestAnimationFrame(frame); });
  window.drawRefOrb = draw;
})();
