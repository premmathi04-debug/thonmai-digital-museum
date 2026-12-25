/* Artifact Gallery – curved wall logic + detail panel */
(function () {
  'use strict';

  const curve = document.getElementById('galleryCurve');
  const stage = document.getElementById('galleryStage');
  const detail = document.getElementById('artifactDetail');
  const countEl = document.getElementById('galleryCount');
  const flatList = document.getElementById('galleryFlatList');
  if (!curve || !stage || !detail) return;

  let lang = (window.thonmai && window.thonmai.currentLang()) || localStorage.getItem('thonmai-lang') || 'en';
  let filter = 'all';
  let current = 0;
  let tiles = [];
  let activeEx = null;

  function exhibitText(ex, field) {
    if (lang === 'ta' && i18n.ta.exhibits_ta && i18n.ta.exhibits_ta[ex.id]) {
      return i18n.ta.exhibits_ta[ex.id][field] || ex[field] || '';
    }
    return ex[field] || '';
  }

  function filtered() {
    return filter === 'all' ? EXHIBITS : EXHIBITS.filter(function (x) { return x.cat === filter; });
  }

  function build() {
    curve.innerHTML = '';
    flatList.querySelectorAll('a').forEach(function (a) { a.remove(); });
    tiles = [];

    const items = filtered();
    if (countEl) countEl.textContent = String(items.length);

    items.forEach(function (ex, idx) {
      const name = exhibitText(ex, 'name');
      const tile = document.createElement('article');
      tile.className = 'artifact-tile';
      tile.innerHTML =
        '<img src="' + ex.img + '" alt="" loading="lazy" />' +
        '<div class="tile-caption"><h3></h3><span></span></div>';
      const img = tile.querySelector('img');
      img.dataset.altSource = ex.name;
      img.setAttribute('alt', name);
      tile.querySelector('h3').textContent = name;
      tile.querySelector('.tile-caption span').textContent = exhibitText(ex, 'period');
      tile.addEventListener('click', function () {
        if (idx === current) openDetail(ex, idx);
        else goTo(idx);
      });
      curve.appendChild(tile);
      tiles.push(tile);

      // accessible flat list
      const flat = document.createElement('a');
      flat.href = '#';
      flat.textContent = name;
      flat.addEventListener('click', function (e) { e.preventDefault(); openDetail(ex, idx); });
      flatList.appendChild(flat);
    });

    current = 0;
    layout();
  }

  function layout() {
    const n = tiles.length;
    tiles.forEach(function (tile, idx) {
      let d = idx - current;
      // wrap shortest path
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const x = d * 165;
      const z = -Math.abs(d) * 240;
      const rot = d * -6;
      tile.style.transform = 'translate3d(' + x + 'px, 0, ' + z + 'px) rotateY(' + rot + 'deg)';
      tile.style.opacity = Math.abs(d) > 3 ? 0 : 1 - Math.abs(d) * 0.2;
      tile.style.pointerEvents = Math.abs(d) > 3 ? 'none' : 'auto';
      tile.style.zIndex = String(100 - Math.abs(d));
      tile.classList.toggle('center', d === 0);
    });
  }

  function goTo(idx) {
    const n = tiles.length;
    if (!n) return;
    current = ((idx % n) + n) % n;
    layout();
  }

  /* Detail panel */
  function openDetail(ex, idx) {
    const t = i18n[lang] || i18n.en;
    activeEx = ex;
    const img = document.getElementById('detailImg');
    img.src = ex.img;
    img.dataset.altSource = ex.name;
    img.setAttribute('alt', exhibitText(ex, 'name'));
    document.getElementById('detailName').textContent = exhibitText(ex, 'name');
    const tamilEl = document.getElementById('detailTamil');
    tamilEl.textContent = lang === 'ta' ? '' : (ex.tamil || '');
    tamilEl.hidden = lang === 'ta';
    document.getElementById('detailPeriod').textContent = exhibitText(ex, 'period');
    document.getElementById('detailMaterial').textContent = exhibitText(ex, 'material');
    document.getElementById('detailOrigin').textContent = exhibitText(ex, 'origin');
    document.getElementById('detailSig').textContent = exhibitText(ex, 'sig');
    document.getElementById('detailCredit').textContent = (t.image_credit || 'Image credit: ') + creditFor(ex.img);
    detail.classList.add('open');
    detail.setAttribute('aria-hidden', 'false');
  }

  function creditFor(url) {
    const t = i18n[lang] || i18n.en;
    const m = url.match(/pexels\.com\/photos\/(\d+)\//);
    return m
      ? t.credit_pexels_prefix + m[1] + t.credit_pexels_suffix
      : t.credit_generic;
  }

  function closeDetail() {
    detail.classList.remove('open');
    detail.setAttribute('aria-hidden', 'true');
  }

  document.getElementById('detailClose').addEventListener('click', closeDetail);
  document.getElementById('detailBackdrop').addEventListener('click', closeDetail);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeDetail();
    if (document.activeElement !== stage) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
  });

  stage.addEventListener('pointerdown', function (e) { stage.dataset.down = String(e.clientX); });
  window.addEventListener('pointerup', function (e) {
    if (stage.dataset.down === undefined || stage.dataset.down === '') return;
    const dx = e.clientX - Number(stage.dataset.down);
    if (Math.abs(dx) > 40) goTo(current + (dx < 0 ? 1 : -1));
    stage.dataset.down = '';
  });
  stage.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      goTo(current + (e.deltaX > 0 ? 1 : -1));
    } else if (Math.abs(e.deltaY) > 12 && e.shiftKey) {
      e.preventDefault();
      goTo(current + (e.deltaY > 0 ? 1 : -1));
    }
  }, { passive: false });

  /* Filters */
  document.getElementById('galleryFilters').addEventListener('click', function (e) {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    document.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
    filter = btn.dataset.filter;
    build();
  });

  /* Language changes re-label tiles + detail fields */
  document.addEventListener('thonmai:lang', function (e) {
    lang = e.detail.lang;
    build();
    if (activeEx && detail.classList.contains('open')) openDetail(activeEx, current);
  });

  build();
})();
