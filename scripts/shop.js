/* =========================================================================
   Temima Cabinets — category page
   Client-side filtering/sorting over the catalog (stand-in for WooCommerce
   archive queries). URL params: ?type=base,wall  ?q=search  ?sort=…
   ========================================================================= */
(function () {
  'use strict';
  var TC = window.TC;

  var grid = TC.$('#productGrid');
  if (!grid) return;

  /* ---------- state ---------- */
  var params = new URLSearchParams(location.search);
  var state = {
    types: (params.get('type') || '').split(',').filter(Boolean),
    widths: [],           // ranges: '9-12' | '15-21' | '24-36'
    price: [],            // '0-200' | '200-400' | '400-999'
    q: (params.get('q') || '').trim().toLowerCase(),
    sort: params.get('sort') || 'featured'
  };

  var WIDTH_BUCKETS = [
    { key: '9-12',  label: '9–12" wide' },
    { key: '15-21', label: '15–21" wide' },
    { key: '24-36', label: '24–36" wide' }
  ];
  var PRICE_BUCKETS = [
    { key: '0-200',   label: 'Under $200' },
    { key: '200-400', label: '$200 – $400' },
    { key: '400-999', label: '$400 +' }
  ];

  function widthInches(w) { return parseInt(w.label, 10); }
  function inBucket(n, key) {
    var p = key.split('-');
    return n >= +p[0] && n <= +p[1];
  }

  /* ---------- filtering ---------- */
  function matches(p) {
    if (state.types.length && state.types.indexOf(p.type) === -1) return false;
    if (state.widths.length) {
      var ok = p.widths.some(function (w) {
        return state.widths.some(function (b) { return inBucket(widthInches(w), b); });
      });
      if (!ok) return false;
    }
    if (state.price.length) {
      var min = TC.minPrice(p);
      if (!state.price.some(function (b) { return inBucket(min, b); })) return false;
    }
    if (state.q) {
      var hay = (p.name + ' ' + p.blurb + ' ' + p.widths.map(function (w) { return w.sku; }).join(' ')).toLowerCase();
      if (hay.indexOf(state.q) === -1) return false;
    }
    return true;
  }

  function sorted(list) {
    var s = list.slice();
    switch (state.sort) {
      case 'price-asc':  s.sort(function (a, b) { return TC.minPrice(a) - TC.minPrice(b); }); break;
      case 'price-desc': s.sort(function (a, b) { return TC.minPrice(b) - TC.minPrice(a); }); break;
      case 'rating':     s.sort(function (a, b) { return b.rating - a.rating; }); break;
      case 'name':       s.sort(function (a, b) { return a.name.localeCompare(b.name); }); break;
      default:           s.sort(function (a, b) { return (b.badge ? 1 : 0) - (a.badge ? 1 : 0); });
    }
    return s;
  }

  /* ---------- filters UI (rendered once, cloned into the mobile drawer) ---------- */
  function countFor(kind, key) {
    return TC.PRODUCTS.filter(function (p) {
      if (kind === 'type') return p.type === key;
      if (kind === 'width') return p.widths.some(function (w) { return inBucket(widthInches(w), key); });
      return inBucket(TC.minPrice(p), key);
    }).length;
  }

  function filtersHTML() {
    function group(title, kind, opts) {
      return '<div class="filters__group">' +
        '<p class="filters__title" style="margin:0">' + title + '</p>' +
        '<div class="filters__options">' +
        opts.map(function (o) {
          var checked = state[kind + 's'] ? state[kind + 's'].indexOf(o.key) !== -1 : false;
          return '<label class="check"><input type="checkbox" data-kind="' + kind + '" value="' + o.key + '"' + (checked ? ' checked' : '') + '> ' +
            o.label + '<span class="count">' + countFor(kind, o.key) + '</span></label>';
        }).join('') +
        '</div></div>';
    }
    return group('Cabinet Type', 'type', TC.TYPES.map(function (t) { return { key: t.key, label: t.label }; })) +
      group('Width', 'width', WIDTH_BUCKETS) +
      group('Price', 'price', PRICE_BUCKETS) +
      '<div class="filters__group" style="border-bottom:0">' +
        '<p class="filters__title" style="margin:0">Finish</p>' +
        '<div class="filters__options"><label class="check"><input type="checkbox" checked disabled> White Shaker<span class="count">' + TC.PRODUCTS.length + '</span></label>' +
        '<span class="field__hint">More finishes coming soon — ask about custom orders.</span></div>' +
      '</div>' +
      '<button class="btn btn--outline btn--sm filters__clear" data-clear>Clear all</button>';
  }

  function renderFilters() {
    var html = filtersHTML();
    TC.$('#filtersBody').innerHTML = html;
    TC.$('#filtersBodyMobile').innerHTML = html;
  }

  /* ---------- chips ---------- */
  function chipsHTML() {
    var chips = [];
    state.types.forEach(function (t) {
      var lbl = (TC.TYPES.find(function (x) { return x.key === t; }) || {}).label || t;
      chips.push({ kind: 'type', key: t, label: lbl });
    });
    state.widths.forEach(function (w) {
      chips.push({ kind: 'width', key: w, label: WIDTH_BUCKETS.find(function (x) { return x.key === w; }).label });
    });
    state.price.forEach(function (p) {
      chips.push({ kind: 'price', key: p, label: PRICE_BUCKETS.find(function (x) { return x.key === p; }).label });
    });
    if (state.q) chips.push({ kind: 'q', key: state.q, label: 'Search: “' + TC.esc(state.q) + '”' });
    return chips.map(function (c) {
      return '<span class="chip">' + c.label +
        '<button type="button" data-chip-kind="' + c.kind + '" data-chip-key="' + TC.esc(c.key) + '" aria-label="Remove filter ' + TC.esc(c.label) + '">✕</button></span>';
    }).join('');
  }

  /* ---------- render ---------- */
  var firstRender = true;
  function render() {
    var list = sorted(TC.PRODUCTS.filter(matches));
    var count = TC.$('#resultCount');

    // brief skeleton state so filtering feels responsive, not jarring
    if (!firstRender) {
      grid.innerHTML = new Array(6).fill('<div class="skeleton" style="aspect-ratio:1/1.42"></div>').join('');
    }
    firstRender = false;

    setTimeout(function () {
      grid.innerHTML = list.map(function (p) { return TC.productCardHTML(p); }).join('');
      TC.$('#emptyState').hidden = list.length > 0;
      grid.hidden = list.length === 0;
      count.innerHTML = 'Showing <strong>' + list.length + '</strong> of ' + TC.PRODUCTS.length + ' cabinets';
      var n = state.types.length + state.widths.length + state.price.length;
      TC.$('#filterCountBadge').textContent = n ? '(' + n + ')' : '';
      TC.$('#activeChips').innerHTML = chipsHTML();
    }, 120);
  }

  /* ---------- events ---------- */
  document.addEventListener('change', function (e) {
    var cb = e.target.closest('input[data-kind]');
    if (!cb) return;
    var key = cb.getAttribute('data-kind') + 's';
    var arr = state[key];
    if (cb.checked) { if (arr.indexOf(cb.value) === -1) arr.push(cb.value); }
    else arr.splice(arr.indexOf(cb.value), 1);
    // keep the two filter panels (desktop + drawer) in sync
    TC.$$('input[data-kind="' + cb.getAttribute('data-kind') + '"][value="' + cb.value + '"]').forEach(function (x) { x.checked = cb.checked; });
    render();
  });

  document.addEventListener('click', function (e) {
    var chip = e.target.closest('[data-chip-kind]');
    if (chip) {
      var kind = chip.getAttribute('data-chip-kind'), key = chip.getAttribute('data-chip-key');
      if (kind === 'q') state.q = '';
      else {
        var arr = state[kind + 's'];
        arr.splice(arr.indexOf(key), 1);
      }
      renderFilters(); render();
    }
    if (e.target.closest('[data-clear]') || e.target.id === 'emptyClear' || e.target.id === 'drawerClear') {
      state.types = []; state.widths = []; state.price = []; state.q = '';
      renderFilters(); render();
    }
  });

  TC.$('#sortSel').value = state.sort;
  TC.$('#sortSel').addEventListener('change', function () { state.sort = this.value; render(); });

  /* grid / list toggle */
  var vg = TC.$('#viewGrid'), vl = TC.$('#viewList');
  function setView(list) {
    grid.classList.toggle('is-list', list);
    vg.setAttribute('aria-pressed', String(!list));
    vl.setAttribute('aria-pressed', String(list));
  }
  vg.addEventListener('click', function () { setView(false); });
  vl.addEventListener('click', function () { setView(true); });

  /* mobile filter drawer */
  var drawer = TC.$('#filterDrawer'), openBtn = TC.$('#filtersOpenBtn');
  function setDrawer(open) {
    if (open) { drawer.hidden = false; requestAnimationFrame(function () { drawer.classList.add('is-open'); }); }
    else { drawer.classList.remove('is-open'); setTimeout(function () { drawer.hidden = true; }, 450); }
    openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  openBtn.addEventListener('click', function () { setDrawer(true); });
  TC.$$('[data-close]', drawer).forEach(function (el) { el.addEventListener('click', function () { setDrawer(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('is-open')) setDrawer(false); });

  /* ---------- init ---------- */
  renderFilters();
  render();
})();
