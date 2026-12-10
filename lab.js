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

  /* ---------- menu: pixel progress + section orb ---------- */
  var sc = document.getElementById('nd-scroll'), bar = document.getElementById('nd-bar');
  if (sc && bar) {
    var prog = 0, shown = 0, pill = document.getElementById('mpill');
    var ndOrb = document.getElementById('nd-orb');
    var secs = Array.prototype.slice.call(sc.querySelectorAll('.msec'));
    var links = Array.prototype.slice.call(pill.querySelectorAll('a'));
    var onScroll = function () {
      prog = sc.scrollTop / Math.max(1, sc.scrollHeight - sc.clientHeight);
      var top = sc.getBoundingClientRect().top, cur = null;
      secs.forEach(function (x) { if (x.getBoundingClientRect().top - top < sc.clientHeight * .45) cur = x; });
      var pr = pill.getBoundingClientRect(), dark = false;
      secs.forEach(function (x) { var r = x.getBoundingClientRect(); if (x.classList.contains('dk') && r.top < pr.bottom - 10 && r.bottom > pr.top + 10) dark = true; });
      pill.classList.toggle('dark', dark);
      links.forEach(function (l) { l.classList.toggle('on', !!cur && l.dataset.sec === cur.dataset.sec); });
      if (ndOrb._ref) ndOrb._ref.set(cur ? cur.dataset.st : 'idle');
    };
    sc.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    add(bar, function (g, now) {
      var ctx = g.ctx, step = 5, n = Math.floor(g.w / step), sz = 2;
      shown += (prog - shown) * .12;
      var f = shown * n;
      ctx.clearRect(0, 0, g.w, g.h);
      for (var i = 0; i < n; i++) {
        var a = i < f - 3 ? .85 : i < f ? .25 + .6 * hash(i, Math.floor(now / 110)) : .1;
        ctx.globalAlpha = a; ctx.fillRect(i * step, (g.h - sz) / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
    });
  }

  /* ---------- process timeline on orbs ---------- */
  var otl = document.getElementById('otl');
  if (otl) {
    var steps = Array.prototype.slice.call(otl.querySelectorAll('.otl-step')), ofill = otl.querySelector('.otl-fill');
    var cur = 0, auto = true;
    var show = function (k) {
      cur = k;
      steps.forEach(function (st, i) {
        var cv = st.querySelector('canvas');
        st.classList.toggle('now', i === k); st.classList.toggle('wait', i > k);
        if (cv._ref) cv._ref.set(i === k ? st.dataset.st : 'idle');
        st.querySelector('.otl-s').textContent = i < k ? 'done' : i === k ? st.dataset.l + '\u2026' : 'next';
      });
      var a = steps[0].getBoundingClientRect(), b = steps[k].getBoundingClientRect();
      ofill.style.width = (b.left - a.left) + 'px';
    };
    steps.forEach(function (st, i) {
      if (fine) st.addEventListener('pointerenter', function () { auto = false; show(i); });
      st.addEventListener('click', function () { auto = false; show(i); });
    });
    otl.addEventListener('pointerleave', function () { auto = true; });
    setTimeout(function () { show(0); }, 0);
    if (!reduce) setInterval(function () { if (auto) show((cur + 1) % steps.length); }, 2600);
    window.addEventListener('resize', function () { show(cur); });
  }

  /* ---------- micro: send button ---------- */
  var sb = document.getElementById('sendb');
  if (sb) sb.addEventListener('click', function () {
    var cv = sb.querySelector('canvas'), tx = sb.querySelector('span');
    if (sb.dataset.busy) return; sb.dataset.busy = 1;
    cv._ref.set('generate'); tx.textContent = 'Sending\u2026';
    setTimeout(function () { cv._ref.set('idle'); tx.textContent = 'Sent. Talk soon'; }, 2200);
    setTimeout(function () { tx.textContent = 'Start a conversation'; delete sb.dataset.busy; }, 4600);
  });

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
