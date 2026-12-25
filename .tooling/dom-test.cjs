/* THONMAI headless DOM test suite (jsdom, no browser available in this environment) */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const PAGES = [
  'index.html',
  'pages/about.html',
  'pages/directory.html',
  'pages/explorer.html',
  'pages/gallery.html',
  'pages/timeline.html',
  'pages/chera.html',
  'pages/chola.html',
  'pages/pandya.html',
  'pages/pallava.html',
  'pages/nayak.html',
];

function read(rel) { return fs.readFileSync(path.join(ROOT, rel), 'utf8'); }

const results = [];
let failures = 0;
function report(page, name, ok, detail) {
  if (!ok) failures++;
  results.push(`${ok ? 'PASS' : 'FAIL'}  ${page} :: ${name}${detail ? ' — ' + detail : ''}`);
}

function pageScripts(dom) {
  const doc = dom.window.document;
  return Array.from(doc.querySelectorAll('script[src]'))
    .map(s => s.getAttribute('src'))
    .filter(src => src && !/^https?:/.test(src));
}

async function testPage(rel) {
  const url = 'https://thonmai.test/' + rel;
  const html = read(rel);
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  const doc = window.document;

  // jsdom lacks IntersectionObserver
  window.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; }
    observe(el) { this.cb([{ isIntersecting: true, target: el }], this); }
    unobserve() {} disconnect() {}
  };

  // Combined eval: scripts must share one scope (jsdom separate evals don't share const globals)
  const srcs = pageScripts(dom);
  const code = srcs.map(src => {
    const p = path.join(ROOT, rel, '..', src.replace(/^\.\.\//, '').replace(/^\//, ''));
    if (!fs.existsSync(p)) throw new Error('missing script: ' + src + ' (from ' + rel + ')');
    return fs.readFileSync(p, 'utf8');
  }).join('\n;\n');
  window.eval(code);
  doc.dispatchEvent(new window.Event('DOMContentLoaded', { bubbles: true }));
  await new Promise(r => setTimeout(r, 30));

  const isInner = rel !== 'index.html';
  const dir = path.dirname(path.join(ROOT, rel));

  // --- nav ---
  const nav = doc.querySelector('nav.main-nav');
  report(rel, 'nav built', !!nav);
  if (nav) {
    const brand = nav.querySelector('.nav-brand');
    const brandOk = brand && brand.getAttribute('href') === (isInner ? '../index.html' : 'index.html');
    report(rel, 'brand href', !!brandOk, brand && brand.getAttribute('href'));
    const topLinks = Array.from(nav.querySelectorAll('.nav-links > li > a'))
      .filter(a => !a.closest('.nav-dropdown'));
    report(rel, 'nav has 6 top links', topLinks.length === 6, 'got ' + topLinks.length);
    topLinks.forEach(a => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('http')) { report(rel, 'nav link local', false, href); return; }
      const target = path.resolve(dir, href);
      report(rel, 'nav link resolves: ' + href, fs.existsSync(target) && target.endsWith('.html'));
    });
    const dd = nav.querySelector('.nav-dropdown');
    report(rel, 'dropdown present', !!dd);
    if (dd) {
      const ddLinks = Array.from(dd.querySelectorAll('.dropdown-menu a'));
      report(rel, 'dropdown 5 dynasties', ddLinks.length === 5, 'got ' + ddLinks.length);
      ddLinks.forEach(a => {
        const href = a.getAttribute('href');
        const target = path.resolve(dir, href);
        report(rel, 'dropdown link resolves: ' + href, fs.existsSync(target) && target.endsWith('.html'));
      });
    }
    // language round-trip
    const home = nav.querySelector('[data-i18n="nav_home"]');
    const en0 = home.textContent;
    const taBtn = nav.querySelector('[data-lang-btn="ta"]');
    taBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    const ta1 = home.textContent;
    const langAttr = doc.documentElement.getAttribute('data-lang');
    const navBtn = nav.querySelector('[data-lang-btn="en"]');
    navBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    const en2 = home.textContent;
    report(rel, 'language TA switch', /[஀-௿]/.test(ta1) && ta1 !== en0, ta1);
    report(rel, 'language data-lang', langAttr === 'ta', langAttr);
    report(rel, 'language EN restore', en2 === en0, en2);
  }

  // --- footer ---
  const footer = doc.querySelector('footer.main-footer');
  report(rel, 'footer built', !!footer);
  if (footer) {
    const fl = Array.from(footer.querySelectorAll('#footerLinks a'));
    report(rel, 'footer quick links', fl.length === 6, 'got ' + fl.length);
    fl.forEach(a => {
      const href = a.getAttribute('href');
      const target = path.resolve(dir, href);
      report(rel, 'footer link resolves: ' + href, fs.existsSync(target) && target.endsWith('.html'));
    });
    const fd = Array.from(footer.querySelectorAll('#footerDynasties a'));
    report(rel, 'footer dynasties', fd.length === 5, 'got ' + fd.length);
    fd.forEach(a => {
      const href = a.getAttribute('href');
      const target = path.resolve(dir, href);
      report(rel, 'footer dynasty resolves: ' + href, fs.existsSync(target) && target.endsWith('.html'));
    });
  }

  // --- images local ---
  const badImgs = Array.from(doc.querySelectorAll('img[src]'))
    .map(i => i.getAttribute('src')).filter(s => /^https?:/.test(s));
  report(rel, 'no external img srcs', badImgs.length === 0, badImgs.join(','));

  // --- per-page feature tests ---
  if (rel === 'pages/gallery.html') {
    const wall = doc.querySelector('#galleryWall, .gallery-wall, [data-gallery-wall]');
    const tiles = doc.querySelectorAll('.artifact-tile, .wall-item, [data-exhibit]');
    report(rel, 'gallery tiles', tiles.length >= 67, 'got ' + tiles.length);
    const filters = Array.from(doc.querySelectorAll('[data-filter]'));
    report(rel, 'category filters', filters.length >= 7, 'got ' + filters.length);
    const coins = filters.find(f => f.dataset.filter === 'coins');
    if (coins) {
      coins.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
      const visible = Array.from(tiles).filter(t => t.style.display !== 'none' && !t.hidden);
      report(rel, 'coins filter -> 7', visible.length === 7, 'got ' + visible.length);
    }
  }
  if (rel === 'pages/directory.html') {
    const doors = doc.querySelectorAll('.door, [data-door], .room-door');
    report(rel, 'directory doors', doors.length === 8, 'got ' + doors.length);
    const list = doc.querySelectorAll('#roomList a, .room-list a');
    report(rel, 'flat room list', list.length === 8, 'got ' + list.length);
  }
  if (rel === 'pages/explorer.html') {
    const cards = doc.querySelectorAll('.dynasty-card, [data-dynasty-card]');
    report(rel, 'explorer cards', cards.length === 5, 'got ' + cards.length);
    const enter = doc.querySelector('#enterBtn, [data-enter]');
    report(rel, 'enter button href set', !!enter && !enter.getAttribute('href').includes('#'), enter && enter.getAttribute('href'));
  }
  if (rel === 'pages/timeline.html') {
    const entries = doc.querySelectorAll('.timeline-entry, [data-era]');
    report(rel, 'timeline entries', entries.length >= 6, 'got ' + entries.length);
    const cholaBtn = doc.querySelector('[data-era="chola"], [data-filter="chola"]');
    if (cholaBtn) {
      cholaBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
      const vis = Array.from(entries).filter(e => e.style.display !== 'none' && !e.hidden);
      report(rel, 'chola filter narrows', vis.length < entries.length && vis.length > 0, vis.length + '/' + entries.length);
      cholaBtn.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    }
  }

  window.close();
}

(async function main() {
  for (const rel of PAGES) {
    try { await testPage(rel); }
    catch (e) { failures++; results.push('ERROR ' + rel + ' :: ' + e.message); }
  }
  console.log(results.join('\n'));
  console.log('\n' + (failures === 0 ? 'ALL HEADLESS DOM TESTS PASSED across ' + PAGES.length + ' pages' : failures + ' FAILURES'));
  process.exit(failures === 0 ? 0 : 1);
})();
