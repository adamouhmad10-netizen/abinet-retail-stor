/* =========================================================================
   Temima Cabinets — homepage: The Living Kitchen
   Hero canvas sizing, intro timeline, cursor parallax, cabinet hotspots,
   style transformation control, material explorer.
   ========================================================================= */
(function () {
  'use strict';
  var TC = window.TC;
  var reduced = TC.prefersReducedMotion;
  var touch = TC.isTouch;

  var hero = TC.$('#hero');
  if (!hero) return;
  var stage = TC.$('#heroStage');
  var canvas = TC.$('#heroCanvas');
  var IMG_RATIO = 1920 / 1080;

  /* ---------- 1 · canvas cover sizing --------------------------------------
     The canvas keeps the photo's exact aspect ratio and covers the stage,
     so hotspots anchored in % stay locked onto the photographed cabinets. */
  function sizeCanvas() {
    var w = stage.clientWidth, h = stage.clientHeight;
    var scale = Math.max(w / 1920, h / 1080);
    // slight over-scan so parallax never reveals edges
    var cw = Math.ceil(1920 * scale) + 28, ch = Math.ceil(cw / IMG_RATIO);
    canvas.style.width = cw + 'px';
    canvas.style.height = ch + 'px';
    canvas.style.marginLeft = (-cw / 2) + 'px';
    canvas.style.marginTop = (-ch / 2) + 'px';
  }
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);

  /* ---------- 2 · hotspot face crops ---------------------------------------
     Each hotspot face shows exactly its slice of the master photo using
     background-size/-position computed from the hotspot's % box. */
  var HERO_SRC = 'images/hero-kitchen-jRnB6yJa.jpg';
  TC.$$('.hotspot', canvas).forEach(function (h) {
    var cs = getComputedStyle(h);
    var hx = parseFloat(cs.getPropertyValue('--hx')), hy = parseFloat(cs.getPropertyValue('--hy'));
    var hw = parseFloat(cs.getPropertyValue('--hw')), hh = parseFloat(cs.getPropertyValue('--hh'));
    var face = TC.$('.hotspot__face', h);
    // set directly (not via the CSS var) so the URL resolves against the page
    face.style.backgroundImage = 'url("' + HERO_SRC + '")';
    face.style.setProperty('--bgw', (100 / hw * 100) + '%');
    face.style.setProperty('--bgh', (100 / hh * 100) + '%');
    face.style.setProperty('--bgx', (hx / (100 - hw) * 100) + '%');
    face.style.setProperty('--bgy', (hy / (100 - hh) * 100) + '%');
  });

  /* ---------- 3 · intro timeline -------------------------------------------
     poster is visible immediately; then: content stagger → camera push-in
     → lighting warms up → one door peeks open and soft-closes. ~2.6s. */
  var doorSpot = TC.$('#hotspotDoor');
  function runIntro() {
    hero.classList.add('is-loaded');                       // staggered fade-ups + camera
    if (reduced) { hero.classList.add('is-lit'); return; } // skip motion, keep the warm light
    setTimeout(function () { hero.classList.add('is-lit'); }, 900);
    setTimeout(function () {                               // slight door peek…
      doorSpot.classList.add('is-peek');
      var face = TC.$('.hotspot__face', doorSpot);
      face.style.transform = 'perspective(900px) rotateY(-24deg)';
      face.style.boxShadow = '10px 4px 22px rgba(0,0,0,.35)';
    }, 1400);
    setTimeout(function () {                               // …then a realistic soft-close
      var face = TC.$('.hotspot__face', doorSpot);
      face.style.transform = '';
      face.style.boxShadow = '';
      doorSpot.classList.remove('is-peek');
    }, 2300);
  }
  if (document.readyState === 'complete') runIntro();
  else window.addEventListener('load', runIntro);

  /* ---------- 4 · cursor parallax (desktop, motion-safe only) -------------- */
  if (!touch && !reduced) {
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    var lighting = TC.$('.hero__lighting', canvas);
    hero.addEventListener('mousemove', function (e) {
      var r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5);
      ty = ((e.clientY - r.top) / r.height - 0.5);
      if (!raf) raf = requestAnimationFrame(tick);
    });
    hero.addEventListener('mouseleave', function () { tx = ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
    function tick() {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      // background layer ~10px toward the cursor; light layer a touch more for depth
      canvas.style.transform = 'translate3d(' + (cx * 10) + 'px,' + (cy * 7) + 'px,0)';
      lighting.style.transform = 'translate3d(' + (cx * 4) + 'px,' + (cy * 3) + 'px,0)';
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) raf = requestAnimationFrame(tick);
      else raf = null;
    }
  }

  /* ---------- 5 · interactive cabinet hotspots ------------------------------ */
  var openSpot = null;
  function specCardFor(h) { return TC.$('#' + TC.$('.hotspot__trigger', h).getAttribute('aria-controls')); }

  function positionSpecCard(h, card) {
    if (window.matchMedia('(max-width: 767px)').matches) return; // CSS bottom-sheet on mobile
    var hr = h.getBoundingClientRect(), sr = hero.getBoundingClientRect();
    var cardW = 320, gap = 22;
    var x = hr.right - sr.left + gap;
    if (x + cardW > sr.width - 24) x = hr.left - sr.left - cardW - gap; // flip to the left
    x = Math.max(24, x);
    var y = Math.min(Math.max(hr.top - sr.top - 30, 96), sr.height - 320);
    card.style.setProperty('--cx', x + 'px');
    card.style.setProperty('--cy', y + 'px');
  }

  function setSpot(h, open) {
    var trigger = TC.$('.hotspot__trigger', h);
    var card = specCardFor(h);
    h.classList.toggle('is-open', open);
    trigger.setAttribute('aria-expanded', String(open));
    if (open) {
      positionSpecCard(h, card);
      card.hidden = false;
      requestAnimationFrame(function () { card.classList.add('is-open'); });
      setTimeout(function () { h.classList.add('is-lit-inside'); }, 250); // interior light after the door swings
      openSpot = h;
    } else {
      h.classList.remove('is-lit-inside');
      card.classList.remove('is-open');
      setTimeout(function () { card.hidden = true; }, 400);
      if (openSpot === h) openSpot = null;
    }
  }

  TC.$$('.hotspot', canvas).forEach(function (h) {
    TC.$('.hotspot__trigger', h).addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = !h.classList.contains('is-open');
      if (openSpot && openSpot !== h) setSpot(openSpot, false);
      setSpot(h, willOpen);
    });
  });
  TC.$$('.spec-card__close').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = b.closest('.spec-card');
      var h = card.id === 'specDoor' ? TC.$('#hotspotDoor') : TC.$('#hotspotDrawer');
      setSpot(h, false);
      TC.$('.hotspot__trigger', h).focus();
    });
  });
  document.addEventListener('click', function (e) {
    if (openSpot && !e.target.closest('.hotspot') && !e.target.closest('.spec-card')) setSpot(openSpot, false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openSpot) setSpot(openSpot, false);
  });

  /* ---------- 6 · style transformation control ------------------------------
     Three coordinated looks of the same camera angle. Placeholder art derives
     oak/black from the master photo via CSS filters — swap in dedicated
     photography by setting `src` per look below. */
  var LOOKS = [
    { key: 'white', name: 'Modern White',   thumb: '#F6F3EC', glow: 1,    faceFilter: 'none' },
    /* face filters run slightly darker than the look layers to absorb the
       overlay tint the layers get from their ::after gradients */
    { key: 'oak',   name: 'Natural Oak',    thumb: '#B9895A', glow: 1.25, faceFilter: 'sepia(.48) saturate(1.28) hue-rotate(-9deg) brightness(.85) contrast(1.04)' },
    { key: 'black', name: 'Statement Black',thumb: '#33302A', glow: .85,  faceFilter: 'grayscale(.35) brightness(.38) contrast(1.22) sepia(.18)' }
  ];
  var range = TC.$('#lookRange');
  var labels = TC.$$('.look-label');

  function applyLook(idx) {
    idx = Math.max(0, Math.min(2, idx | 0));
    var look = LOOKS[idx];
    TC.$$('.hero__look', canvas).forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-look') === look.key);
    });
    labels.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === idx)); });
    range.value = idx;
    range.setAttribute('aria-valuetext', look.name);
    range.parentElement.style.setProperty('--look-thumb', look.thumb);
    hero.style.setProperty('--glow', look.glow);
    // keep the openable faces in the same finish as the room
    TC.$$('.hotspot__face', canvas).forEach(function (f) {
      f.style.setProperty('--look-filter', look.faceFilter);
    });
  }
  range.addEventListener('input', function () { applyLook(+range.value); });
  labels.forEach(function (b) {
    b.addEventListener('click', function () { applyLook(+b.getAttribute('data-look-idx')); });
  });

  /* horizontal swipe between styles on touch devices */
  if (touch) {
    var sx = null, sy = null;
    stage.addEventListener('touchstart', function (e) {
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        applyLook(+range.value + (dx < 0 ? 1 : -1));
      }
      sx = sy = null;
    }, { passive: true });
  }

  /* ---------- 7 · material & finish explorer -------------------------------- */
  var matGrid = TC.$('#matGrid'), matDetail = TC.$('#matDetail');
  if (matGrid) {
    TC.$$('.mat', matGrid).forEach(function (m) {
      m.addEventListener('click', function () {
        TC.$$('.mat', matGrid).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        m.setAttribute('aria-pressed', 'true');
        matDetail.innerHTML = '<h3>' + TC.esc(m.getAttribute('data-name')) + '</h3><p>' + TC.esc(m.getAttribute('data-desc')) + '</p>';
      });
    });
  }

  /* ---------- 8 · reposition an open spec card on resize --------------------- */
  window.addEventListener('resize', function () {
    if (openSpot) positionSpecCard(openSpot, specCardFor(openSpot));
  });
})();
