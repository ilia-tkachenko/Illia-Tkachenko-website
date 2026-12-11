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
    var off = function () { set(cv, 'idle'); };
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
