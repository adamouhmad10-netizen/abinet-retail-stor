/* =========================================================================
   Temima Cabinets — product detail page
   Renders one product from the catalog (?p=id). Gallery + zoom, width
   variations (mirrors WooCommerce variable products), sticky mobile ATC,
   related + recently viewed rails.
   ========================================================================= */
(function () {
  'use strict';
  var TC = window.TC;
  var root = TC.$('#pdpRoot');
  if (!root) return;

  var id = new URLSearchParams(location.search).get('p') || 'base-door-drawer';
  var p = TC.product(id) || TC.PRODUCTS[0];
  var wIdx = 0, qty = 1;

  document.title = p.name + ' — White Shaker | Temima Cabinets';
  TC.$('#crumbName').textContent = p.name;

  /* lifestyle shots shared by the collection give the gallery an editorial
     second act until per-SKU photography is supplied */
  var gallery = [
    { type: 'product', src: TC.imgSrc(p.img, 1024), thumb: TC.imgSrc(p.img, 150), alt: p.name + ' — front view, white shaker finish' },
    { type: 'photo', src: 'images/hero-kitchen-jRnB6yJa.jpg', thumb: 'images/hero-kitchen-jRnB6yJa.jpg', alt: p.name + ' shown in a full white shaker kitchen' },
    { type: 'photo', src: 'images/installation-process-i785A5Ll.jpg', thumb: 'images/installation-process-i785A5Ll.jpg', alt: 'Installation detail' },
    { type: 'photo', src: 'images/manufacturing-CMxYsOx3.jpg', thumb: 'images/manufacturing-CMxYsOx3.jpg', alt: 'Construction and manufacturing detail' }
  ];
  var gIdx = 0;

  var typeLabel = (TC.TYPES.find(function (t) { return t.key === p.type; }) || {}).label || p.type;

  /* ---------- render ---------- */
  root.innerHTML =
    '<div class="pdp__gallery">' +
      '<div class="pdp__stage" id="pdpStage" role="img" aria-label="' + TC.esc(gallery[0].alt) + '">' +
        '<img id="stageImg" src="' + gallery[0].src + '" alt="" width="1024" height="1024" fetchpriority="high">' +
        '<span class="pdp__zoom-hint" id="zoomHint">' + TC.ICONS.search + ' Click to zoom</span>' +
      '</div>' +
      '<div class="pdp__thumbs" role="group" aria-label="Product photos">' +
        gallery.map(function (g, i) {
          return '<button class="pdp__thumb' + (g.type === 'photo' ? ' pdp__thumb--photo' : '') + '" data-g="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="View photo ' + (i + 1) + ': ' + TC.esc(g.alt) + '">' +
            '<img src="' + g.thumb + '" alt="" loading="lazy" width="76" height="76"></button>';
        }).join('') +
      '</div>' +
    '</div>' +
    '<div class="pdp__info">' +
      '<p class="pdp__type">' + TC.esc(typeLabel) + ' · White Shaker</p>' +
      '<h1>' + TC.esc(p.name) + '</h1>' +
      '<div class="pdp__rating">' + TC.starsHTML(p.rating) + '<a href="#detailsTitle">' + p.reviews + ' reviews</a></div>' +
      '<p class="pdp__price" id="pdpPrice">' + TC.money(p.widths[0].price) + '</p>' +
      '<p class="pdp__price-note">SKU <span id="pdpSku">' + p.widths[0].sku + '</span> · or 4 interest-free payments of <strong id="pdpSplit">' + TC.money(p.widths[0].price / 4) + '</strong></p>' +
      '<p class="pdp__blurb">' + TC.esc(p.blurb) + '</p>' +
      '<p class="pdp__opt-label"><span>Width</span><span id="dimNote">Depth ' + p.dims.d + ' · Height ' + p.dims.h + '</span></p>' +
      '<div class="pdp__opts" role="group" aria-label="Cabinet width">' +
        p.widths.map(function (w, i) {
          return '<button class="opt-pill" type="button" data-w="' + i + '" aria-pressed="' + (i === 0) + '">' + w.label + '<small>' + w.sku + ' · ' + TC.money(w.price) + '</small></button>';
        }).join('') +
      '</div>' +
      '<p class="pdp__opt-label"><span>Quantity</span></p>' +
      '<div class="pdp__buy">' +
        '<span class="qty">' +
          '<button type="button" id="qtyMinus" aria-label="Decrease quantity">−</button>' +
          '<input type="number" id="qtyInput" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantity">' +
          '<button type="button" id="qtyPlus" aria-label="Increase quantity">+</button>' +
        '</span>' +
        '<button class="btn btn--primary btn--lg" id="addBtn">Add to Cart — <span id="addBtnPrice">' + TC.money(p.widths[0].price) + '</span></button>' +
      '</div>' +
      '<p class="pdp__quote-link">Planning a full kitchen? <a class="text-link" href="quote.html">Request a free 3D design &amp; quote</a> and save on the whole set.</p>' +
      '<div class="pdp__meta">' +
        '<div>' + TC.ICONS.truck + '<span><strong>' + TC.LEAD_TIME + '</strong> — free shipping on orders $1,999+</span></div>' +
        '<div>' + TC.ICONS.shield + '<span><strong>Lifetime warranty</strong> on construction &amp; hardware</span></div>' +
        '<div>' + TC.ICONS.ruler + '<span><strong>Free 3D design</strong> — send your measurements, we do the rest</span></div>' +
      '</div>' +
    '</div>';

  /* ---------- gallery ---------- */
  var stage = TC.$('#pdpStage'), stageImg = TC.$('#stageImg');
  function setPhoto(i) {
    gIdx = i;
    var g = gallery[i];
    stage.classList.remove('is-zoom');
    stage.classList.toggle('pdp__stage--photo', g.type === 'photo');
    stageImg.src = g.src;
    stage.setAttribute('aria-label', g.alt);
    TC.$$('.pdp__thumb').forEach(function (t, ti) { t.setAttribute('aria-pressed', String(ti === i)); });
  }
  TC.$$('.pdp__thumb').forEach(function (t) {
    t.addEventListener('click', function () { setPhoto(+t.getAttribute('data-g')); });
  });
  /* zoom: click to toggle, cursor position steers the magnified area */
  stage.addEventListener('click', function () {
    stage.classList.toggle('is-zoom');
    TC.$('#zoomHint').textContent = stage.classList.contains('is-zoom') ? ' Click to close' : ' Click to zoom';
  });
  stage.addEventListener('mousemove', function (e) {
    if (!stage.classList.contains('is-zoom')) return;
    var r = stage.getBoundingClientRect();
    stageImg.style.transformOrigin =
      ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
  });

  /* ---------- variation + qty ---------- */
  function refreshPrice() {
    var w = p.widths[wIdx];
    TC.$('#pdpPrice').textContent = TC.money(w.price);
    TC.$('#pdpSku').textContent = w.sku;
    TC.$('#pdpSplit').textContent = TC.money(Math.round(w.price / 4 * 100) / 100);
    TC.$('#addBtnPrice').textContent = TC.money(w.price * qty);
    TC.$('#stickyPrice').textContent = TC.money(w.price * qty);
    TC.$('#stickyName').textContent = p.name + ' · ' + w.label;
  }
  TC.$$('.opt-pill', root).forEach(function (b) {
    b.addEventListener('click', function () {
      wIdx = +b.getAttribute('data-w');
      TC.$$('.opt-pill', root).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      refreshPrice();
    });
  });
  var qtyInput = TC.$('#qtyInput');
  function setQty(n) {
    qty = Math.max(1, Math.min(99, n | 0 || 1));
    qtyInput.value = qty;
    refreshPrice();
  }
  TC.$('#qtyMinus').addEventListener('click', function () { setQty(qty - 1); });
  TC.$('#qtyPlus').addEventListener('click', function () { setQty(qty + 1); });
  qtyInput.addEventListener('change', function () { setQty(+qtyInput.value); });

  function addToCart() {
    TC.cart.add(p.id, wIdx, qty);
    TC.toast(p.name + ' (' + p.widths[wIdx].sku + ') ×' + qty + ' added to cart.', { ok: true, link: { href: 'cart.html', label: 'View cart' } });
  }
  TC.$('#addBtn').addEventListener('click', addToCart);
  TC.$('#stickyAdd').addEventListener('click', addToCart);
  refreshPrice();

  /* sticky bar appears once the main buy button scrolls out of view (mobile) */
  var stickybar = TC.$('#pdpStickybar');
  var buyIO = new IntersectionObserver(function (entries) {
    stickybar.classList.toggle('is-visible', !entries[0].isIntersecting);
  }, { threshold: 0 });
  buyIO.observe(TC.$('#addBtn'));

  /* ---------- accordions ---------- */
  TC.$('#pdpAccordions').innerHTML = TC.accordionHTML([
    { q: 'Description', a: '<p>' + TC.esc(p.blurb) + ' Part of our signature White Shaker collection: a solid maple five-piece door over a ½&quot; furniture-grade plywood box, finished in a durable multi-step paint.</p><ul>' + p.features.map(function (f) { return '<li>' + TC.esc(f) + '</li>'; }).join('') + '</ul>' },
    { q: 'Specifications', a: '<ul>' +
        '<li>Available widths: ' + p.widths.map(function (w) { return w.label + ' (' + w.sku + ')'; }).join(', ') + '</li>' +
        '<li>Depth: ' + p.dims.d + ' · Height: ' + p.dims.h + '</li>' +
        '<li>Box: ½&quot; CARB2-certified plywood, UV-coated natural interior</li>' +
        '<li>Door &amp; frame: solid maple, multi-step painted finish</li>' +
        '<li>Hardware: concealed 6-way adjustable soft-close hinges</li></ul>' },
    { q: 'Materials & care', a: '<p>Wipe with a soft, damp cloth and mild soap — no abrasive cleaners or solvents. The painted finish is moisture-resistant and touch-up kits are available for the life of your kitchen.</p>' },
    { q: 'Assembly & installation', a: '<p>Ships flat-packed with cam-lock joinery, pre-drilled shelf holes and illustrated instructions. Typical assembly time is 15–25 minutes per cabinet with a screwdriver. Professional installation guides are included, and our support team is a phone call away: (469) 209-6518.</p>' },
    { q: 'Shipping & returns', a: '<p>' + TC.LEAD_TIME + ' via freight, curbside. Free shipping on orders of $1,999 or more; otherwise a flat $149. Unopened cabinets can be returned within 30 days — see our <a href="pages/page.html">Refund &amp; Return Policy</a>.</p>' },
    { q: 'FAQ', a: '<ul><li><strong>Are the doors real wood?</strong> Yes — solid maple frames and doors on every cabinet.</li><li><strong>Can I order samples?</strong> Yes, request a free sample door with your <a href="quote.html">free quote</a>.</li><li><strong>Do you help with layout?</strong> Our designers produce a free 3D plan within 24 hours.</li></ul>' }
  ], true);

  /* ---------- related products ---------- */
  var related = TC.PRODUCTS.filter(function (x) { return x.id !== p.id && x.type === p.type; });
  TC.PRODUCTS.forEach(function (x) {
    if (related.length < 4 && x.id !== p.id && related.indexOf(x) === -1) related.push(x);
  });
  TC.$('#relatedRail').innerHTML = related.slice(0, 4).map(function (x) { return TC.productCardHTML(x); }).join('');

  /* ---------- recently viewed (localStorage) ---------- */
  var RV_KEY = 'tc_recent';
  var recent = [];
  try { recent = JSON.parse(localStorage.getItem(RV_KEY)) || []; } catch (e) {}
  var show = recent.filter(function (rid) { return rid !== p.id && TC.product(rid); });
  if (show.length) {
    TC.$('#recentSection').hidden = false;
    TC.$('#recentRail').innerHTML = show.slice(0, 4).map(function (rid) { return TC.productCardHTML(TC.product(rid)); }).join('');
  }
  recent = [p.id].concat(show).slice(0, 8);
  localStorage.setItem(RV_KEY, JSON.stringify(recent));

  TC.watchReveals();
})();
