/* =========================================================================
   Temima Cabinets — multi-step quote form
   Step navigation, inline validation, draft persistence, upload preview,
   honeypot spam guard, review summary and success state.
   Submission: posts to QUOTE_ENDPOINT (wire to the CRM/email handler —
   in WordPress this is the existing Elementor form action).
   ========================================================================= */
(function () {
  'use strict';
  var TC = window.TC;
  var form = TC.$('#quoteForm');
  if (!form) return;

  var QUOTE_ENDPOINT = null; // e.g. '/wp-admin/admin-ajax.php' in production
  var DRAFT_KEY = 'tc_quote_draft';
  var current = 1, TOTAL = 5;
  var steps = TC.$$('.quote-step', form);
  var progress = TC.$$('#quoteSteps li');
  var backBtn = TC.$('#backBtn'), nextBtn = TC.$('#nextBtn');

  /* ---------- prefill from homepage mini-form (?name=&email=&phone=) ---------- */
  var qs = new URLSearchParams(location.search);
  ['name', 'email', 'phone'].forEach(function (k) {
    if (qs.get(k)) {
      var el = form.querySelector('[name="' + k + '"]');
      if (el) el.value = qs.get(k);
    }
  });

  /* ---------- draft persistence (survives step changes AND page reloads) ---------- */
  function saveDraft() {
    var data = {};
    new FormData(form).forEach(function (v, k) {
      if (k !== 'company_website') data[k] = v;
    });
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch (e) {}
  }
  function loadDraft() {
    var data;
    try { data = JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch (e) {}
    if (!data) return;
    Object.keys(data).forEach(function (k) {
      var els = form.querySelectorAll('[name="' + k + '"]');
      els.forEach(function (el) {
        if (el.type === 'radio') el.checked = el.value === data[k];
        else if (el.type !== 'file') el.value = data[k];
      });
    });
  }
  loadDraft();
  form.addEventListener('change', saveDraft);

  /* ---------- step navigation ---------- */
  function show(step) {
    current = step;
    steps.forEach(function (s) { s.hidden = +s.getAttribute('data-step') !== step; });
    progress.forEach(function (li, i) {
      li.classList.toggle('is-active', i + 1 === step);
      li.classList.toggle('is-done', i + 1 < step);
    });
    backBtn.disabled = step === 1;
    nextBtn.textContent = step === TOTAL ? 'Send My Request' : 'Continue';
    if (step === TOTAL) buildReview();
    TC.$('.quote-form-card').scrollIntoView({ behavior: TC.prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    var heading = steps[step - 1].querySelector('h2');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({ preventScroll: true }); }
  }

  /* ---------- validation ---------- */
  function setInvalid(field, invalid) {
    var wrap = field.closest('.field');
    if (!wrap) return;
    wrap.classList.toggle('field--invalid', invalid);
    var err = wrap.querySelector('.field__error');
    if (err) err.hidden = !invalid;
    field.setAttribute('aria-invalid', String(invalid));
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function validPhone(v) { return v.replace(/\D/g, '').length >= 7; }

  function validateStep(step) {
    var ok = true, firstBad = null;
    if (step === 3) {
      var b = TC.$('#budgetSel');
      var bad = !b.value;
      setInvalid(b, bad);
      if (bad) { ok = false; firstBad = b; }
    }
    if (step === 4) {
      [['#qName', function (v) { return v.trim().length >= 2; }],
       ['#qPhone', validPhone],
       ['#qEmail', validEmail]].forEach(function (pair) {
        var el = TC.$(pair[0]);
        var bad = !pair[1](el.value);
        setInvalid(el, bad);
        if (bad) { ok = false; firstBad = firstBad || el; }
      });
    }
    if (step === 5) {
      var c = TC.$('#consentChk');
      TC.$('#consentError').hidden = c.checked;
      if (!c.checked) { ok = false; firstBad = c; }
    }
    if (firstBad) firstBad.focus();
    return ok;
  }
  /* clear errors as the user types */
  form.addEventListener('input', function (e) {
    var el = e.target;
    if (el.closest('.field--invalid')) setInvalid(el, false);
    if (el.id === 'consentChk') TC.$('#consentError').hidden = true;
  });

  /* ---------- review summary ---------- */
  function val(name) {
    var el = form.querySelector('[name="' + name + '"]:checked') || form.querySelector('[name="' + name + '"]');
    return el && el.value ? el.value : '—';
  }
  function buildReview() {
    var rows = [
      ['Project', val('projectType')],
      ['Kitchen size', val('size')],
      ['Style', val('style')],
      ['Budget', val('budget')],
      ['Timeline', val('timeline')],
      ['Name', val('name')],
      ['Phone', val('phone')],
      ['Email', val('email')],
      ['Address', val('address')],
      ['Photos', files.length ? files.length + ' file' + (files.length > 1 ? 's' : '') : 'None']
    ];
    TC.$('#reviewBlock').innerHTML = rows.map(function (r) {
      return '<div class="review-block__row"><dt>' + r[0] + '</dt><dd>' + TC.esc(r[1]) + '</dd></div>';
    }).join('');
  }

  /* ---------- upload zone ---------- */
  var files = [];
  var zone = TC.$('#uploadZone'), input = TC.$('#uploadInput'), list = TC.$('#uploadList');
  function renderFiles() {
    list.innerHTML = files.map(function (f, i) {
      var thumb = f.type.indexOf('image/') === 0
        ? '<img class="upload-zone__thumb" src="' + URL.createObjectURL(f) + '" alt="">'
        : '<span class="upload-zone__thumb" style="display:grid;place-items:center;background:var(--paper-2);font-size:.6rem;font-weight:700">PDF</span>';
      return '<span style="position:relative">' + thumb +
        '<button type="button" data-rm-file="' + i + '" aria-label="Remove ' + TC.esc(f.name) + '" style="position:absolute;top:-7px;right:-7px;width:20px;height:20px;border-radius:50%;border:0;background:var(--ink);color:#fff;font-size:.65rem;line-height:1">✕</button></span>';
    }).join('');
  }
  function addFiles(fl) {
    Array.prototype.slice.call(fl).forEach(function (f) {
      if (files.length < 10 && /(jpe?g|png|pdf)$/i.test(f.name)) files.push(f);
    });
    renderFiles();
  }
  zone.addEventListener('click', function (e) { if (!e.target.closest('[data-rm-file]')) input.click(); });
  zone.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', function () { addFiles(input.files); input.value = ''; });
  ['dragenter', 'dragover'].forEach(function (ev) {
    zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.add('dragover'); });
  });
  ['dragleave', 'drop'].forEach(function (ev) {
    zone.addEventListener(ev, function (e) { e.preventDefault(); zone.classList.remove('dragover'); });
  });
  zone.addEventListener('drop', function (e) { addFiles(e.dataTransfer.files); });
  list.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm-file]');
    if (b) { files.splice(+b.getAttribute('data-rm-file'), 1); renderFiles(); }
  });

  /* ---------- submit ---------- */
  function submitQuote() {
    // honeypot: silently succeed for bots, never send
    if (TC.$('#hpField').value) { showSuccess(); return; }
    nextBtn.disabled = true;
    nextBtn.textContent = 'Sending…';
    var fd = new FormData(form);
    files.forEach(function (f, i) { fd.append('photo_' + i, f); });
    if (QUOTE_ENDPOINT) {
      fetch(QUOTE_ENDPOINT, { method: 'POST', body: fd })
        .then(function (r) { if (!r.ok) throw new Error(r.status); showSuccess(); })
        .catch(function () {
          nextBtn.disabled = false;
          nextBtn.textContent = 'Send My Request';
          TC.toast('Something went wrong sending your request — please try again or call (469) 209-6518.');
        });
    } else {
      // prototype: simulate the CRM handoff
      setTimeout(showSuccess, 900);
    }
  }
  function showSuccess() {
    steps.forEach(function (s) { s.hidden = true; });
    TC.$('#quoteNav').hidden = true;
    TC.$('#quoteSteps').style.visibility = 'hidden';
    var ok = TC.$('#quoteSuccess');
    ok.hidden = false;
    ok.querySelector('h2').setAttribute('tabindex', '-1');
    ok.querySelector('h2').focus();
    localStorage.removeItem(DRAFT_KEY);
  }

  nextBtn.addEventListener('click', function () {
    if (!validateStep(current)) return;
    if (current === TOTAL) submitQuote();
    else show(current + 1);
  });
  backBtn.addEventListener('click', function () { if (current > 1) show(current - 1); });
  form.addEventListener('submit', function (e) { e.preventDefault(); nextBtn.click(); });
})();
