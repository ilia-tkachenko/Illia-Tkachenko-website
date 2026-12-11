/* Micro moments with the small reference orbs (orb-ref.js).
   - "Get in touch": the orb wakes up while the pointer is on the button.
   - Selected work: the "case coming soon" pill searches while a card is hovered.
   No dependencies. */
(function () {
  var set = function (cv, s) { if (cv && cv._ref) cv._ref.set(s); };
  var btn = document.getElementById('sendb');
  if (btn) {
    var cv = btn.querySelector('canvas.orb-ref');
    var on = function () { set(cv, 'generate'); };
    var off = function () { set(cv, 'think'); };
    btn.addEventListener('pointerenter', on); btn.addEventListener('pointerleave', off);
    btn.addEventListener('focus', on); btn.addEventListener('blur', off);
  }
  document.querySelectorAll('.sw-card').forEach(function (card) {
    var c = card.querySelector('.sw-load canvas.orb-ref');
    card.addEventListener('pointerenter', function () { set(c, 'search'); });
    card.addEventListener('pointerleave', function () { set(c, 'idle'); });
    if (!window.matchMedia('(hover: hover)').matches) return;
    set(c, 'idle');
  });
})();

/* The path so far: each row opens for a little more, one at a time. */
(function () {
  var rows = Array.prototype.slice.call(document.querySelectorAll('.path-row'));
  rows.forEach(function (row) {
    var btn = row.querySelector('.path-top');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var open = !row.classList.contains('is-open');
      rows.forEach(function (r) { r.classList.remove('is-open'); var b = r.querySelector('.path-top'); if (b) b.setAttribute('aria-expanded', 'false'); });
      if (open) { row.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
})();

/* Breadcrumb extensions turn over quietly, like a counter (exe -> bio -> id ...).
   Staggered, slow, paused when the tab is hidden; off under reduced motion. */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = Array.prototype.slice.call(document.querySelectorAll('.cr-ext[data-ext]'));
  els.forEach(function (el, n) {
    var list = el.dataset.ext.split(','), i = 0;
    el.textContent = '';
    var roll = document.createElement('span'); roll.className = 'cr-roll';
    var a = document.createElement('span'); a.textContent = '.' + list[0];
    roll.appendChild(a); el.appendChild(roll);
    el.style.width = a.offsetWidth + 'px';
    var turn = function () {
      if (document.hidden) return;
      i = (i + 1) % list.length;
      var b = document.createElement('span'); b.textContent = '.' + list[i];
      roll.appendChild(b);
      el.style.width = b.offsetWidth + 'px';
      requestAnimationFrame(function () { roll.classList.add('go'); });
      setTimeout(function () { roll.classList.remove('go'); roll.removeChild(roll.firstChild); }, 900);
    };
    setTimeout(function () { turn(); setInterval(turn, 4200); }, 1800 + n * 700);
  });
})();

/* Human: segmented switch About / Experience / Skills, sliding pill, arrow keys. */
(function () {
  var seg = document.querySelector('.seg');
  if (!seg) return;
  var pill = seg.querySelector('.seg-pill');
  var tabs = Array.prototype.slice.call(seg.querySelectorAll('[role="tab"]'));
  var place = function (t) { pill.style.width = t.offsetWidth + 'px'; pill.style.transform = 'translateX(' + t.offsetLeft + 'px)'; };
  var panelsWrap = seg.parentElement.querySelector('.seg-panels');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var swapping = false;
  var pick = function (t, focus) {
    if (t.getAttribute('aria-selected') === 'true' || swapping) { if (focus) t.focus(); return; }
    var oldPanel = tabs.map(function (o) { return document.getElementById(o.getAttribute('aria-controls')); }).filter(function (p) { return p && !p.hidden; })[0];
    var newPanel = document.getElementById(t.getAttribute('aria-controls'));
    tabs.forEach(function (o) { var on = o === t; o.setAttribute('aria-selected', on); o.tabIndex = on ? 0 : -1; });
    place(t); if (focus) t.focus();
    var t0 = performance.now(); (function follow(now) { place(t); if (now - t0 < 340) requestAnimationFrame(follow); })(t0);
    if (reduce || !panelsWrap || !oldPanel || oldPanel === newPanel) {
      if (oldPanel) oldPanel.hidden = true; if (newPanel) newPanel.hidden = false; return;
    }
    swapping = true;
    var fromH = panelsWrap.getBoundingClientRect().height;
    panelsWrap.style.height = fromH + 'px'; panelsWrap.classList.add('fmt-locked');
    oldPanel.classList.add('fmt-leaving');
    setTimeout(function () {
      oldPanel.classList.remove('fmt-leaving'); oldPanel.hidden = true;
      newPanel.hidden = false;
      var toH = panelsWrap.scrollHeight;
      panelsWrap.style.height = toH + 'px';
      setTimeout(function () { panelsWrap.classList.remove('fmt-locked'); panelsWrap.style.height = ''; swapping = false; }, 420);
    }, 200);
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); pick(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  var sel = function () { return tabs.filter(function (t) { return t.getAttribute('aria-selected') === 'true'; })[0] || tabs[0]; };
  var first = function () { pill.style.transition = 'none'; place(sel()); pill.offsetWidth; pill.style.transition = ''; };
  first(); window.addEventListener('resize', first);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(first);
})();

/* Selected work: one project per view on native scroll-snap. Buttons, counter, current card. */
(function () {
  var wk = document.querySelector('.wk');
  if (!wk) return;
  var track = wk.querySelector('.wk-track');
  var cards = Array.prototype.slice.call(track.querySelectorAll('.wk-card'));
  var btns = wk.querySelectorAll('.wk-btn');
  var count = wk.querySelector('.wk-count b');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = function () {
    var x = track.scrollLeft, best = 0, d = 1e9;
    cards.forEach(function (c, i) { var k = Math.abs(c.offsetLeft - x); if (k < d) { d = k; best = i; } });
    return best;
  };
  var sync = function () {
    var i = cur(), max = track.scrollWidth - track.clientWidth - 2;
    cards.forEach(function (c, n) { c.classList.toggle('is-cur', n === i); });
    if (track.scrollLeft >= max) cards.forEach(function (c, n) { c.classList.toggle('is-cur', n === cards.length - 1); }), i = cards.length - 1;
    if (count) count.textContent = i + 1;
    btns.forEach(function (b) { b.disabled = +b.dataset.dir < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max; });
  };
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var i = Math.max(0, Math.min(cards.length - 1, cur() + +b.dataset.dir));
      track.scrollTo({ left: cards[i].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); btns[e.key === 'ArrowRight' ? 1 : 0].click(); }
  });
  var raf = 0;
  track.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
  window.addEventListener('resize', sync); sync();
})();

