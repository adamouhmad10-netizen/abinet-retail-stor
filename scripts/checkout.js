/* =========================================================================
   Temima Cabinets — checkout
   Distraction-free guest checkout over the shared cart store. All money
   math mirrors cart.html; in production WooCommerce owns totals, tax,
   shipping and the payment gateways — this page is the UX layer only.
   ========================================================================= */
(function () {
  'use strict';
  var TC = window.TC;
  var form = TC.$('#checkoutForm');
  if (!form) return;

  /* ---------- guard: empty cart ---------- */
  function items() { return TC.cart.items(); }
  if (items().length === 0) {
    TC.$('#checkoutWrap').hidden = true;
    TC.$('#coEmpty').hidden = false;
    return;
  }

  /* ---------- summary ---------- */
  function renderSummary() {
    var t = TC.totals();
    TC.$('#coLines').innerHTML = items().map(function (it) {
      var p = TC.product(it.id);
      var w = p.widths[it.w];
      return '<div class="co-line">' +
        '<span class="co-line__media"><img src="' + TC.imgSrc(p.img, 150) + '" alt="" width="64" height="64" loading="lazy"><span class="co-line__qty" aria-hidden="true">' + it.qty + '</span></span>' +
        '<span><span class="co-line__name">' + TC.esc(p.name) + '</span><span class="co-line__cfg">' + w.label + ' · ' + w.sku + ' · Qty ' + it.qty + '</span></span>' +
        '<span class="co-line__price">' + TC.money(w.price * it.qty) + '</span>' +
      '</div>';
    }).join('');
    TC.$('#coSubtotal').textContent = TC.money(t.subtotal);
    TC.$('#coShipping').textContent = t.shipping === 0 ? 'FREE' : TC.money(t.shipping);
    var dRow = TC.$('#coDiscountRow');
    dRow.hidden = !t.coupon;
    if (t.coupon) {
      TC.$('#coDiscountLabel').textContent = 'Coupon ' + t.coupon.code;
      TC.$('#coDiscount').textContent = '−' + TC.money(t.discount);
      TC.$('#coCoupon').value = t.coupon.code;
    }
    TC.$('#coTotal').textContent = TC.money(t.total);
    TC.$('#coSummaryTotalMini').textContent = TC.money(t.total);
    TC.$('#placeOrderTotal').textContent = TC.money(t.total);
    var n = TC.cart.count();
    TC.$('#coItemCount').textContent = n + ' item' + (n === 1 ? '' : 's') + ' in your order.';
  }
  renderSummary();

  /* coupon (shares the cart's persistence) */
  TC.$('#coCouponBtn').addEventListener('click', function () {
    var code = TC.$('#coCoupon').value.trim().toUpperCase();
    var err = TC.$('#coCouponError');
    if (!code) { TC.coupon.clear(); err.hidden = true; renderSummary(); return; }
    if (TC.COUPONS[code]) { TC.coupon.set(code); err.hidden = true; TC.toast('Coupon applied.', { ok: true }); }
    else err.hidden = false;
    renderSummary();
  });

  /* mobile: collapsible summary */
  var sumToggle = TC.$('#coSummaryToggle'), sumBody = TC.$('#coSummaryBody');
  function syncSummaryCollapse() {
    if (window.matchMedia('(max-width: 1024px)').matches) {
      var open = sumToggle.getAttribute('aria-expanded') === 'true';
      sumBody.hidden = !open;
    } else {
      sumBody.hidden = false;
      sumToggle.setAttribute('aria-expanded', 'true');
    }
  }
  sumToggle.addEventListener('click', function () {
    var open = sumToggle.getAttribute('aria-expanded') === 'true';
    sumToggle.setAttribute('aria-expanded', String(!open));
    syncSummaryCollapse();
  });
  window.addEventListener('resize', syncSummaryCollapse);
  sumToggle.setAttribute('aria-expanded', 'false');
  syncSummaryCollapse();

  /* billing address toggle */
  var billSame = TC.$('#coBillingSame'), billFields = TC.$('#billingFields');
  billSame.addEventListener('change', function () { billFields.hidden = billSame.checked; });

  /* card fields visible only for card payment */
  var cardFields = TC.$('#cardFields');
  TC.$$('input[name="payMethod"]').forEach(function (r) {
    r.addEventListener('change', function () {
      cardFields.hidden = form.querySelector('input[name="payMethod"]:checked').value !== 'card';
    });
  });

  /* ---------- validation ---------- */
  function setInvalid(el, invalid) {
    var wrap = el.closest('.field');
    if (!wrap) return;
    wrap.classList.toggle('field--invalid', invalid);
    var err = wrap.querySelector('.field__error');
    if (err) err.hidden = !invalid;
    el.setAttribute('aria-invalid', String(invalid));
  }
  var validators = [
    ['#coEmail', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }],
    ['#coPhone', function (v) { return v.replace(/\D/g, '').length >= 7; }],
    ['#coFirst', function (v) { return v.trim().length >= 1; }],
    ['#coLast', function (v) { return v.trim().length >= 1; }],
    ['#coAddress', function (v) { return v.trim().length >= 4; }],
    ['#coCity', function (v) { return v.trim().length >= 2; }],
    ['#coState', function (v) { return v.trim().length >= 2; }],
    ['#coZip', function (v) { return /^\d{5}(-\d{4})?$/.test(v.trim()); }]
  ];
  var cardValidators = [
    ['#ccNum', function (v) { var d = v.replace(/\D/g, ''); return d.length >= 13 && d.length <= 19; }],
    ['#ccExp', function (v) { return /^\s*(0[1-9]|1[0-2])\s*\/?\s*\d{2}\s*$/.test(v); }],
    ['#ccCvc', function (v) { return /^\d{3,4}$/.test(v.trim()); }]
  ];
  function validate() {
    var checks = validators.slice();
    if (form.querySelector('input[name="payMethod"]:checked').value === 'card') checks = checks.concat(cardValidators);
    if (!billSame.checked) checks.push(['#coBillAddress', function (v) { return v.trim().length >= 4; }]);
    var firstBad = null;
    checks.forEach(function (c) {
      var el = TC.$(c[0]);
      var bad = !c[1](el.value);
      setInvalid(el, bad);
      if (bad && !firstBad) firstBad = el;
    });
    if (firstBad) {
      firstBad.focus();
      firstBad.scrollIntoView({ behavior: TC.prefersReducedMotion ? 'auto' : 'smooth', block: 'center' });
    }
    return !firstBad;
  }
  form.addEventListener('input', function (e) {
    if (e.target.closest('.field--invalid')) setInvalid(e.target, false);
  });

  /* ---------- place order ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    var btn = TC.$('#placeOrderBtn');
    btn.disabled = true;
    btn.textContent = 'Processing…';
    // production: WooCommerce places the order + charges the gateway here
    setTimeout(function () {
      var num = '#TC-' + String(Math.floor(10000 + Math.random() * 89999));
      TC.$('#orderNumber').textContent = num;
      TC.$('#orderEmail').textContent = TC.$('#coEmail').value;
      TC.cart.clear();
      TC.coupon.clear();
      TC.$('#checkoutWrap').hidden = true;
      var confirm = TC.$('#orderConfirm');
      confirm.hidden = false;
      window.scrollTo({ top: 0, behavior: 'auto' });
      var h = confirm.querySelector('h1');
      h.setAttribute('tabindex', '-1'); h.focus();
    }, 1100);
  });
})();
