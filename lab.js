/* Pixel effects library (lab.html only). Cubes, a cube timeline, a pixel
   progress line for the menu, words that resolve from pixels, an ordered
   dither switch, listening bars and a pixel field. One shared animation loop
   that draws only what is on screen. Still frames under reduced motion. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var items = [];
  var DPR = Math.min(2, window.devicePixelRatio || 1);
  var fit = function (cv) {
    var w = cv.clientWidth, h = cv.clientHeight;
    cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
    var ctx = cv.getContext('2d'); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    return { ctx: ctx, w: w, h: h };
  };
  var add = function (cv, draw) {
    var it = { cv: cv, draw: draw, vis: false, g: fit(cv) };
    items.push(it);
    new IntersectionObserver(function (e) { it.vis = e[0].isIntersecting; }).observe(cv);
    it.g.ctx.fillStyle = getComputedStyle(cv).color;
    draw(it.g, performance.now());
    return it;
  };
  var loop = function (now) {
    items.forEach(function (it) { if (it.vis) { it.g.ctx.fillStyle = getComputedStyle(it.cv).color; it.draw(it.g, now); } });
    requestAnimationFrame(loop);
  };
  if (!reduce) requestAnimationFrame(loop);
  window.addEventListener('resize', function () { items.forEach(function (it) { it.g = fit(it.cv); it.draw(it.g, performance.now()); }); });
  var ease = function (x) { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };
  var hash = function (a, b) { var h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return h - Math.floor(h); };

  /* ---------- pixel cube ---------- */
  var N = 4;
  var FACES = [ // normal, u axis, v axis
    [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]],
    [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]
  ];
  var makeCube = function (cv) {
    var pts = [];
    FACES.forEach(function (f, fi) {
      for (var u = 0; u < N; u++) for (var v = 0; v < N; v++) {
        var a = (u + .5) / N * 2 - 1, b = (v + .5) / N * 2 - 1;
        pts.push({ p: [f[0][0] + f[1][0] * a + f[2][0] * b, f[0][1] + f[1][1] * a + f[2][1] * b, f[0][2] + f[1][2] * a + f[2][2] * b],
          n: f[0], fi: fi, on: (u + v + fi) % 2 === 0, r: [Math.random() - .5, Math.random() - .5, Math.random() - .5], d: Math.random() });
      }
    });
    var st = { mode: cv.dataset.mode || 'idle', ax: .5, ay: .6, spd: .3, loose: 0, fill: 0, t0: performance.now() };
    var target = function () {
      var m = st.mode;
      return { spd: m === 'fast' ? 2.2 : m === 'done' ? 0 : m === 'wait' ? .12 : .35, loose: m === 'wait' ? 1 : 0, fill: m === 'done' ? 1 : 0 };
    };
    cv._cube = { set: function (m) { if (m !== st.mode) { st.mode = m; st.t0 = performance.now(); } } };
    add(cv, function (g, now) {
      var ctx = g.ctx, w = g.w, h = g.h, c = w / 2, R = w * .27, t = (now - st.t0) / 1000;
      var tg = target();
      st.spd += (tg.spd - st.spd) * .05; st.loose += (tg.loose - st.loose) * .05; st.fill += (tg.fill - st.fill) * .05;
      if (!reduce) st.ay += st.spd / 60;
      if (st.mode === 'done') { st.ay += ((Math.round(st.ay / (Math.PI / 2)) * Math.PI / 2 + Math.PI / 4) - st.ay) * .06; }
      var asm = 1;
      if (st.mode === 'assemble' && !reduce) { var ph = t % 4.2; asm = ph < 2 ? ease(ph / 2) : ph < 3.4 ? 1 : 1 - ease((ph - 3.4) / .8); }
      var ca = Math.cos(st.ax), sa = Math.sin(st.ax), cb = Math.cos(st.ay), sb = Math.sin(st.ay);
      var rot = function (p) {
        var x = p[0] * cb + p[2] * sb, z = -p[0] * sb + p[2] * cb, y = p[1];
        return [x, y * ca - z * sa, y * sa + z * ca];
      };
      ctx.clearRect(0, 0, w, h);
      var list = [];
      pts.forEach(function (q) {
        var nz = rot(q.n)[2];
        if (nz < .02) return;
        var vis = q.on ? 1 : .16 + .84 * st.fill;
        var lo = Math.max(st.loose, 1 - asm);
        var off = [q.r[0] * 2.4 * lo, q.r[1] * 2.4 * lo, q.r[2] * 2.4 * lo];
        if (st.mode === 'wait' && !reduce) off[1] += Math.sin(now / 900 + q.d * 6) * .08;
        var f = FACES[q.fi], hs = (1 / N) * .8, corners = [], zc = 0;
        [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (k) {
          var pp = [0, 1, 2].map(function (ax) { return q.p[ax] + off[ax] + (f[1][ax] * k[0] + f[2][ax] * k[1]) * hs; });
          var r = rot(pp), persp = 1 / (1 - r[2] * .12); zc += r[2];
          corners.push([c + r[0] * R * persp, c - r[1] * R * persp]);
        });
        list.push([zc / 4, corners, (.3 + .7 * nz) * vis * (1 - .5 * lo)]);
      });
      list.sort(function (a, b) { return a[0] - b[0]; });
      list.forEach(function (s) {
        ctx.globalAlpha = s[2]; ctx.beginPath(); ctx.moveTo(s[1][0][0], s[1][0][1]);
        for (var k = 1; k < 4; k++) ctx.lineTo(s[1][k][0], s[1][k][1]);
        ctx.closePath(); ctx.fill();
      });
      ctx.globalAlpha = 1;
    });
  };
  document.querySelectorAll('canvas.cube').forEach(makeCube);

  /* ---------- cube timeline ---------- */
  var tl = document.getElementById('tl');
  if (tl) {
    var steps = Array.prototype.slice.call(tl.querySelectorAll('.tl-step')), fill = tl.querySelector('.tl-fill');
    var cur = 1, auto = true;
    var show = function (k) {
      cur = k;
      steps.forEach(function (s, i) { s.querySelector('canvas')._cube.set(i < k ? 'done' : i === k ? 'fast' : 'wait'); });
      var a = steps[0].getBoundingClientRect(), b = steps[k].getBoundingClientRect();
      fill.style.width = (b.left - a.left) + 'px';
    };
    steps.forEach(function (s, i) {
      if (fine) s.addEventListener('pointerenter', function () { auto = false; show(i); });
      s.addEventListener('click', function () { auto = false; show(i); });
    });
    tl.addEventListener('pointerleave', function () { auto = true; });
    show(1);
    if (!reduce) setInterval(function () { if (auto) show((cur + 1) % steps.length); }, 2400);
    window.addEventListener('resize', function () { show(cur); });
  }

  /* ---------- menu: pixel progress + section orb ---------- */
  var sc = document.getElementById('nd-scroll'), bar = document.getElementById('nd-bar');
  if (sc && bar) {
    var prog = 0, shown = 0;
    var ndOrb = document.getElementById('nd-orb');
    var blocks = Array.prototype.slice.call(sc.querySelectorAll('.fake div'));
    sc.addEventListener('scroll', function () {
      prog = sc.scrollTop / Math.max(1, sc.scrollHeight - sc.clientHeight);
      var mid = sc.getBoundingClientRect().top + sc.clientHeight * .5, st = 'think';
      blocks.forEach(function (b) { if (b.getBoundingClientRect().top < mid) st = b.dataset.st; });
      if (ndOrb._orb) ndOrb._orb.set(st);
    }, { passive: true });
    add(bar, function (g, now) {
      var ctx = g.ctx, step = 6, n = Math.floor(g.w / step), sz = 3;
      shown += (prog - shown) * .12;
      var f = shown * n;
      ctx.clearRect(0, 0, g.w, g.h);
      for (var i = 0; i < n; i++) {
        var a = i < f - 3 ? .85 : i < f ? .25 + .6 * hash(i, Math.floor(now / 90)) : .08;
        ctx.globalAlpha = a; ctx.fillRect(i * step, (g.h - sz) / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
    });
  }

  /* ---------- words that resolve from pixels ---------- */
  document.querySelectorAll('[data-decode]').forEach(function (el) {
    var txt = el.querySelector('.txt'), cv = document.createElement('canvas'); el.appendChild(cv);
    var cells = [], start = 0, STEP = 6;
    var build = function () {
      var w = el.offsetWidth, h = el.offsetHeight, cs = getComputedStyle(txt);
      var off = document.createElement('canvas'); off.width = w; off.height = h;
      var o = off.getContext('2d');
      o.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily; o.textBaseline = 'alphabetic';
      if (o.letterSpacing !== undefined) o.letterSpacing = cs.letterSpacing;
      var m = o.measureText(txt.textContent);
      o.fillText(txt.textContent, 0, (h + m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
      var d = o.getImageData(0, 0, w, h).data; cells = [];
      for (var y = 0; y < h; y += STEP) for (var x = 0; x < w; x += STEP) {
        if (d[((y + STEP / 2 | 0) * w + (x + STEP / 2 | 0)) * 4 + 3] > 90) cells.push([x, y, Math.random(), (Math.random() - .5) * 60, (Math.random() - .5) * 30]);
      }
    };
    var it;
    var play = function () { build(); start = performance.now(); txt.style.opacity = 0; };
    document.fonts.ready.then(function () {
      build();
      it = add(cv, function (g, now) {
        var ctx = g.ctx; ctx.clearRect(0, 0, g.w, g.h);
        if (!start) return;
        var t = (now - start) / 1600;
        if (t > 1.15) { txt.style.opacity = 1; return; }
        if (t > .78) txt.style.opacity = 1;
        cells.forEach(function (c) {
          var p = ease((t - c[2] * .45) / .45); if (p <= 0) return;
          var s = (STEP - 1) * (t > .78 ? Math.max(0, 1 - (t - .78) / .3) : 1);
          ctx.globalAlpha = p * (t > .78 ? Math.max(0, 1 - (t - .78) / .3) : 1);
          ctx.fillRect(c[0] + c[3] * (1 - p), c[1] + c[4] * (1 - p), s, s);
        });
        ctx.globalAlpha = 1;
      });
      if (!reduce) {
        var once = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { play(); once.disconnect(); } }, { threshold: .6 });
        once.observe(el);
        el.addEventListener('click', play);
      }
    });
  });

  /* ---------- ordered dither, idea to result ---------- */
  var BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  var srcs = [['cards/feel.jpg', 'cards/play.jpg'], ['cards/hear.jpg', 'cards/feel.jpg']];
  document.querySelectorAll('.dcard').forEach(function (card, ci) {
    var cv = card.querySelector('canvas'), mode = card.dataset.mode;
    var imgs = srcs[ci].map(function (s) { var i = new Image(); i.src = s; return i; });
    var layers = [null, null], from = 0, to = 0, t0 = 0, CELL = 10;
    var paint = function (img, w, h, sketch) {
      var c = document.createElement('canvas'); c.width = w * DPR; c.height = h * DPR;
      var x = c.getContext('2d'), r = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      if (sketch && 'filter' in x) x.filter = 'grayscale(1) contrast(1.35) brightness(1.08)';
      var iw = img.naturalWidth * r, ih = img.naturalHeight * r;
      x.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, ((w - iw) / 2) * DPR, ((h - ih) / 2) * DPR, iw * DPR, ih * DPR);
      return c;
    };
    var ready = function () { return imgs[0].complete && imgs[1].complete && imgs[0].naturalWidth && imgs[1].naturalWidth; };
    var it = add(cv, function (g, now) {
      if (!ready()) return;
      if (!layers[0] || layers[0].w !== g.w) { layers = [paint(imgs[0], g.w, g.h, true), paint(imgs[1], g.w, g.h, false)]; layers[0].w = g.w; }
      var ctx = g.ctx, p = reduce ? 1 : ease((now - t0) / 1100);
      ctx.globalAlpha = 1;
      ctx.drawImage(layers[to], 0, 0, g.w, g.h);
      if (p >= 1 || from === to) return;
      var cols = Math.ceil(g.w / CELL), rows = Math.ceil(g.h / CELL);
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var th = BAYER[(y % 8) * 8 + (x % 8)] / 64;
        if (mode === 'radial') { var dx = x / cols - .5, dy = (y / rows - .5) * .75; th = Math.min(1, Math.hypot(dx, dy) * 1.5 * .8 + th * .2); }
        if (th >= p) ctx.drawImage(layers[from], x * CELL * DPR, y * CELL * DPR, CELL * DPR, CELL * DPR, x * CELL, y * CELL, CELL, CELL);
      }
    });
    imgs.forEach(function (i) { i.onload = function () { it.draw(it.g, performance.now()); }; });
    card.querySelectorAll('.tg button').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = +b.dataset.v; if (v === to) return;
        from = to; to = v; t0 = performance.now();
        card.querySelectorAll('.tg button').forEach(function (o) { o.classList.toggle('on', o === b); });
        if (reduce) it.draw(it.g, performance.now());
      });
    });
  });

  /* ---------- listening bars ---------- */
  var eq = document.querySelector('canvas.eq'), eqTile = document.getElementById('eq-tile'), lift = 0, liftT = 0;
  if (eq) {
    if (fine) { eqTile.addEventListener('pointerenter', function () { liftT = 1; }); eqTile.addEventListener('pointerleave', function () { liftT = 0; }); }
    add(eq, function (g, now) {
      var ctx = g.ctx, step = 7, sz = 4, cols = Math.floor(g.w / step), rows = Math.floor(g.h / step), t = now / 1000;
      lift += (liftT - lift) * .06;
      ctx.clearRect(0, 0, g.w, g.h);
      for (var x = 0; x < cols; x++) {
        var env = Math.sin(Math.PI * x / cols);
        var v = .5 + .25 * Math.sin(t * 2.1 + x * .45) + .25 * Math.sin(t * 3.3 - x * .8);
        var hgt = Math.max(1, Math.round(rows * env * v * (.45 + .55 * lift)));
        for (var y = 0; y < hgt; y++) { ctx.globalAlpha = .9 - y / rows * .6; ctx.fillRect(x * step, g.h - (y + 1) * step, sz, sz); }
      }
      ctx.globalAlpha = 1;
    });
  }

  /* ---------- pixel field ---------- */
  var pf = document.querySelector('canvas.pfield');
  if (pf) {
    var mx = -999, my = -999, near = 0;
    if (fine) {
      pf.parentNode.addEventListener('pointermove', function (e) { var r = pf.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
      pf.parentNode.addEventListener('pointerleave', function () { mx = my = -999; });
    }
    add(pf, function (g, now) {
      var ctx = g.ctx, step = 14, t = now / 1000;
      ctx.clearRect(0, 0, g.w, g.h);
      for (var y = step / 2; y < g.h; y += step) for (var x = step / 2; x < g.w; x += step) {
        var d = Math.hypot(x - mx, y - my), k = Math.max(0, 1 - d / 90);
        var wave = .5 + .5 * Math.sin(t * 1.2 + x * .03 + y * .05);
        var s = 2.5 + 6 * k * k, a = .12 + .18 * wave + .7 * k;
        ctx.save(); ctx.translate(x, y); ctx.rotate(k * Math.PI / 4); ctx.globalAlpha = a;
        ctx.fillRect(-s / 2, -s / 2, s, s); ctx.restore();
      }
    });
  }

  /* ---------- single orb sequence ---------- */
  var so = document.getElementById('seq-orb'), sl = document.getElementById('seq-l'), chips = document.getElementById('seq-chips');
  var S = window.LAB_STATES || [];
  if (so && so._ref && S.length) {
    var si = 0, manual = 0;
    var go = function (i) {
      si = i; so.style.opacity = 0; setTimeout(function () { so._ref.set(S[i][0]); so.style.opacity = 1; }, 200);
      sl.classList.add('is-swap');
      setTimeout(function () { sl.textContent = S[i][1] + '…'; sl.classList.remove('is-swap'); }, 180);
      chips.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('on', +c.dataset.i === i); });
    };
    chips.addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (b) { manual = performance.now(); go(+b.dataset.i); } });
    if (!reduce) setInterval(function () { if (performance.now() - manual > 6000) go((si + 1) % 8); }, 2600);
  }
})();
