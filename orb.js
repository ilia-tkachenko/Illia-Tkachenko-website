/* Pixel "thinking" orbs: a sphere drawn from checkerboard squares straight on
   the page (dark squares on white, light squares on black). Each state has its
   own motion, after the "AI thinking states" reference:
   think (slow breathing), search (a light sweeps across), explore (cells drift
   out and back), shape (the checker flips in waves), deliver (steady, whole),
   generate (assembles on first view, then rows streak like a scan),
   listen (a soft ripple from the centre), decide (many candidates light up,
   fewer and fewer, until one stays), extract (cells are pulled to the core),
   accelerate (spins up with short trails), define (rough sizes settle into a
   crisp grid).

   Interaction: any element with data-orb-cue="state:label" changes an orb while
   the pointer is on it (and for 1.8s after a tap or click). The orb it changes
   is the one inside that element, otherwise the section's orb. States
   crossfade. Orbs turn toward the cursor in their host, and fast scrolling
   spins them a little faster. Runs only while visible; a still frame under
   reduced motion. No dependencies. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var canv = Array.prototype.slice.call(document.querySelectorAll('canvas.orb'));
  if (!canv.length) return;
  var LAT = 6, LON = 12, N = LAT * LON;
  var SPEED = { search: .35, explore: .55, shape: .45, deliver: .22, think: .18, generate: .3, listen: .2,
                decide: .3, extract: .4, accelerate: 2.6, define: .25 };

  var scrollBoost = 0, lastY = window.scrollY;
  window.addEventListener('scroll', function () {
    var dy = Math.abs(window.scrollY - lastY); lastY = window.scrollY;
    scrollBoost = Math.min(2.5, Math.max(scrollBoost, dy / 40));
  }, { passive: true });

  var hash = function (a, b, c) { var h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return h - Math.floor(h); };
  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };

  var Orb = function (cv) {
    var o = this;
    o.cv = cv; o.ctx = cv.getContext('2d');
    o.base = cv.dataset.state || 'deliver';
    var box = cv.closest('.orb-wrap, .sec-orb');
    o.lbl = box ? box.querySelector('.orb-l') : null;
    o.baseLabel = o.lbl ? o.lbl.textContent : '';
    o.cur = o.base; o.prev = null; o.mix = 1; o.mixAt = 0;
    o.host = cv.closest('[data-orb-host]') || cv.parentNode;
    if (cv.dataset.host === 'section') o.host = cv.closest('section') || o.host;
    o.seeds = []; for (var q = 0; q < N; q++) o.seeds.push([Math.random() * 6.28, .9 + Math.random() * 1.1, Math.random()]);
    o.spin = Math.random() * 6.28; o.spd = SPEED[o.base];
    o.follow = 0; o.followT = 0; o.born = 0; o.stateAt = performance.now();
    o.visible = false; o.running = false; o.t0 = performance.now(); o.timer = 0;
    o.resize();
  };

  Orb.prototype.resize = function () {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.size = this.cv.clientWidth;
    this.cv.width = this.cv.height = Math.round(this.size * this.dpr);
    this.ink = getComputedStyle(this.cv).color;
  };

  Orb.prototype.set = function (state, label) {
    state = state || this.base;
    if (state === this.cur) return;
    this.prev = this.cur; this.cur = state; this.mix = 0; this.mixAt = performance.now(); this.stateAt = this.mixAt;
    var l = this.lbl, txt = label || (state === this.base ? this.baseLabel : state);
    if (l) {
      l.classList.add('is-swap');
      clearTimeout(this.lt);
      this.lt = setTimeout(function () { l.textContent = txt; l.classList.remove('is-swap'); }, reduce ? 0 : 180);
    }
    if (reduce) { this.mix = 1; this.draw(performance.now()); } else this.start();
  };

  /* one pass of the sphere in a given state, at opacity k */
  Orb.prototype.pass = function (st, k, now) {
    var o = this, ctx = o.ctx, size = o.size, c = size / 2, R = size * .38;
    var t = (now - o.t0) / 1000, ts = (now - o.stateAt) / 1000;
    var grow = 1;
    if (st === 'generate' && !reduce) grow = o.born ? Math.min(1, (now - o.born) / 2400) : 0;
    var eg = ease(grow);
    var rot = o.spin + o.follow;
    var trails = st === 'accelerate' && !reduce ? 3 : 1;
    for (var tr = 0; tr < trails; tr++) {
      var rotT = rot - tr * .16, kT = tr ? .28 / tr : 1;
      for (var i = 0; i < LAT; i++) {
        var lat = (-.5 + (i + .5) / LAT) * Math.PI * .92, cl = Math.cos(lat), sl = Math.sin(lat);
        for (var j = 0; j < LON; j++) {
          var idx = i * LON + j, sd = o.seeds[idx];
          var on = (i + j) % 2 === 0;
          if (st === 'shape') on = ((i + j + Math.floor(t * 1.6 + i * .45)) % 2) === 0;
          if (!on) continue;
          var lon = (j / LON) * Math.PI * 2 + rotT, z = cl * Math.cos(lon);
          if (z < .04) continue;
          var r = R, w = 1, hgt = 1;
          if (st === 'explore') r = R * (1 + .2 * Math.sin(t * 1.8 + i * 1.3 + j * 2.1) * (.55 + .45 * Math.sin(t * .7)));
          if (st === 'think') r = R * (1 + .045 * Math.sin(t * 1.3));
          if (st === 'extract') r = R * (1 - .42 * Math.pow(Math.max(0, Math.sin(t * 1.6 - sd[2] * 5)), 4));
          var x = c + r * cl * Math.sin(lon), y = c - r * sl;
          if (st === 'generate' && eg < 1) { var d = (1 - eg) * R * sd[1]; x += Math.cos(sd[0]) * d; y += Math.sin(sd[0]) * d; }
          var s = R * .34 * Math.sqrt(cl) * (.3 + .7 * z);
          var a = .18 + .82 * z;
          if (st === 'search') {
            var sw = Math.cos(Math.atan2(x - c, R) * 2.2 - Math.sin(t * 1.1) * 2.2);
            a *= .22 + .78 * Math.pow(Math.max(0, sw), 3);
          }
          if (st === 'explore') a *= .55 + .45 * Math.sin(t * 2 + i + j * 1.7);
          if (st === 'think') a *= .6 + .4 * (.5 + .5 * Math.sin(t * 1.3 - 1));
          if (st === 'generate') {
            a *= eg * (.5 + .5 * Math.min(1, eg * 1.6 + sd[2] * .3));
            var scan = Math.exp(-Math.pow(((t * .8) % 1.4 - .2 - i / LAT) * 5, 2));
            w = 1 + 1.8 * scan * eg; a = Math.min(1, a * (1 + scan * .6));
          }
          if (st === 'listen') {
            var dd = Math.hypot(x - c, y - c) / R, ring = (t * .55) % 1;
            a *= .45 + .55 * Math.exp(-Math.pow((dd - ring * 1.3) * 3.2, 2));
          }
          if (st === 'decide') {
            var ph = (ts % 3.2) / 3.2, p = Math.max(.04, .55 * (1 - ease(ph * 1.25)));
            var lit = hash(i, j, ph < .8 ? Math.floor(ts * 5) : 99 + Math.floor(ts / 3.2)) < p;
            a *= lit ? 1 : .2;
          }
          if (st === 'extract') { s *= .62 + .38 * (r / R); a *= .6 + 1.4 * (1 - r / R); }
          if (st === 'define') {
            var dp = ease(((ts % 3.6) / 3.6) * 1.6);
            s *= 1 + (1 - dp) * (sd[2] - .5) * 1.5;
            a *= .35 + .65 * (dp + (1 - dp) * sd[1] * .5);
          }
          if (st === 'accelerate') a *= .55 + .45 * z;
          ctx.globalAlpha = Math.max(0, Math.min(1, a * k * kT));
          var sw2 = s * w, sh = s * hgt;
          ctx.fillRect(x - sw2 / 2, y - sh / 2, sw2, sh);
        }
      }
    }
  };

  Orb.prototype.draw = function (now) {
    var o = this, ctx = o.ctx;
    if (o.cur === 'generate' || o.base === 'generate') { if (o.visible && !o.born) o.born = now; }
    if (!reduce) {
      o.spd += ((SPEED[o.cur] || .3) - o.spd) * .05;
      o.spin += o.spd * (1 + scrollBoost) / 60;
      o.mix = Math.min(1, (now - o.mixAt) / 520);
    }
    o.follow += (o.followT - o.follow) * .08;
    ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
    ctx.clearRect(0, 0, o.size, o.size);
    ctx.fillStyle = o.ink;
    var m = ease(o.mix);
    if (o.prev && m < 1) o.pass(o.prev, 1 - m, now);
    o.pass(o.cur, o.prev && m < 1 ? m : 1, now);
    ctx.globalAlpha = 1;
  };

  Orb.prototype.start = function () {
    var o = this;
    if (o.running || reduce || !o.visible) return;
    o.running = true;
    var loop = function (now) {
      if (!o.visible) { o.running = false; return; }
      o.draw(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  var orbs = canv.map(function (cv) { var o = new Orb(cv); cv._orb = o; return o; });
  orbs.forEach(function (o) {
    o.draw(performance.now());
    new IntersectionObserver(function (e) { o.visible = e[0].isIntersecting; if (o.visible) o.start(); }).observe(o.cv);
    if (fine) {
      o.host.addEventListener('pointermove', function (e) {
        var b = o.host.getBoundingClientRect();
        o.followT = ((e.clientX - b.left) / b.width - .5) * 2.4;
        if (reduce) { o.follow = o.followT; o.draw(performance.now()); }
      });
      o.host.addEventListener('pointerleave', function () { o.followT = 0; });
    }
  });
  (function decay() { scrollBoost *= .93; requestAnimationFrame(decay); })();
  window.addEventListener('resize', function () { orbs.forEach(function (o) { o.resize(); o.draw(performance.now()); }); });

  /* cues: data-orb-cue="state:label" */
  document.querySelectorAll('[data-orb-cue]').forEach(function (el) {
    var own = el.querySelector('canvas.orb');
    var sec = el.closest('section');
    var cv = own || (sec && sec.querySelector('canvas.orb[data-host="section"]'));
    if (!cv || !cv._orb) return;
    var o = cv._orb, parts = el.dataset.orbCue.split(':');
    var on = function () { clearTimeout(o.timer); o.set(parts[0], parts[1]); };
    var off = function () { clearTimeout(o.timer); o.timer = setTimeout(function () { o.set(o.base); }, 260); };
    if (fine) { el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off); }
    el.addEventListener('click', function () { on(); if (!fine) { o.timer = setTimeout(function () { o.set(o.base); }, 1800); } });
    el.addEventListener('focusin', on); el.addEventListener('focusout', off);
  });
})();
