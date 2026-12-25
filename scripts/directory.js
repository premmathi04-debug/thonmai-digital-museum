/* Museum Directory – corridor logic */
(function () {
  'use strict';

  const rooms = [
    { key: 'room_explorer', href: 'explorer.html',
      img: '../images/pexels-37862811-800.jpeg' },
    { key: 'room_chera', href: 'chera.html',
      img: '../images/pexels-9411139-800.jpeg' },
    { key: 'room_chola', href: 'chola.html',
      img: '../images/pexels-37809041-800.jpeg' },
    { key: 'room_pandya', href: 'pandya.html',
      img: '../images/pexels-23914402-800.jpeg' },
    { key: 'room_pallava', href: 'pallava.html',
      img: '../images/pexels-37271214-800.jpeg' },
    { key: 'room_nayak', href: 'nayak.html',
      img: '../images/pexels-39341967-800.jpeg' },
    { key: 'room_gallery', href: 'gallery.html',
      img: '../images/pexels-40488264-800.jpeg' },
    { key: 'room_timeline', href: 'timeline.html',
      img: '../images/pexels-15235034-800.jpeg' },
  ];

  const corridor = document.getElementById('corridor');
  const wrap = document.getElementById('corridorWrap');
  const roomList = document.getElementById('roomList');
  if (!corridor || !wrap || !roomList) return;

  const GAP = 460; // px depth between doors
  let current = 0;

  // Build doors
  const doors = rooms.map(function (room, idx) {
    const door = document.createElement('a');
    door.className = 'room-door';
    door.href = room.href;
    door.innerHTML =
      '<img src="' + room.img + '" alt="" loading="lazy" />' +
      '<div class="door-label"><span class="door-sub"></span><h3></h3><span class="door-enter"></span></div>';
    door.addEventListener('click', function (e) {
      if (idx !== current) {
        e.preventDefault();
        goTo(idx);
      }
    });
    corridor.appendChild(door);

    // accessible flat list
    const flat = document.createElement('a');
    flat.href = room.href;
    flat.dataset.i18n = room.key;
    roomList.appendChild(flat);
    return door;
  });

  function layout() {
    doors.forEach(function (door, idx) {
      const d = idx - current;
      const x = d * 130;
      const z = -Math.abs(d) * GAP * 0.55;
      const rot = d * -8;
      door.style.transform = 'translate3d(' + x + 'px, 0, ' + z + 'px) rotateY(' + rot + 'deg)';
      door.style.opacity = Math.abs(d) > 2 ? 0 : 1 - Math.abs(d) * 0.25;
      door.style.pointerEvents = Math.abs(d) > 2 ? 'none' : 'auto';
      door.style.zIndex = String(100 - Math.abs(d));
      door.classList.toggle('center', d === 0);
    });
  }

  function goTo(idx) {
    current = Math.max(0, Math.min(rooms.length - 1, idx));
    layout();
  }

  // Keyboard
  wrap.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); goTo(current - 1); }
    if (e.key === 'Enter' || e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
      e.preventDefault();
      window.location.href = rooms[current].href;
    }
  });

  // Drag / swipe
  let startX = null;
  wrap.addEventListener('pointerdown', function (e) { startX = e.clientX; });
  window.addEventListener('pointerup', function (e) {
    if (startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 40) goTo(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
  wrap.addEventListener('wheel', function (e) {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      goTo(current + (e.deltaX > 0 ? 1 : -1));
    }
  }, { passive: false });

  // Language re-label
  function labelDoors(lang) {
    const dict = i18n[lang] || i18n.en;
    doors.forEach(function (door, idx) {
      const label = door.querySelector('.door-label h3');
      const sub = door.querySelector('.door-sub');
      const enter = door.querySelector('.door-enter');
      if (label && dict[rooms[idx].key]) label.textContent = dict[rooms[idx].key];
      if (sub) sub.textContent = dict.door_sub_title || 'THONMAI';
      if (enter) enter.textContent = dict.enter_room;
    });
    roomList.querySelectorAll('a').forEach(function (flat, idx) {
      if (dict[rooms[idx].key]) flat.textContent = dict[rooms[idx].key];
    });
  }

  document.addEventListener('thonmai:lang', function (e) {
    labelDoors(e.detail.lang);
  });

  labelDoors((window.thonmai && window.thonmai.currentLang()) || localStorage.getItem('thonmai-lang') || 'en');
  layout();
})();
