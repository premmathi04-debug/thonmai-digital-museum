/* THONMAI – shared site behaviour: nav, language, reveals, parallax, particles */

(function () {
  'use strict';

  const pages = [
    { key: 'nav_home', href: 'index.html' },
    { key: 'nav_about', href: 'pages/about.html' },
    { key: 'nav_directory', href: 'pages/directory.html' },
    { key: 'nav_explorer', href: 'pages/explorer.html' },
    { key: 'nav_gallery', href: 'pages/gallery.html' },
    { key: 'nav_timeline', href: 'pages/timeline.html' },
  ];

  const root = document.documentElement;

  function currentFile() {
    const path = window.location.pathname;
    const file = path.split('/').pop() || 'index.html';
    return file;
  }

  function hrefFor(href) {
    // links in /pages/ need a ../ prefix
    return document.body.dataset.top ? href : (href.startsWith('pages/') ? href.split('/').pop() : href);
  }

  function buildNav() {
    const nav = document.createElement('nav');
    nav.className = 'main-nav';

    const isInner = !document.body.dataset.top;
    const prefix = isInner ? '../' : './';
    const file = currentFile();

    const brand = document.createElement('a');
    brand.href = isInner ? '../index.html' : 'index.html';
    brand.className = 'nav-brand';
    brand.innerHTML = '<span class="brand-tamil">தொன்மை</span><span>THONMAI</span>';

    const links = document.createElement('ul');
    links.className = 'nav-links';

    pages.forEach(function (p) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = isInner ? (p.href === 'index.html' ? '../index.html' : p.href.replace('pages/', '')) : p.href;
      a.dataset.i18n = p.key;
      if (p.href === 'pages/' + file || (p.href === 'index.html' && file === 'index.html')) {
        a.classList.add('active');
      }
      a.textContent = i18n.en[p.key];
      li.appendChild(a);
      links.appendChild(li);
    });

    // Dynasty dropdown
    const dynLi = document.createElement('li');
    dynLi.className = 'nav-dropdown';
    dynLi.innerHTML =
      '<a href="#" data-i18n="nav_exhibitions">' + i18n.en.nav_exhibitions + '</a>' +
      '<ul class="dropdown-menu">' +
      ['chera', 'chola', 'pandya', 'pallava', 'nayak'].map(function (d) {
        return '<li><a href="' + (isInner ? '' : 'pages/') + d + '.html" data-i18n="' + d + '">' + i18n.en[d] + '</a></li>';
      }).join('') +
      '</ul>';
    links.appendChild(dynLi);

    const controls = document.createElement('div');
    controls.className = 'nav-controls';
    controls.innerHTML =
      '<div class="lang-toggle" role="group" data-i18n-aria="aria_language" aria-label="Language">' +
      '<button data-lang-btn="en" class="active">EN</button>' +
      '<button data-lang-btn="ta">தமிழ்</button>' +
      '</div>' +
      '<button class="nav-hamburger" data-i18n-aria="aria_menu" aria-label="Menu"><span></span><span></span><span></span></button>';

    nav.appendChild(brand);
    nav.appendChild(links);
    nav.appendChild(controls);
    document.body.insertBefore(nav, document.body.firstChild);

    // Mobile menu
    const burger = nav.querySelector('.nav-hamburger');
    burger.addEventListener('click', function () {
      links.classList.toggle('open');
      burger.classList.toggle('open');
    });

    // Dropdown for dynasty pages
    const drop = dynLi.querySelector('a');
    drop.href = isInner ? 'explorer.html' : 'pages/explorer.html';
    dynLi.addEventListener('mouseenter', function () { dynLi.classList.add('open'); });
    dynLi.addEventListener('mouseleave', function () { dynLi.classList.remove('open'); });
    drop.addEventListener('click', function (e) {
      if (window.matchMedia('(max-width: 768px)').matches) {
        e.preventDefault();
        dynLi.classList.toggle('open');
      }
    });
  }

  function applyLanguage(lang, silent) {
    if (!i18n[lang]) lang = 'en';
    const dict = i18n[lang];
    root.setAttribute('data-lang', lang);
    root.lang = lang === 'ta' ? 'ta' : 'en';
    const titleKey = document.body.dataset.titleKey;
    if (titleKey && dict[titleKey]) document.title = dict[titleKey];

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.dataset.i18n;
      if (dict[key] != null) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      const key = el.dataset.i18nHtml;
      if (dict[key] != null) el.innerHTML = dict[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      const key = el.dataset.i18nPlaceholder;
      if (dict[key] != null) el.placeholder = dict[key];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      const key = el.dataset.i18nAria;
      if (dict[key] != null) el.setAttribute('aria-label', dict[key]);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      const key = el.dataset.i18nAlt;
      if (dict[key] != null) el.setAttribute('alt', dict[key]);
    });
    document.querySelectorAll('img[alt]').forEach(function (img) {
      if (img.dataset.altSource === undefined) img.dataset.altSource = img.getAttribute('alt') || '';
      const src = img.dataset.altSource;
      const mapped = dict.alts && dict.alts[src];
      const next = mapped || src;
      if (img.getAttribute('alt') !== next) img.setAttribute('alt', next);
    });
    document.querySelectorAll('.lang-toggle button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.langBtn === lang);
    });
    localStorage.setItem('thonmai-lang', lang);
    if (!silent) document.dispatchEvent(new CustomEvent('thonmai:lang', { detail: { lang: lang } }));
  }

  window.thonmai = {
    currentLang: function () { return root.getAttribute('data-lang') || 'en'; },
    applyLanguage: applyLanguage,
    t: function (key) {
      const lang = root.getAttribute('data-lang') || 'en';
      return (i18n[lang] && i18n[lang][key]) || i18n.en[key] || key;
    }
  };

  function initLanguage() {
    const saved = localStorage.getItem('thonmai-lang') || 'en';
    applyLanguage(saved);
    document.querySelectorAll('.lang-toggle button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyLanguage(btn.dataset.langBtn);
      });
    });
  }

  /* ---------- Scroll reveal ---------- */
  function initReveals() {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(function (el) { observer.observe(el); });
  }

  /* ---------- Parallax (background images move slower) ---------- */
  function initParallax() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = document.querySelectorAll('.parallax-bg');
    if (!els.length) return;
    let ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          els.forEach(function (el) {
            const rect = el.getBoundingClientRect();
            if (rect.bottom > 0 && rect.top < window.innerHeight) {
              const speed = parseFloat(el.dataset.parallaxSpeed || '0.3');
              el.style.transform = 'translateY(' + (rect.top * speed) + 'px)';
            }
          });
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ---------- Dust particles on hero sections ---------- */
  function initDust() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.dust-layer').forEach(function (layer) {
      for (let i = 0; i < 40; i++) {
        const p = document.createElement('span');
        p.className = 'dust-particle';
        p.style.left = Math.random() * 100 + '%';
        p.style.top = Math.random() * 100 + '%';
        p.style.animationDelay = Math.random() * 8 + 's';
        p.style.animationDuration = (6 + Math.random() * 8) + 's';
        p.style.width = p.style.height = (2 + Math.random() * 3) + 'px';
        layer.appendChild(p);
      }
    });
  }

  /* ---------- Mouse-follow spotlight ---------- */
  function initSpotlight() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const spot = document.querySelector('.mouse-spotlight');
    if (!spot) return;
    document.addEventListener('mousemove', function (e) {
      spot.style.setProperty('--x', e.clientX + 'px');
      spot.style.setProperty('--y', e.clientY + 'px');
    }, { passive: true });
  }

  function buildFooter() {
    const isInner = !document.body.dataset.top;
    const footer = document.createElement('footer');
    footer.className = 'main-footer';
    footer.innerHTML =
      '<div class="container">' +
      '<div class="footer-grid">' +
      '<div><h4 data-i18n="footer_about_title">THONMAI Museum</h4>' +
      '<p data-i18n="footer_about_text" style="color:var(--text-secondary); font-size:0.9rem">A digital heritage museum celebrating the great Tamil dynasties.</p></div>' +
      '<div><h4 data-i18n="footer_quick_links">Quick Links</h4><ul id="footerLinks"></ul></div>' +
      '<div><h4 data-i18n="nav_exhibitions">' + i18n.en.nav_exhibitions + '</h4><ul id="footerDynasties"></ul></div>' +
      '</div>' +
      '<div class="footer-bottom" data-i18n="footer_credit">Images courtesy of their respective photographers via Pexels.</div>' +
      '</div>';

    const links = footer.querySelector('#footerLinks');
    pages.forEach(function (p) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = isInner ? (p.href === 'index.html' ? '../index.html' : p.href.replace('pages/', '')) : p.href;
      a.dataset.i18n = p.key;
      a.textContent = i18n.en[p.key];
      li.appendChild(a);
      links.appendChild(li);
    });

    const dyn = footer.querySelector('#footerDynasties');
    ['chera', 'chola', 'pandya', 'pallava', 'nayak'].forEach(function (d) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = (isInner ? '' : 'pages/') + d + '.html';
      a.dataset.i18n = d;
      a.textContent = i18n.en[d];
      li.appendChild(a);
      dyn.appendChild(li);
    });

    document.body.appendChild(footer);
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    buildNav();
    buildFooter();
    initLanguage();
    initReveals();
    initParallax();
    initDust();
    initSpotlight();
  });
})();