/* Output cases: one per view, per format tab. Arrows, dots, swipe. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.cs-car').forEach(function (car) {
    var track = car.querySelector('.cs-track');
    var slides = Array.prototype.slice.call(track.children);
    var dots = car.querySelector('.cs-dots');
    var go = function (i) { i = Math.max(0, Math.min(slides.length - 1, i)); glide(slides[i].offsetLeft); };
    slides.forEach(function (sl, n) {
      var d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', 'Case ' + (n + 1) + ' of ' + slides.length);
      d.addEventListener('click', function () { go(n); }); dots.appendChild(d);
    });
    var cur = function () { return track.clientWidth ? Math.round(track.scrollLeft / track.clientWidth) : 0; };
    var sync = function () {
      var i = cur();
      Array.prototype.forEach.call(dots.children, function (d, n) { d.classList.toggle('on', n === i); d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
    };
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(cur() + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    /* arrows: a soft eased glide instead of the browser's quick smooth scroll */
    var gl = 0;
    function glide(to) {
      if (reduce) { track.scrollLeft = to; return; }
      cancelAnimationFrame(gl);
      var from = track.scrollLeft, d = to - from, t0 = performance.now(), dur = 620;
      track.style.scrollSnapType = 'none';
      (function step(now) {
        var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        track.scrollLeft = from + d * e;
        if (k < 1) gl = requestAnimationFrame(step); else track.style.scrollSnapType = '';
      })(t0);
    }
    /* slides ease in and out of focus as they move: the leaving one fades and settles back */
    function depth() {
      var w = track.clientWidth || 1;
      slides.forEach(function (sl) {
        var o = Math.min(1, Math.abs(sl.offsetLeft - track.scrollLeft) / w);
        sl.style.opacity = (1 - o * 0.65).toFixed(3);
        /* only the image zooms a touch; the text stays crisp and never scales */
        var media = sl.querySelector('.sw-media');
        if (media) media.style.transform = 'scale(' + (1 - o * 0.08).toFixed(4) + ')';
      });
    }
    var raf = 0;
    track.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { sync(); depth(); }); }, { passive: true });
    window.addEventListener('resize', sync);
    new MutationObserver(sync).observe(car.closest('.seg-panel'), { attributes: true, attributeFilter: ['hidden'] });
    sync();
  });
})();

/* Hero side note: Illia's local time in Da Nang, updated each minute. */
(function () {
  var el = document.getElementById('localtime');
  if (!el) return;
  var f;
  try { f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }); } catch (e) { return; }
  var tick = function () { el.textContent = f.format(new Date()); };
  tick(); setInterval(tick, 30000);
})();

/* Case viewer: click or Enter on a case opens it large in a <dialog>.
   A card with data-video="file.mp4" plays that video instead of the still. */
