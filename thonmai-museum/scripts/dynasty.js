/* Dynasty exhibition shared behaviour */
(function () {
  'use strict';

  const hero = document.querySelector('.page-hero .hero-bg');
  if (hero && document.body.dataset.heroImg) {
    hero.style.backgroundImage = 'url("' + document.body.dataset.heroImg + '")';
  }
})();
