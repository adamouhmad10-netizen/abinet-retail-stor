/* =========================================================================
   Temima Cabinets — cart page
   Renders the cart store; quantity, remove, save-for-later, coupon and
   shipping estimate. Totals logic mirrors what WooCommerce computes
   server-side in the production build.
   ========================================================================= */
(function () {
  'use strict';
  var TC = window.TC;
  var linesEl = TC.$('#cartLines');
  if (!linesEl) return;

  function lineHTML(item, idx, saved) {
    var p = TC.product(item.id);
    if (!p) return '';
    var w = p.widths[item.w];
    return '<div class="cart-line">' +
      '<a class="cart-line__media" href="product.html?p=' + p.id + '">' +
        '<img src="' + TC.imgSrc(p.img, 300) + '" alt="' + TC.esc(p.name) + '" width="300" height="300" loading="lazy">' +
      '</a>' +
      '<div>' +
        '<h3 class="cart-line__name"><a href="product.html?p=' + p.id + '">' + TC.esc(p.name) + '</a></h3>' +
        '<p class="cart-line__cfg"><span>Finish: White Shaker</span><span>Width: ' + w.label + '</span><span>SKU: ' + w.sku + '</span></p>' +
        (saved
          ? '<div class="cart-line__actions">' +
              '<button class="cart-line__link cart-line__link--save" data-move="' + idx + '">Move to cart</button>' +
              '<button class="cart-line__link" data-rm-saved="' + idx + '">Remove</button>' +
            '</div>'
          : '<div class="cart-line__actions">' +
              '<span class="qty">' +
                '<button type="button" data-dec="' + idx + '" aria-label="Decrease quantity of ' + TC.esc(p.name) + '">−</button>' +
                '<input type="number" value="' + item.qty + '" min="1" max="99" data-qty="' + idx + '" aria-label="Quantity of ' + TC.esc(p.name) + '">' +
                '<button type="button" data-inc="' + idx + '" aria-label="Increase quantity of ' + TC.esc(p.name) + '">+</button>' +
              '</span>' +
              '<button class="cart-line__link cart-line__link--save" data-save="' + idx + '">Save for later</button>' +
              '<button class="cart-line__link" data-rm="' + idx + '">Remove</button>' +
            '</div>') +
      '</div>' +
      '<div class="cart-line__right">' +
        '<span class="cart-line__price">' + TC.money(w.price * item.qty) + '</span>' +
        (item.qty > 1 ? '<span class="cart-line__each">' + TC.money(w.price) + ' each</span>' : '') +
      '</div>' +
    '</div>';
  }

  function render() {
    var items = TC.cart.items();
    var saved = TC.cart.saved();

    TC.$('#cartFull').hidden = items.length === 0;
    TC.$('#cartEmpty').hidden = items.length !== 0 || saved.length !== 0;
    if (items.length === 0 && saved.length > 0) {
      // nothing active, but keep saved list reachable
      TC.$('#cartFull').hidden = false;
    }

    linesEl.innerHTML = items.length
      ? items.map(function (it, i) { return lineHTML(it, i, false); }).join('')
      : '<p style="color:var(--ink-2);padding-block:1.5rem;border-bottom:1px solid var(--line)">No items in your cart.</p>';

    TC.$('#savedSection').hidden = saved.length === 0;
    TC.$('#savedLines').innerHTML = saved.map(function (it, i) { return lineHTML(it, i, true); }).join('');

    /* totals */
    var t = TC.totals();
    TC.$('#sumSubtotal').textContent = TC.money(t.subtotal);
    var dRow = TC.$('#sumDiscountRow');
    dRow.hidden = !t.coupon;
    if (t.coupon) {
      TC.$('#sumDiscountLabel').textContent = 'Coupon ' + t.coupon.code + ' (' + t.coupon.def.amount + '%)';
      TC.$('#sumDiscount').textContent = '−' + TC.money(t.discount);
    }
    TC.$('#sumShipping').textContent = t.shipping === 0 ? 'FREE' : TC.money(t.shipping);
    TC.$('#sumTotal').textContent = TC.money(t.total);

    /* free-shipping nudge */
    var note = TC.$('#freeShipNote'), bar = TC.$('#freeShipBar');
    var toGo = TC.SHIPPING.freeThreshold - (t.subtotal - t.discount);
    if (t.subtotal === 0) { note.hidden = true; bar.hidden = true; }
    else if (toGo > 0) {
      note.hidden = false; bar.hidden = false;
      note.innerHTML = 'Add <strong>' + TC.money(toGo) + '</strong> more for free shipping';
      bar.firstElementChild.style.width = Math.min(100, (t.subtotal - t.discount) / TC.SHIPPING.freeThreshold * 100) + '%';
    } else {
      note.hidden = false; bar.hidden = false;
      note.innerHTML = '🎉 You’ve unlocked <strong>free shipping</strong>';
      bar.firstElementChild.style.width = '100%';
    }

    /* complementary rail: things not already in the cart */
    var inCart = items.map(function (i) { return i.id; });
    var also = TC.PRODUCTS.filter(function (p) { return inCart.indexOf(p.id) === -1; }).slice(0, 4);
    TC.$('#alsoRail').innerHTML = also.map(function (p) { return TC.productCardHTML(p); }).join('');

    var coupon = TC.coupon.get();
    if (coupon) TC.$('#couponInput').value = coupon.code;
  }

  /* ---------- events (delegated) ---------- */
  document.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-inc]'))) { var i = +b.getAttribute('data-inc'); TC.cart.setQty(i, TC.cart.items()[i].qty + 1); render(); }
    else if ((b = e.target.closest('[data-dec]'))) { var i2 = +b.getAttribute('data-dec'); TC.cart.setQty(i2, TC.cart.items()[i2].qty - 1); render(); }
    else if ((b = e.target.closest('[data-rm]'))) { TC.cart.remove(+b.getAttribute('data-rm')); TC.toast('Item removed from cart.'); render(); }
    else if ((b = e.target.closest('[data-save]'))) { TC.cart.saveForLater(+b.getAttribute('data-save')); render(); }
    else if ((b = e.target.closest('[data-move]'))) { TC.cart.moveToCart(+b.getAttribute('data-move')); render(); }
    else if ((b = e.target.closest('[data-rm-saved]'))) { TC.cart.removeSaved(+b.getAttribute('data-rm-saved')); render(); }
  });
  document.addEventListener('change', function (e) {
    var inp = e.target.closest('[data-qty]');
    if (inp) { TC.cart.setQty(+inp.getAttribute('data-qty'), Math.max(1, +inp.value | 0)); render(); }
  });

  /* coupon */
  TC.$('#couponBtn').addEventListener('click', function () {
    var code = TC.$('#couponInput').value.trim().toUpperCase();
    var err = TC.$('#couponError');
    if (!code) { TC.coupon.clear(); err.hidden = true; render(); return; }
    if (TC.COUPONS[code]) {
      TC.coupon.set(code); err.hidden = true;
      TC.toast('Coupon ' + code + ' applied — ' + TC.COUPONS[code].label + '.', { ok: true });
    } else {
      err.hidden = false;
    }
    render();
  });

  render();
})();