(function () {
  var dlg = document.getElementById('cs-view');
  if (!dlg || !dlg.showModal) return;
  var media = dlg.querySelector('.cs-view-media'), meta = dlg.querySelector('.cs-view-meta');
  var last = null;
  var open = function (card) {
    last = card; media.innerHTML = ''; meta.innerHTML = '';
    var img = card.querySelector('.sw-media img');
    if (card.dataset.video) {
      var v = document.createElement('video'); v.src = card.dataset.video; v.muted = true; v.loop = true; v.autoplay = true; v.playsInline = true; v.controls = true; media.appendChild(v);
    } else if (img) { var i = img.cloneNode(); i.removeAttribute('loading'); media.appendChild(i); }
    var m = card.querySelector('.cs-meta');
    if (m) {
      var tags = m.querySelector('.cs-tags'), h = m.querySelector('h4'), lines = document.createElement('div');
      lines.className = 'cs-lines';
      m.querySelectorAll('.cs-line').forEach(function (l) { lines.appendChild(l.cloneNode(true)); });
      if (tags) meta.appendChild(tags.cloneNode(true)); if (h) meta.appendChild(h.cloneNode(true)); meta.appendChild(lines);
    }
    dlg.showModal(); requestAnimationFrame(function () { dlg.classList.add('is-in'); });
  };
  var close = function () {
    dlg.classList.remove('is-in');
    setTimeout(function () { dlg.close(); media.innerHTML = ''; if (last) last.focus(); }, 220);
  };
  document.querySelectorAll('.cs-slide').forEach(function (c) {
    c.addEventListener('click', function () { open(c); });
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(c); } });
  });
  dlg.querySelector('.cs-x').addEventListener('click', close);
  dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
  dlg.addEventListener('cancel', function (e) { e.preventDefault(); close(); });
})();

/* Marquee bands: draggable. Pointer-drag stops the drift and scrubs it by hand; on release it glides back up to cruising speed. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  document.querySelectorAll('.marq-track').forEach(function (track) {
    var wrap = track.closest('.marq');
    var over = false;
    var setBusy = function () { window.__bandBusy = over || dragging; };
    if (wrap) {
      wrap.addEventListener('pointerenter', function () { over = true; setBusy(); });
      wrap.addEventListener('pointerleave', function () { over = false; setBusy(); });
    }
    var setEl = track.children[0];
    if (!setEl) return;
    var dur = parseFloat(getComputedStyle(track).animationDuration) || 60;
    var setW = 0, speed = 0, pos = 0, vel = 0, dragging = false, startX = 0, startPos = 0, last = { t: 0, x: 0 }, raf = 0;
    var measure = function () {
      setW = setEl.getBoundingClientRect().width;
      speed = setW / (dur * 1000);
      if (!dragging) pos = ((pos % setW) + setW) % setW * -1;
    };
    measure();
    track.style.animation = 'none';
    track.style.willChange = 'transform';
    track.style.touchAction = 'pan-y';
    track.style.cursor = 'grab';
    var apply = function () { track.style.transform = 'translate3d(' + pos.toFixed(2) + 'px,0,0)'; };
    var norm = function () { while (pos > 0) pos -= setW; while (pos <= -setW) pos += setW; };
    vel = -speed;
    var tick = function (now) {
      var dt = last.rt ? Math.min(40, now - last.rt) : 16; last.rt = now;
      if (!dragging) {
        vel += (-speed - vel) * 0.04;
        pos += vel * dt; norm(); apply();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    /* No setPointerCapture here on purpose: the hero's head-turn listens for
       pointermove/touchmove on window too, and capturing the pointer on this
       track can stop those events from ever reaching it on iOS Safari. Plain
       document-level listeners, added only while dragging, avoid that. */
    var pts = [], activeId = null;
    var onMove = function (e) {
      if (!dragging || (activeId !== null && e.pointerId !== activeId)) return;
      pos = startPos + (e.clientX - startX); norm(); apply();
      pts.push({ t: performance.now(), x: e.clientX }); if (pts.length > 6) pts.shift();
    };
    var onUp = function (e) {
      if (!dragging) return;
      dragging = false; track.style.cursor = 'grab'; activeId = null; setBusy();
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
      if (pts.length > 1) {
        var a = pts[0], b = pts[pts.length - 1], dt = b.t - a.t;
        vel = dt > 0 ? (b.x - a.x) / dt : -speed;
      } else vel = -speed;
      vel = Math.max(-speed * 6, Math.min(speed * 6, vel));
    };
    track.addEventListener('pointerdown', function (e) {
      dragging = true; activeId = e.pointerId; startX = e.clientX; startPos = pos; pts = [{ t: performance.now(), x: e.clientX }];
      track.style.cursor = 'grabbing'; setBusy();
      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerup', onUp);
      document.addEventListener('pointercancel', onUp);
    });
    window.addEventListener('resize', measure);
  });
})();
