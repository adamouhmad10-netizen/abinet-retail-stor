/* =========================================================================
   Temima Cabinets — shared runtime
   Header/footer components, cart store (localStorage stand-in for the
   WooCommerce session), quick view, accordions, reveal-on-scroll, toasts.
   ========================================================================= */
(function () {
  'use strict';
  var TC = window.TC = window.TC || {};

  /* ---------- tiny helpers ---------- */
  TC.$  = function (s, c) { return (c || document).querySelector(s); };
  TC.$$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  TC.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  };
  TC.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  TC.isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  var ICONS = TC.ICONS = {
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>',
    user: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.6-3.4 4.5-5 8-5s6.4 1.6 8 5"/></svg>',
    cart: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.3h8.6a1.5 1.5 0 0 0 1.5-1.2L21 8H6"/><circle cx="10" cy="21" r="1.3"/><circle cx="18" cy="21" r="1.3"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19"/></svg>',
    caret: '<svg class="nav__caret" width="11" height="11" viewBox="0 0 12 8" fill="none" aria-hidden="true"><path d="M1 1.5 6 6.5 11 1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    check: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 12.5 5.5 5.5L20 6.5"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.6 14.9 8.9l6.6.7-5 4.5 1.4 6.5L12 17.2 6.1 20.6 7.5 14.1l-5-4.5 6.6-.7z"/></svg>',
    starHalf: '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="half"><stop offset="50%" stop-color="currentColor"/><stop offset="50%" stop-color="#DBD2BF"/></linearGradient></defs><path fill="url(#half)" d="M12 2.6 14.9 8.9l6.6.7-5 4.5 1.4 6.5L12 17.2 6.1 20.6 7.5 14.1l-5-4.5 6.6-.7z"/></svg>',
    arrow: '<svg class="btn__arrow" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m0 0-6-6m6 6-6 6"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 4.5 5v6c0 5 3.2 8.6 7.5 10.4C16.3 19.6 19.5 16 19.5 11V5Z"/><path d="m8.8 11.7 2.3 2.3 4.3-4.6"/></svg>',
    truck: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 5.5h13v11h-13zM14.5 9.5h4l3 3.5v3.5h-7"/><circle cx="6" cy="18.5" r="1.8"/><circle cx="17.5" cy="18.5" r="1.8"/></svg>',
    ruler: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="9" width="19" height="6.5" rx="1" transform="rotate(-15 12 12)"/><path d="m8 12.7.7 2.4M12 11.5l.7 2.4M16 10.4l.7 2.4"/></svg>',
    phone: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h4l1.5 5L8 9.5a13 13 0 0 0 6.5 6.5l1.5-2.5 5 1.5v4a2 2 0 0 1-2.2 2A18.5 18.5 0 0 1 3 5.2 2 2 0 0 1 5 3Z"/></svg>',
    mail: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6.5L20 7"/></svg>',
    pin: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    clock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>',
    sparkle: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c.6 4.8 2.3 6.6 7.5 7.3-5.2.8-6.9 2.6-7.5 7.4-.6-4.8-2.3-6.6-7.5-7.4C9.7 8.6 11.4 6.8 12 2Z"/><path d="M19 14c.3 2.3 1.1 3.2 3.5 3.5-2.4.4-3.2 1.2-3.5 3.5-.3-2.3-1.1-3.1-3.5-3.5 2.4-.3 3.2-1.2 3.5-3.5Z" opacity=".7"/></svg>'
  };

  /* ---------- header / footer components ---------- */
  var PAGE = document.body.getAttribute('data-page') || '';

  function navLink(href, label, page, extra) {
    var cur = PAGE === page ? ' aria-current="page"' : '';
    return '<li' + (extra || '') + '><a href="' + href + '"' + cur + '>' + label + '</a></li>';
  }

  function headerHTML() {
    return '' +
    '<div class="topbar">' +
      '<div class="container container--wide">' +
        '<div class="topbar__group topbar__group--links">' +
          '<a href="tel:+14692096518">' + ICONS.phone + 'Sales: (469) 209-6518</a>' +
          '<a href="mailto:info@temimacabinets.com">' + ICONS.mail + 'info@temimacabinets.com</a>' +
        '</div>' +
        '<div class="topbar__group"><span class="topbar__note">Free shipping on orders $1,999+</span><span class="topbar__extra" aria-hidden="true">·</span><span class="topbar__extra">Ships in 3–5 business days</span></div>' +
      '</div>' +
    '</div>' +
    '<header class="site-header" id="siteHeader">' +
      '<div class="container container--wide header__bar">' +
        '<button class="nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false" aria-controls="mobileDrawer">' + ICONS.menu + '</button>' +
        '<a class="brand" href="index.html" aria-label="Temima Cabinets — home">' +
          '<span class="brand__text"><span class="brand__word">TEMIMA</span><span class="brand__sub">Cabinets</span></span>' +
        '</a>' +
        '<nav class="nav" aria-label="Primary">' +
          '<ul>' +
            navLink('shop.html', 'Shop', 'shop') +
            '<li class="has-mega">' +
              '<button class="nav__btn" id="megaBtn" aria-expanded="false" aria-controls="megaMenu">Kitchen Cabinets ' + ICONS.caret + '</button>' +
            '</li>' +
            navLink('shop.html#collections', 'Collections', '') +
            navLink('index.html#inspiration', 'Inspiration', '') +
            navLink('index.html#why', 'About', '') +
          '</ul>' +
        '</nav>' +
        '<div class="header__actions">' +
          '<button class="icon-btn" id="searchBtn" aria-label="Search products" aria-expanded="false" aria-controls="searchPop">' + ICONS.search + '</button>' +
          '<button class="icon-btn" id="accountBtn" aria-label="Account">' + ICONS.user + '</button>' +
          '<a class="icon-btn" href="cart.html" aria-label="Cart">' + ICONS.cart +
            '<span class="cart-badge is-empty" id="cartBadge" aria-hidden="true">0</span>' +
          '</a>' +
          '<a class="btn btn--brass btn--sm header__cta" href="quote.html">Get a Free Quote</a>' +
        '</div>' +
      '</div>' +
      '<div class="mega" id="megaMenu" role="region" aria-label="Kitchen cabinet collections">' +
        '<div class="container container--wide mega__grid">' +
          '<div><p class="mega__title">Base Cabinets</p><ul>' +
            '<li><a href="product.html?p=base-door-drawer">Door &amp; Drawer Base</a></li>' +
            '<li><a href="product.html?p=base-three-drawer">Three Drawer Base</a></li>' +
            '<li><a href="product.html?p=base-sink">Sink Base</a></li>' +
            '<li><a href="shop.html?type=base">All base cabinets →</a></li>' +
          '</ul></div>' +
          '<div><p class="mega__title">Wall Cabinets</p><ul>' +
            '<li><a href="product.html?p=wall-single-door">Single Door Wall</a></li>' +
            '<li><a href="product.html?p=wall-tall-door">42&quot; Tall Wall</a></li>' +
            '<li><a href="product.html?p=wall-open-shelf">Open Shelf Wall</a></li>' +
            '<li><a href="shop.html?type=wall">All wall cabinets →</a></li>' +
          '</ul></div>' +
          '<div><p class="mega__title">Tall &amp; Specialty</p><ul>' +
            '<li><a href="product.html?p=tall-pantry">Utility Pantry</a></li>' +
            '<li><a href="product.html?p=base-spice-pullout">Spice Pull-Out</a></li>' +
            '<li><a href="product.html?p=base-corner-sink">Corner Sink Base</a></li>' +
            '<li><a href="shop.html?type=tall,specialty">All specialty →</a></li>' +
          '</ul></div>' +
          '<a class="mega__feature" href="shop.html">' +
            '<img src="images/hero-kitchen-jRnB6yJa.jpg" alt="White shaker kitchen with island" loading="lazy" width="480" height="270">' +
            '<span class="mega__feature-label">White Shaker Collection<small>Our signature line — from $119</small></span>' +
          '</a>' +
        '</div>' +
      '</div>' +
      '<div class="search-pop" id="searchPop">' +
        '<div class="container">' +
          '<form action="shop.html" method="get" role="search">' +
            '<input class="input" type="search" id="searchInput" name="q" placeholder="Search cabinets… e.g. “drawer base”, “pantry”" aria-label="Search products">' +
            '<button class="btn btn--primary" type="submit">Search</button>' +
          '</form>' +
        '</div>' +
      '</div>' +
    '</header>' +
    '<div class="mobile-drawer" id="mobileDrawer" role="dialog" aria-modal="true" aria-label="Menu" hidden>' +
      '<div class="mobile-drawer__scrim" data-close></div>' +
      '<div class="mobile-drawer__panel">' +
        '<div class="mobile-drawer__head">' +
          '<a class="brand" href="index.html"><span class="brand__text"><span class="brand__word">TEMIMA</span><span class="brand__sub">Cabinets</span></span></a>' +
          '<button class="icon-btn" data-close aria-label="Close menu">' + ICONS.close + '</button>' +
        '</div>' +
        '<nav aria-label="Mobile">' +
          '<a href="shop.html">Shop All Cabinets</a>' +
          '<a href="shop.html?type=base" class="sub">Base Cabinets</a>' +
          '<a href="shop.html?type=wall" class="sub">Wall Cabinets</a>' +
          '<a href="shop.html?type=tall,specialty" class="sub">Tall &amp; Specialty</a>' +
          '<a href="index.html#inspiration">Inspiration</a>' +
          '<a href="index.html#why">About</a>' +
          '<a href="pages/page.html">FAQ</a>' +
          '<a href="cart.html">Cart</a>' +
        '</nav>' +
        '<div class="mobile-drawer__foot">' +
          '<a class="btn btn--brass btn--block" href="quote.html">Get a Free Quote</a>' +
          '<p class="mobile-drawer__contact">Mon–Fri 9:00–5:00 · <a href="tel:+14692096518">(469) 209-6518</a></p>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function footerHTML() {
    return '' +
    '<footer class="site-footer">' +
      '<div class="footer__cta">' +
        '<div class="container container--wide">' +
          '<p class="footer__cta-title">Kitchen ideas, new finishes &amp; trade pricing — monthly.</p>' +
          '<form class="newsletter" id="newsletterForm">' +
            '<label class="sr-only" for="nlEmail">Email address</label>' +
            '<input class="input" type="email" id="nlEmail" placeholder="Your email address" required>' +
            '<button class="btn btn--brass" type="submit">Subscribe</button>' +
          '</form>' +
        '</div>' +
      '</div>' +
      '<div class="container container--wide footer__grid">' +
        '<div class="footer__brand">' +
          '<img src="images/Transparent-150x150.png" alt="Temima Cabinets logo" width="54" height="54" loading="lazy">' +
          '<p>Premium ready-to-assemble kitchen cabinetry — solid wood doors, plywood boxes and soft-close hardware, delivered nationwide from Texas at 40–60% below showroom pricing.</p>' +
        '</div>' +
        '<div class="footer__col"><h4>Shop</h4><ul>' +
          '<li><a href="shop.html">White Shaker Cabinets</a></li>' +
          '<li><a href="shop.html?type=base">Base Cabinets</a></li>' +
          '<li><a href="shop.html?type=wall">Wall Cabinets</a></li>' +
          '<li><a href="shop.html?type=tall,specialty">Tall &amp; Specialty</a></li>' +
          '<li><a href="quote.html">Free 3D Design</a></li>' +
        '</ul></div>' +
        '<div class="footer__col"><h4>Support</h4><ul>' +
          '<li><a href="pages/page.html">FAQ</a></li>' +
          '<li><a href="pages/page.html">Terms &amp; Conditions</a></li>' +
          '<li><a href="pages/page.html">Refund &amp; Return Policy</a></li>' +
          '<li><a href="quote.html">Get a Free Quote</a></li>' +
        '</ul></div>' +
        '<div class="footer__col"><h4>Get in touch</h4><ul class="footer__contact">' +
          '<li>' + ICONS.clock + '<span>Mon–Fri 9:00AM – 5:00PM</span></li>' +
          '<li>' + ICONS.phone + '<a href="tel:+14692096518">(469) 209-6518</a></li>' +
          '<li>' + ICONS.mail + '<a href="mailto:info@temimacabinets.com">info@temimacabinets.com</a></li>' +
          '<li>' + ICONS.pin + '<span>Texas, United States</span></li>' +
        '</ul></div>' +
      '</div>' +
      '<div class="footer__bottom">' +
        '<div class="container container--wide">' +
          '<span>© ' + new Date().getFullYear() + ' Temima Cabinets. All rights reserved.</span>' +
          '<div class="payments" aria-label="Accepted payment methods">' +
            ['visa','mastercard','amex','discover','jcb','diners','maestro'].map(function (p) {
              return '<img src="images/' + p + '.svg" alt="' + p.charAt(0).toUpperCase() + p.slice(1) + '" height="26" loading="lazy">';
            }).join('') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</footer>' +
    '<div class="toast-region" id="toastRegion" role="status" aria-live="polite"></div>';
  }

  /* mount points: <div data-component="header|footer"> */
  TC.$$('[data-component="header"]').forEach(function (el) { el.outerHTML = headerHTML(); });
  TC.$$('[data-component="footer"]').forEach(function (el) { el.outerHTML = footerHTML(); });

  /* ---------- header behavior ---------- */
  var header = TC.$('#siteHeader');
  if (header) {
    var onScroll = function () {
      var s = window.scrollY > 8;
      header.classList.toggle('is-scrolled', s);
      if (document.body.classList.contains('has-hero')) {
        header.classList.toggle('is-solid', window.scrollY > 60);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    /* mega menu */
    var megaBtn = TC.$('#megaBtn'), mega = TC.$('#megaMenu'), megaTimer;
    function openMega(open) {
      if (!mega) return;
      mega.classList.toggle('is-open', open);
      megaBtn.setAttribute('aria-expanded', String(open));
    }
    if (megaBtn) {
      megaBtn.addEventListener('click', function () { openMega(!mega.classList.contains('is-open')); });
      [megaBtn.parentElement, mega].forEach(function (el) {
        el.addEventListener('mouseenter', function () { clearTimeout(megaTimer); if (!TC.isTouch) openMega(true); });
        el.addEventListener('mouseleave', function () { megaTimer = setTimeout(function () { openMega(false); }, 180); });
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') openMega(false); });
      document.addEventListener('click', function (e) {
        if (mega.classList.contains('is-open') && !mega.contains(e.target) && !megaBtn.contains(e.target)) openMega(false);
      });
    }

    /* search pop */
    var searchBtn = TC.$('#searchBtn'), searchPop = TC.$('#searchPop');
    if (searchBtn) {
      searchBtn.addEventListener('click', function () {
        var open = !searchPop.classList.contains('is-open');
        searchPop.classList.toggle('is-open', open);
        searchBtn.setAttribute('aria-expanded', String(open));
        if (open) TC.$('#searchInput').focus();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && searchPop.classList.contains('is-open')) {
          searchPop.classList.remove('is-open'); searchBtn.setAttribute('aria-expanded', 'false'); searchBtn.focus();
        }
      });
    }

    /* account (WooCommerce My Account in the production build) */
    var accountBtn = TC.$('#accountBtn');
    if (accountBtn) accountBtn.addEventListener('click', function () {
      TC.toast('Account sign-in is handled by WooCommerce in the live store.');
    });
  }

  /* ---------- mobile drawer ---------- */
  (function () {
    var toggle = TC.$('#navToggle'), drawer = TC.$('#mobileDrawer');
    if (!toggle || !drawer) return;
    var lastFocus;
    function setOpen(open) {
      if (open) { drawer.hidden = false; requestAnimationFrame(function(){ drawer.classList.add('is-open'); }); }
      else {
        drawer.classList.remove('is-open');
        setTimeout(function () { drawer.hidden = true; }, 450);
      }
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) { lastFocus = document.activeElement; TC.$('[data-close]', drawer).focus(); }
      else if (lastFocus) lastFocus.focus();
    }
    toggle.addEventListener('click', function () { setOpen(true); });
    TC.$$('[data-close]', drawer).forEach(function (el) { el.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('is-open')) setOpen(false); });
  })();

  /* ---------- cart store (replaces WooCommerce session in the prototype) ---------- */
  var CART_KEY = 'tc_cart', SAVED_KEY = 'tc_saved';
  function read(key) { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } }
  function write(key, v) { localStorage.setItem(key, JSON.stringify(v)); }

  TC.cart = {
    items: function () { return read(CART_KEY); },
    saved: function () { return read(SAVED_KEY); },
    add: function (id, widthIdx, qty) {
      var items = read(CART_KEY);
      var found = items.find(function (i) { return i.id === id && i.w === widthIdx; });
      if (found) found.qty += qty; else items.push({ id: id, w: widthIdx, qty: qty });
      write(CART_KEY, items);
      TC.cart.refreshBadge(true);
    },
    setQty: function (idx, qty) {
      var items = read(CART_KEY);
      if (!items[idx]) return;
      if (qty <= 0) items.splice(idx, 1); else items[idx].qty = qty;
      write(CART_KEY, items); TC.cart.refreshBadge();
    },
    remove: function (idx) {
      var items = read(CART_KEY); items.splice(idx, 1);
      write(CART_KEY, items); TC.cart.refreshBadge();
    },
    saveForLater: function (idx) {
      var items = read(CART_KEY), saved = read(SAVED_KEY);
      var it = items.splice(idx, 1)[0];
      if (it) saved.push(it);
      write(CART_KEY, items); write(SAVED_KEY, saved); TC.cart.refreshBadge();
    },
    moveToCart: function (idx) {
      var items = read(CART_KEY), saved = read(SAVED_KEY);
      var it = saved.splice(idx, 1)[0];
      if (it) items.push(it);
      write(CART_KEY, items); write(SAVED_KEY, saved); TC.cart.refreshBadge();
    },
    removeSaved: function (idx) {
      var saved = read(SAVED_KEY); saved.splice(idx, 1); write(SAVED_KEY, saved);
    },
    clear: function () { write(CART_KEY, []); TC.cart.refreshBadge(); },
    count: function () { return read(CART_KEY).reduce(function (n, i) { return n + i.qty; }, 0); },
    subtotal: function () {
      return read(CART_KEY).reduce(function (n, i) {
        var p = TC.product(i.id);
        return p ? n + p.widths[i.w].price * i.qty : n;
      }, 0);
    },
    refreshBadge: function (bump) {
      var b = TC.$('#cartBadge');
      if (!b) return;
      var n = TC.cart.count();
      b.textContent = n;
      b.classList.toggle('is-empty', n === 0);
      var link = b.closest('a');
      if (link) link.setAttribute('aria-label', 'Cart, ' + n + ' item' + (n === 1 ? '' : 's'));
      if (bump) { b.classList.add('bump'); setTimeout(function () { b.classList.remove('bump'); }, 300); }
    }
  };
  TC.cart.refreshBadge();

  /* ---------- coupon persistence (shared by cart + checkout) ---------- */
  TC.coupon = {
    get: function () {
      var code = (localStorage.getItem('tc_coupon') || '').toUpperCase();
      return TC.COUPONS && TC.COUPONS[code] ? { code: code, def: TC.COUPONS[code] } : null;
    },
    set: function (code) { localStorage.setItem('tc_coupon', code); },
    clear: function () { localStorage.removeItem('tc_coupon'); }
  };
  TC.totals = function () {
    var sub = TC.cart.subtotal();
    var c = TC.coupon.get();
    var discount = c ? Math.round(sub * c.def.amount) / 100 : 0;
    var shippable = sub - discount;
    var shipping = TC.cart.count() === 0 ? 0 : (shippable >= TC.SHIPPING.freeThreshold ? 0 : TC.SHIPPING.flatRate);
    return { subtotal: sub, discount: discount, shipping: shipping, total: shippable + shipping, coupon: c };
  };

  /* ---------- toast ---------- */
  TC.toast = function (msg, opts) {
    opts = opts || {};
    var region = TC.$('#toastRegion');
    if (!region) return;
    var t = document.createElement('div');
    t.className = 'toast' + (opts.ok ? ' toast--ok' : '');
    t.innerHTML = (opts.ok ? '<span aria-hidden="true">' + ICONS.check + '</span>' : '') + '<span>' + msg + '</span>' + (opts.link ? ' <a href="' + opts.link.href + '">' + opts.link.label + '</a>' : '');
    region.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .4s'; }, 3600);
    setTimeout(function () { t.remove(); }, 4100);
  };

  /* ---------- stars ---------- */
  TC.starsHTML = function (rating, count) {
    var out = '<span class="stars"><span class="stars__row" aria-hidden="true">';
    for (var i = 1; i <= 5; i++) {
      out += '<span style="width:14px;height:14px;display:inline-block">' + (rating >= i - 0.25 ? ICONS.star : ICONS.starHalf) + '</span>';
    }
    out += '</span><span>' + rating.toFixed(1) + (count != null ? ' (' + count + ')' : '') + '</span>';
    out += '<span class="sr-only">Rated ' + rating + ' out of 5</span></span>';
    return out;
  };

  /* ---------- product card ---------- */
  TC.productCardHTML = function (p, opts) {
    opts = opts || {};
    var from = TC.minPrice(p);
    var typeLabel = (TC.TYPES.find(function (t) { return t.key === p.type; }) || {}).label || p.type;
    return '<article class="p-card">' +
      (p.badge ? '<span class="p-card__badge' + (p.badge === 'Premium' ? ' p-card__badge--premium' : '') + '">' + p.badge + '</span>' : '') +
      '<div class="p-card__media">' +
        '<img src="' + TC.imgSrc(p.img, 600) + '" srcset="' + TC.imgSet(p.img) + '" sizes="(max-width: 479px) 92vw, (max-width: 767px) 46vw, 300px" alt="' + TC.esc(p.name) + ' — white shaker finish" loading="lazy" width="600" height="600">' +
        (opts.quickView === false ? '' : '<button class="p-card__quick" type="button" data-quickview="' + p.id + '">Quick view</button>') +
      '</div>' +
      '<div class="p-card__body">' +
        '<span class="p-card__type">' + TC.esc(typeLabel) + '</span>' +
        '<h3 class="p-card__name"><a href="product.html?p=' + p.id + '">' + TC.esc(p.name) + '</a></h3>' +
        '<p class="p-card__blurb">' + TC.esc(p.blurb) + '</p>' +
        TC.starsHTML(p.rating, p.reviews) +
        '<div class="p-card__swatches" aria-label="Available finish: White Shaker"><span class="swatch-dot is-active" style="--swatch:#F6F3EC" title="White Shaker"></span></div>' +
        '<div class="p-card__meta">' +
          '<span class="p-card__price"><small>from</small> ' + TC.money(from) + '</span>' +
          '<span class="p-card__stock">In stock</span>' +
        '</div>' +
      '</div>' +
    '</article>';
  };

  /* ---------- quick view modal ---------- */
  var qvModal;
  function ensureQuickView() {
    if (qvModal) return qvModal;
    qvModal = document.createElement('div');
    qvModal.className = 'modal'; qvModal.id = 'qvModal';
    qvModal.setAttribute('role', 'dialog'); qvModal.setAttribute('aria-modal', 'true'); qvModal.hidden = true;
    qvModal.innerHTML = '<div class="modal__scrim" data-close></div>' +
      '<div class="modal__panel"><button class="modal__close" data-close aria-label="Close quick view">' + ICONS.close + '</button><div id="qvBody"></div></div>';
    document.body.appendChild(qvModal);
    qvModal.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) TC.closeQuickView(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !qvModal.hidden) TC.closeQuickView(); });
    return qvModal;
  }
  TC.openQuickView = function (id) {
    var p = TC.product(id);
    if (!p) return;
    var m = ensureQuickView();
    var body = TC.$('#qvBody', m);
    body.innerHTML = '<div class="qv">' +
      '<div class="qv__media"><img src="' + TC.imgSrc(p.img, 600) + '" alt="' + TC.esc(p.name) + '" width="600" height="600"></div>' +
      '<div class="qv__body">' +
        '<span class="pdp__type">White Shaker</span>' +
        '<h2 id="qvTitle" style="font-size:1.6rem">' + TC.esc(p.name) + '</h2>' +
        TC.starsHTML(p.rating, p.reviews) +
        '<p class="qv__price" data-qv-price>' + TC.money(p.widths[0].price) + '</p>' +
        '<p style="color:var(--ink-2);font-size:.95rem">' + TC.esc(p.blurb) + '</p>' +
        '<p class="pdp__opt-label" style="margin-top:1.1rem"><span>Width</span></p>' +
        '<div class="qv__opts" role="group" aria-label="Width">' +
          p.widths.map(function (w, i) {
            return '<button class="opt-pill" type="button" data-w="' + i + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + w.label + '<small>' + w.sku + '</small></button>';
          }).join('') +
        '</div>' +
        '<div style="display:flex;gap:.7rem;flex-wrap:wrap">' +
          '<button class="btn btn--primary" data-qv-add style="flex:1">Add to Cart</button>' +
          '<a class="btn btn--outline" href="product.html?p=' + p.id + '">Full details</a>' +
        '</div>' +
      '</div></div>';
    m.setAttribute('aria-labelledby', 'qvTitle');
    var wIdx = 0;
    TC.$$('.opt-pill', body).forEach(function (b) {
      b.addEventListener('click', function () {
        wIdx = +b.getAttribute('data-w');
        TC.$$('.opt-pill', body).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        TC.$('[data-qv-price]', body).textContent = TC.money(p.widths[wIdx].price);
      });
    });
    TC.$('[data-qv-add]', body).addEventListener('click', function () {
      TC.cart.add(p.id, wIdx, 1);
      TC.closeQuickView();
      TC.toast(TC.esc(p.name) + ' (' + p.widths[wIdx].sku + ') added to cart.', { ok: true, link: { href: 'cart.html', label: 'View cart' } });
    });
    m.hidden = false;
    requestAnimationFrame(function () { m.classList.add('is-open'); });
    document.body.style.overflow = 'hidden';
    TC.$('.modal__close', m).focus();
  };
  TC.closeQuickView = function () {
    if (!qvModal) return;
    qvModal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(function () { qvModal.hidden = true; }, 350);
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-quickview]');
    if (b) { e.preventDefault(); TC.openQuickView(b.getAttribute('data-quickview')); }
  });

  /* ---------- accordions ---------- */
  TC.accordionHTML = function (items, openFirst) {
    return '<div class="acc">' + items.map(function (it, i) {
      var open = openFirst && i === 0;
      return '<div class="acc__item">' +
        '<h3 style="margin:0;font-family:var(--font-sans);font-size:1rem">' +
        '<button class="acc__btn" aria-expanded="' + open + '">' + TC.esc(it.q) +
        '<span class="acc__icon">' + ICONS.plus + '</span></button></h3>' +
        '<div class="acc__panel"' + (open ? ' style="height:auto"' : '') + '><div class="acc__content">' + it.a + '</div></div>' +
      '</div>';
    }).join('') + '</div>';
  };
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.acc__btn');
    if (!btn) return;
    var panel = btn.closest('.acc__item').querySelector('.acc__panel');
    var open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    if (open) {
      panel.style.height = panel.scrollHeight + 'px';
      requestAnimationFrame(function () { panel.style.height = '0px'; });
    } else {
      panel.style.height = panel.scrollHeight + 'px';
      panel.addEventListener('transitionend', function h() { panel.style.height = 'auto'; panel.removeEventListener('transitionend', h); });
    }
  });

  /* ---------- reveal on scroll ---------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  TC.watchReveals = function (root) {
    TC.$$('.reveal', root).forEach(function (el) { revealIO.observe(el); });
  };
  TC.watchReveals();

  /* ---------- newsletter (footer) ---------- */
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'newsletterForm') {
      e.preventDefault();
      TC.toast('Thanks — you’re on the list.', { ok: true });
      e.target.reset();
    }
  });
})();
