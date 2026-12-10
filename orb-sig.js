/* Signature pixel orbs (canvas.orb-sig, data-state=...).
   Built on our own checker sphere (orb.js, left untouched) and given two things
   from the reference: volume and rhythm.
   Volume: every square is sized like a halftone by a lamp up to the right, so
   the lit side carries big squares and the far side small ones.
   Rhythm: motions move, then hold, with the timings measured from the video.
   States: think, search, explore, decide, generate, extract, accelerate,
   define, shape, deliver, listen. Colour comes from CSS color.
   Turns a little toward the cursor in its host; runs only while visible;
   a still frame under reduced motion. No dependencies. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var LAT = 6, LON = 12, TAU = Math.PI * 2, D = Math.PI / 180;
  var L = (function (t, p) { return [Math.cos(p) * Math.sin(t), Math.sin(p), Math.cos(p) * Math.cos(t)]; })(58 * D, 18 * D);
  var sstep = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };
  var hash = function (a, b, c) { var h = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453; return h - Math.floor(h); };
  var seg = function (p, segs) {
    var acc = 0;
    for (var i = 0; i < segs.length; i++) { var g = segs[i]; if (p < acc + g[0]) return g[1] + (g[2] - g[1]) * sstep(0, 1, (p - acc) / g[0]); acc += g[0]; }
    return segs[segs.length - 1][2];
  };

  var Orb = function (cv) {
    var o = this;
    o.cv = cv; o.ctx = cv.getContext('2d');
    o.state = cv.dataset.state || 'deliver';
    o.prev = null; o.mix = 1; o.mixAt = 0; o.t0 = performance.now(); o.born = 0;
    o.spin = 0; o.follow = 0; o.followT = 0; o.visible = false; o.running = false;
    o.seeds = []; for (var q = 0; q < LAT * LON; q++) o.seeds.push([Math.random() * TAU, .9 + Math.random() * 1.1, Math.random()]);
    o.host = cv.closest('[data-orb-host]') || cv.parentNode;
    o.resize();
  };
  Orb.prototype.resize = function () {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.size = this.cv.clientWidth;
    this.cv.width = this.cv.height = Math.round(this.size * this.dpr);
  };
  Orb.prototype.set = function (s) {
    if (s === this.state) return;
    this.prev = this.state; this.prevT0 = this.t0; this.state = s; this.mix = 0; this.mixAt = this.t0 = performance.now();
    if (reduce) { this.mix = 1; this.draw(performance.now()); } else this.start();
  };

  // one pass of the sphere in state st, at opacity k
  Orb.prototype.pass = function (st, k, now, t0) {
    var o = this, ctx = o.ctx, size = o.size, c = size / 2, R = size * .37;
    var t = reduce ? 0 : (now - t0) / 1000;
    var yaw = o.follow, pitch = 0, flat = 0, pull = 0, scale = 1;
    // rhythm (from the reference)
    if (st === 'think') yaw += t * 10 * D;
    if (st === 'search') yaw += t * 14 * D;
    if (st === 'explore') { yaw += 16 * D * Math.sin(TAU * t / 2.27) + t * 6 * D; pitch = 9 * D * Math.cos(TAU * t / 2.27); }
    if (st === 'decide') { var n = Math.floor(t / .533), f = t / .533 - n; yaw += (n + sstep(.72, 1, f)) * TAU / LON; }
    if (st === 'generate') { var ng = Math.floor(t / 2.6), fg = t / 2.6 - ng; pitch = (ng + sstep(0, .615, fg)) * 120 * D; yaw += 20 * D; }
    if (st === 'accelerate') yaw += (t * 70 + 25 * Math.sin(TAU * t / 2)) * D;
    if (st === 'extract') { pull = seg((t % 1.6) / 1.6, [[.42, 0, 0], [.125, 0, 1], [.33, 1, 1], [.125, 1, 0]]); yaw += t * 8 * D; }
    if (st === 'define') { flat = seg((t % 3.2) / 3.2, [[.3, 1, 1], [.2, 1, 0], [.4, 0, 0], [.1, 0, 1]]); yaw += t * 6 * D; }
    if (st === 'shape' || st === 'deliver' || st === 'listen') yaw += t * (st === 'deliver' ? 12 : 9) * D;
    var gen = 1;
    if (st === 'generate' && !reduce) { if (o.visible && !o.born) o.born = now; gen = o.born ? ease((now - o.born) / 2200) : 0; }
    var cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    var head = TAU * t / 1.05; // accelerate: the head of the circling arrow
    var cells = [];
    for (var i = 0; i < LAT; i++) {
      var lat = (-.5 + (i + .5) / LAT) * Math.PI * .92, cl = Math.cos(lat), sl = Math.sin(lat);
      for (var j = 0; j < LON; j++) {
        var on = (i + j) % 2 === 0;
        if (st === 'shape') on = ((i + j + Math.floor(t * 1.6 + i * .45)) % 2) === 0;
        if (!on) continue;
        var lon = (j / LON) * TAU;
        var v = [cl * Math.sin(lon), sl, cl * Math.cos(lon)];
        if (st === 'generate') v = [v[1], v[0], v[2]]; // tumble around a horizontal axis
        var x = v[0] * cyw + v[2] * syw, z = -v[0] * syw + v[2] * cyw, y = v[1];
        var y2 = y * cp - z * sp; z = y * sp + z * cp; y = y2;
        if (z < .05) continue;
        // volume: halftone size from the light
        var lit = Math.max(0, x * L[0] + y * L[1] + z * L[2]);
        var s = R * .48 * Math.sqrt(cl) * (.5 + .5 * Math.pow(lit, .9)) * (.6 + .4 * z);
        var a = .55 + .45 * Math.pow(z, .5);
        var r = 1, sd = o.seeds[i * LON + j];
        if (st === 'explore') r = 1 + .16 * Math.sin(t * 1.8 + i * 1.3 + j * 2.1) * (.55 + .45 * Math.sin(t * .7));
        if (st === 'think') r = 1 + .035 * Math.sin(TAU * t / 2.54);
        if (st === 'extract') { var d = pull * (.35 + .4 * sd[2]); r = 1 - d; s *= 1 - .45 * pull; a *= 1 - .25 * pull + .5 * d; }
        var X = x * r, Y = y * r;
        if (st === 'define') { // rough sizes settle into a crisp grid
          s *= 1 + flat * (sd[2] - .5) * 1.3; a *= 1 - .35 * flat * sd[1] * .5;
        }
        if (st === 'generate' && gen < 1) { var dd = (1 - gen) * sd[1]; X += Math.cos(sd[0]) * dd; Y += Math.sin(sd[0]) * dd; a *= gen; }
        // light and brightness per state
        if (st === 'think') a *= .38 + .62 * (.5 + .5 * Math.cos(TAU * t / 1.27 - (X + 1) * 1.7));
        if (st === 'search') {
          var la = -TAU * t / 1.53, lx = .1 + Math.cos(la) * .5, ly = Math.sin(la) * .5;
          var sw = Math.cos(Math.atan2(X, 1) * 2.2 - Math.sin(t * 1.1) * 2.2);
          a *= .36 + .3 * Math.pow(Math.max(0, sw), 3) + .7 * Math.exp(-(Math.pow(X - lx, 2) + Math.pow(Y - ly, 2)) / .035);
        }
        if (st === 'explore') a *= .6 + .4 * Math.sin(t * 2 + i + j * 1.7);
        if (st === 'decide') {
          var stepN = Math.floor(t / .533), fl = 1 - sstep(0, .5, t / .533 - stepN);
          var pick = hash(i, j, stepN) < .14;
          a *= pick ? .55 + .45 * (1 - fl * .2) + .3 * fl : .55;
          if (pick) s *= 1 + .25 * fl;
        }
        if (st === 'accelerate') { // a bright arrow running round the sphere, its tail fading behind
          var ang = Math.atan2(-Y, X), behind = ((head - ang) % TAU + TAU) % TAU;
          a *= .28 + .72 * Math.exp(-behind * 1.15);
          s *= .85 + .3 * Math.exp(-behind * 1.8);
        }
        if (st === 'listen') { var rr = Math.hypot(X, Y), ring = (t * .55) % 1; a *= .45 + .55 * Math.exp(-Math.pow((rr - ring * 1.3) * 3.2, 2)); }
        cells.push([z, c + X * R * scale, c - Y * R * scale, s, Math.max(0, Math.min(1, a))]);
      }
    }
    cells.sort(function (p, q) { return p[0] - q[0]; });
    cells.forEach(function (cl2) { ctx.globalAlpha = cl2[4] * k; ctx.fillRect(cl2[1] - cl2[3] / 2, cl2[2] - cl2[3] / 2, cl2[3], cl2[3]); });
  };

  Orb.prototype.draw = function (now) {
    var o = this, ctx = o.ctx;
    o.follow += (o.followT - o.follow) * .08;
    if (!reduce) o.mix = Math.min(1, (now - o.mixAt) / 480);
    ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
    ctx.clearRect(0, 0, o.size, o.size);
    ctx.fillStyle = getComputedStyle(o.cv).color;
    var m = ease(o.mix);
    if (o.prev && m < 1) o.pass(o.prev, 1 - m, now, o.prevT0);
    o.pass(o.state, o.prev && m < 1 ? m : 1, now, o.t0);
    ctx.globalAlpha = 1;
  };
  Orb.prototype.start = function () {
    var o = this;
    if (o.running || reduce || !o.visible) return;
    o.running = true;
    var loop = function (now) { if (!o.visible) { o.running = false; return; } o.draw(now); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  };

  var orbs = Array.prototype.slice.call(document.querySelectorAll('canvas.orb-sig')).map(function (cv) {
    var o = new Orb(cv); cv._sig = o;
    o.draw(performance.now());
    new IntersectionObserver(function (e) { o.visible = e[0].isIntersecting; if (o.visible) o.start(); }).observe(cv);
    if (fine) {
      o.host.addEventListener('pointermove', function (e) { var b = o.host.getBoundingClientRect(); o.followT = ((e.clientX - b.left) / b.width - .5) * 1.4; });
      o.host.addEventListener('pointerleave', function () { o.followT = 0; });
    }
    return o;
  });
  window.addEventListener('resize', function () { orbs.forEach(function (o) { o.resize(); o.draw(performance.now()); }); });
})();
