/* Historical Timeline – line drawing + era filter */
(function () {
  'use strict';

  const timeline = document.getElementById('timeline');
  if (!timeline) return;

  // Draw line when scrolled into view
  const lineObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        timeline.classList.add('line-drawn');
        lineObserver.disconnect();
      }
    });
  }, { threshold: 0.05 });
  lineObserver.observe(timeline);

  // Era filter
  const nav = document.getElementById('eraNav');
  const entries = timeline.querySelectorAll('.tl-entry');

  nav.addEventListener('click', function (e) {
    const btn = e.target.closest('.era-btn');
    if (!btn) return;
    const era = btn.dataset.era;
    const isActive = btn.classList.contains('active');
    nav.querySelectorAll('.era-btn').forEach(function (b) { b.classList.remove('active'); });

    if (isActive) { // toggle off = show all
      entries.forEach(function (en) { en.classList.remove('hidden-by-filter'); });
      return;
    }

    btn.classList.add('active');
    entries.forEach(function (en) {
      en.classList.toggle('hidden-by-filter', en.dataset.era !== era);
    });
  });
})();
