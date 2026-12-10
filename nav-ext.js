/* Menu file extensions, on the same line as the word: hidden by default.
   On hover a small grey extension fades in beside the word (Process.doc) and
   rolls like a soft drum (the dot stays, the letters turn) through the other formats (.doc -> .txt -> .md -> .doc),
   then rests on the first while the cursor stays. Mouse screens only. */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var START = 600, HOLD = 1150; // first roll after the fade-in, then one roll per HOLD ms
  document.querySelectorAll('.nav-in a').forEach(function (a) {
    var el = a.querySelector('.ext');
    if (!el) return;
    var list = el.dataset.ext.split(',');
    var seq = list.concat(list[0]); // last cell repeats the first, so the drum ends where it began
    el.textContent = '';
    var dot = document.createElement('span'); // the dot stays put, joined to the word; only the letters roll
    dot.className = 'ext-dot'; dot.textContent = '.';
    var win = document.createElement('span'); win.className = 'ext-win';
    var roll = document.createElement('span');
    roll.className = 'ext-roll';
    seq.forEach(function (x) { var c = document.createElement('span'); c.textContent = x; roll.appendChild(c); });
    win.appendChild(roll); el.appendChild(dot); el.appendChild(win);
    var timers = [];
    var go = function (i, animate) {
      roll.style.transition = animate ? '' : 'none';
      roll.style.transform = 'translateY(' + (-i * 100 / seq.length) + '%)';
    };
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    var place = function () { // pin the extension right after the word, so it never slides over it
      var r = document.createRange(); r.selectNodeContents(a.firstChild);
      el.style.left = (r.getBoundingClientRect().right - a.getBoundingClientRect().left) + 'px';
    };
    a.addEventListener('mouseenter', function () {
      clear(); go(0, false); place();
      el.classList.add('is-on');
      if (reduce) return;
      for (var i = 1; i < seq.length; i++) {
        (function (k) { timers.push(setTimeout(function () { go(k, true); }, START + (k - 1) * HOLD)); })(i);
      }
      // back to cell 0 without motion (it shows the same text)
      timers.push(setTimeout(function () { go(0, false); }, START + (seq.length - 1) * HOLD + 1000));
    });
    a.addEventListener('mouseleave', function () { clear(); el.classList.remove('is-on'); });
  });
})();
