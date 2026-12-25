/* Dynasty Explorer – circular 2.5D selection logic */
(function () {
  'use strict';

  const dynasties = [
    { key: 'chera', href: 'chera.html', periodKey: 'dynasty_period_chera',
      img: '../images/pexels-9411139-800.jpeg',
      bg: '../images/pexels-9411139-1920.jpeg' },
    { key: 'chola', href: 'chola.html', periodKey: 'dynasty_period_chola',
      img: '../images/pexels-37809041-800.jpeg',
      bg: '../images/pexels-37809041-1920.jpeg' },
    { key: 'pandya', href: 'pandya.html', periodKey: 'dynasty_period_pandya',
      img: '../images/pexels-23914402-800.jpeg',
      bg: '../images/pexels-23914402-1920.jpeg' },
    { key: 'pallava', href: 'pallava.html', periodKey: 'dynasty_period_pallava',
      img: '../images/pexels-37271214-800.jpeg',
      bg: '../images/pexels-37271214-1920.jpeg' },
    { key: 'nayak', href: 'nayak.html', periodKey: 'dynasty_period_nayak',
      img: '../images/pexels-39341967-800.jpeg',
      bg: '../images/pexels-39341967-1920.jpeg' },
  ];

  const ring = document.getElementById('dynastyRing');
  const bg = document.getElementById('explorerBg');
  const enterBtn = document.getElementById('enterBtn');
  if (!ring || !bg || !enterBtn) return;

  const N = dynasties.length;
  let current = 1; // start on Chola (hero visual)
  let lang = (window.thonmai && window.thonmai.currentLang()) || localStorage.getItem('thonmai-lang') || 'en';

  const cards = dynasties.map(function (d, idx) {
    const card = document.createElement('a');
    card.className = 'dynasty-card';
    card.href = d.href;
    card.innerHTML = '<img src="' + d.img + '" alt="" /><div class="card-label"><h3></h3><span></span></div>';
    card.addEventListener('click', function (e) {
      if (idx !== current) { e.preventDefault(); goTo(idx); }
    });
    ring.appendChild(card);
    return card;
  });

  function spread() {
    const w = window.innerWidth;
    return w < 480 ? 120 : (w < 768 ? 155 : 195);
  }

  function layout() {
    const step = spread();
    cards.forEach(function (card, idx) {
      let d = idx - current;
      // wrap to shortest path around circle
      if (d > N / 2) d -= N;
      if (d < -N / 2) d += N;
      const angle = d * 32;
      const z = -Math.abs(d) * 260;
      card.style.transform = 'translateX(' + (d * step) + 'px) translateZ(' + z + 'px) rotateY(' + (-angle) + 'deg)';
      card.style.opacity = Math.abs(d) > 2 ? 0 : 1 - Math.abs(d) * 0.28;
      card.style.pointerEvents = Math.abs(d) > 2 ? 'none' : 'auto';
      card.style.zIndex = String(50 - Math.abs(d));
      card.classList.toggle('center', d === 0);
    });
    // background swap
    bg.style.backgroundImage = 'url("' + dynasties[current].bg + '")';
    enterBtn.href = dynasties[current].href;
    labelCards();
  }

  function labelCards() {
    const dict = i18n[lang] || i18n.en;
    cards.forEach(function (card, idx) {
      card.querySelector('h3').textContent = dict[dynasties[idx].key] || dynasties[idx].key;
      card.querySelector('.card-label span').textContent = dict[dynasties[idx].periodKey] || i18n.en[dynasties[idx].periodKey];
    });
  }

  function goTo(idx) {
    current = ((idx % N) + N) % N;
    layout();
  }

  ring.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
    if (e.key === 'Enter') { window.location.href = dynasties[current].href; }
  });

  let startX = null;
  ring.addEventListener('pointerdown', function (e) { startX = e.clientX; });
  window.addEventListener('pointerup', function (e) {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 40) goTo(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
  ring.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      goTo(current + (e.deltaX > 0 ? 1 : -1));
    }
  }, { passive: false });

  document.addEventListener('thonmai:lang', function (e) {
    lang = e.detail.lang;
    labelCards();
  });

  window.addEventListener('resize', layout);
  layout();
})();
