/* Dynasty Explorer – circular 2.5D selection logic */
(function () {
  'use strict';

  const dynasties = [
    { key: 'chera', href: 'chera.html', period: 'c. 300 BCE – 300 CE',
      img: '../images/pexels-9411139-800.jpeg',
      bg: '../images/pexels-9411139-1920.jpeg' },
    { key: 'chola', href: 'chola.html', period: 'c. 300 BCE – 1279 CE',
      img: '../images/pexels-37809041-800.jpeg',
      bg: '../images/pexels-37809041-1920.jpeg' },
    { key: 'pandya', href: 'pandya.html', period: 'c. 300 BCE – 1650 CE',
      img: '../images/pexels-23914402-800.jpeg',
      bg: '../images/pexels-23914402-1920.jpeg' },
    { key: 'pallava', href: 'pallava.html', period: 'c. 275 – 897 CE',
      img: '../images/pexels-37271214-800.jpeg',
      bg: '../images/pexels-37271214-1920.jpeg' },
    { key: 'nayak', href: 'nayak.html', period: 'c. 1529 – 1736 CE',
      img: '../images/pexels-39341967-800.jpeg',
      bg: '../images/pexels-39341967-1920.jpeg' },
  ];

  const ring = document.getElementById('dynastyRing');
  const bg = document.getElementById('explorerBg');
  const enterBtn = document.getElementById('enterBtn');
  if (!ring || !bg || !enterBtn) return;

  const N = dynasties.length;
  const STEP = 360 / N;
  let current = 1; // start on Chola (hero visual)
  let lang = localStorage.getItem('thonmai-lang') || 'en';

  const cards = dynasties.map(function (d, idx) {
    const card = document.createElement('a');
    card.className = 'dynasty-card';
    card.href = d.href;
    card.innerHTML = '<img src="' + d.img + '" alt="" /><div class="card-label"><h3></h3><span>' + d.period + '</span></div>';
    card.addEventListener('click', function (e) {
      if (idx !== current) { e.preventDefault(); goTo(idx); }
    });
    ring.appendChild(card);
    return card;
  });

  function layout() {
    cards.forEach(function (card, idx) {
      let d = idx - current;
      // wrap to shortest path around circle
      if (d > N / 2) d -= N;
      if (d < -N / 2) d += N;
      const angle = d * 32;
      const z = -Math.abs(d) * 260;
      card.style.transform = 'translateX(' + (d * 195) + 'px) translateZ(' + z + 'px) rotateY(' + (-angle) + 'deg)';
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
    cards.forEach(function (card, idx) {
      card.querySelector('h3').textContent = i18n[lang][dynasties[idx].key] || dynasties[idx].key;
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

  layout();
})();
