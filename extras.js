/* ArcHive landing page extras (Nov 28):
   how-it-works phone demo, FAQ, share link after sign-up, voice search. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SITE = 'https://archiveapp.net/';
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function store(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }

  /* ---------------------------------------------------------------- dialogs */
  var opener = null;
  function openSheet(d) {
    if (!d) return;
    opener = doc.activeElement;
    root.classList.add('sheet-open');
    if (typeof d.showModal === 'function') { if (!d.open) d.showModal(); }
    else d.setAttribute('open', '');
    d.dispatchEvent(new Event('sheet-open'));
  }
  function closeSheet(d) {
    if (!d) return;
    if (typeof d.close === 'function' && d.open) d.close();
    else { d.removeAttribute('open'); d.dispatchEvent(new Event('close')); }
  }
  $$('dialog.sheet').forEach(function (d) {
    d.addEventListener('close', function () {
      if (!$('dialog.sheet[open]')) root.classList.remove('sheet-open');
      if (opener && opener.focus && doc.contains(opener)) { try { opener.focus({ preventScroll: true }); } catch (e) {} }
      opener = null;
    });
    // a click on the dim area around the sheet closes it
    d.addEventListener('click', function (e) {
      if (e.target !== d) return;
      var r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeSheet(d);
    });
    $$('[data-sheet-close]', d).forEach(function (b) { b.addEventListener('click', function () { closeSheet(d); }); });
    $$('[data-howto-join]', d).forEach(function (b) {
      b.addEventListener('click', function () {
        closeSheet(d);
        opener = null;
        var j = $('[data-join]');
        setTimeout(function () { if (j) j.click(); }, 30);
      });
    });
  });
  // While a sheet is open, keep the page's own wheel, swipe and arrow-key navigation from moving the scene behind it.
  function openSheetEl() { return $('dialog.sheet[open]'); }
  window.addEventListener('wheel', function (e) {
    var d = openSheetEl();
    if (!d) return;
    e.stopPropagation();
    var room = d.contains(e.target) && d.scrollHeight > d.clientHeight + 1 &&
      (e.deltaY < 0 ? d.scrollTop > 0 : d.scrollTop + d.clientHeight < d.scrollHeight - 1);
    if (!room && e.cancelable) e.preventDefault();
  }, { capture: true, passive: false });
  ['touchstart', 'touchmove', 'touchend'].forEach(function (t) {
    window.addEventListener(t, function (e) { if (openSheetEl()) e.stopPropagation(); }, { capture: true, passive: true });
  });
  window.addEventListener('keydown', function (e) {
    if (openSheetEl() && /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key)) e.stopPropagation();
  }, true);
  var howto = $('[data-howto-dialog]'), faq = $('[data-faq-dialog]');
  $$('[data-howto]').forEach(function (b) { b.addEventListener('click', function () { openSheet(howto); }); });
  $$('[data-faq]').forEach(function (b) { b.addEventListener('click', function () { openSheet(faq); }); });

  /* ---------------------------------------------------------------- phone demo */
  (function () {
    var ph = howto && $('[data-phone]', howto);
    if (!ph) return;
    var steps = $$('[data-howto-step]', howto), q = $('[data-ph-q]', ph), cnt = $('[data-ph-count]', ph);
    var QUERY = 'that pasta from last week', BASE = cnt ? parseInt(cnt.textContent, 10) || 53 : 53;
    var timers = [], step = 1, playing = false;
    var FLAGS = ['is-tapshare', 'is-sheet', 'is-tapah', 'is-fly', 'is-toast', 'is-landed', 'is-results'];
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function flag(c, on) { ph.classList.toggle(c, on !== false); }
    function show(n) {
      step = n;
      ph.setAttribute('data-step', String(n));
      steps.forEach(function (b) {
        if (b.getAttribute('data-howto-step') === String(n)) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      FLAGS.forEach(function (c) { flag(c, false); });
      if (cnt) cnt.textContent = String(BASE);
      if (q) q.textContent = '';
    }
    // the end of each step, shown at once (reduced motion, or a tap on a step when motion is off)
    function settle(n) {
      show(n);
      if (n === 1) { flag('is-sheet'); flag('is-tapah'); }
      if (n === 2) { flag('is-toast'); flag('is-landed'); if (cnt) cnt.textContent = String(BASE + 1); }
      if (n === 3) { if (q) q.textContent = QUERY; flag('is-results'); }
    }
    function play(n) {
      clear();
      show(n);
      if (n === 1) {
        later(function () { flag('is-tapshare'); }, 700);
        later(function () { flag('is-tapshare', false); flag('is-sheet'); }, 1200);
        later(function () { flag('is-tapah'); }, 2300);
        later(function () { play(2); }, 3300);
      } else if (n === 2) {
        later(function () { flag('is-fly'); }, 250);
        later(function () { flag('is-toast'); flag('is-landed'); if (cnt) cnt.textContent = String(BASE + 1); }, 1000);
        later(function () { flag('is-toast', false); }, 3100);
        later(function () { play(3); }, 3700);
      } else {
        var i = 0;
        (function type() {
          if (!q) return;
          q.textContent = QUERY.slice(0, i);
          if (i++ < QUERY.length) later(type, 70);
          else later(function () { flag('is-results'); later(function () { play(1); }, 3200); }, 350);
        })();
      }
    }
    function start(n) { if (reduce) { clear(); settle(n); return; } playing = true; play(n); }
    steps.forEach(function (b) {
      b.addEventListener('click', function () { start(parseInt(b.getAttribute('data-howto-step'), 10) || 1); });
    });
    howto.addEventListener('sheet-open', function () { start(1); });
    howto.addEventListener('close', function () { clear(); playing = false; show(1); });
    doc.addEventListener('visibilitychange', function () {
      if (!howto.open) return;
      if (doc.hidden) clear(); else if (playing) play(step);
    });
    settle(1);
  })();

  /* ---------------------------------------------------------------- share link after sign-up */
  (function () {
    var forms = $$('form.waitlist');
    if (!forms.length) return;
    function codeOf(email) {
      email = String(email || '').trim().toLowerCase();
      if (!email) return '';
      var h = 0x811c9dc5;
      for (var i = 0; i < email.length; i++) { h ^= email.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
      var c = h.toString(36);
      while (c.length < 6) c = '0' + c;
      return c;
    }
    var OK = /^[a-z0-9]{4,10}$/;
    // first link wins: if someone already arrived from one friend's link, a later link doesn't replace it
    var ref = '';
    try {
      var u = new URL(location.href), r = (u.searchParams.get('ref') || '').trim().toLowerCase();
      if (r && OK.test(r) && !store('archive-ref')) store('archive-ref', r);
      if (u.searchParams.has('ref') && history.replaceState) {
        u.searchParams.delete('ref');
        history.replaceState(history.state, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash);
      }
    } catch (e) {}
    ref = store('archive-ref') || '';
    if (!OK.test(ref)) ref = '';
    function sync(f) {
      var em = $('input[type=email]', f), code = codeOf((em && em.value) || f.getAttribute('data-wl-email')), rc = $('[data-wl-code]', f), rr = $('[data-wl-ref]', f);
      if (rc) rc.value = code;
      if (rr) rr.value = ref && ref !== code ? ref : '';
      return code;
    }
    function linkFor(code) { return SITE + '?ref=' + code; }
    function copy(text) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise(function (ok, no) {
        var t = doc.createElement('textarea');
        t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        doc.body.appendChild(t); t.select();
        var done = false;
        try { done = doc.execCommand('copy'); } catch (e) {}
        t.remove();
        done ? ok() : no();
      });
    }
    forms.forEach(function (f) {
      var em = $('input[type=email]', f), box = $('[data-wl-share]', f);
      sync(f);
      if (em) em.addEventListener('input', function () { sync(f); });
      f.addEventListener('submit', function () { sync(f); }, true);
      if (!box) return;
      var nat = $('[data-share-native]', box), cp = $('[data-share-copy]', box), lead = $('.wl-share__lead', box), leadText = lead ? lead.textContent : '';
      if (nat && navigator.share) nat.hidden = false;
      function link() { return linkFor(sync(f)); }
      if (nat) nat.addEventListener('click', function () {
        navigator.share({ title: 'ArcHive', text: 'Save posts from TikTok, Instagram and X, and find any one again by describing it. Join the ArcHive waitlist:', url: link() }).catch(function () {});
      });
      if (cp) cp.addEventListener('click', function () {
        var l = link();
        copy(l).then(function () {
          cp.textContent = 'Link copied';
          setTimeout(function () { cp.textContent = 'Copy your link'; }, 2200);
        }, function () {
          if (lead) lead.textContent = 'Your link: ' + l;
        });
      });
      function check() {
        var on = f.classList.contains('is-done') && !!sync(f);
        box.hidden = !on;
        if (!on && lead) lead.textContent = leadText;
      }
      new MutationObserver(check).observe(f, { attributes: true, attributeFilter: ['class'] });
      check();
    });
  })();

  /* ---------------------------------------------------------------- voice search */
  (function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var f = $('form[data-seek]'), row = f && $('.seek__row', f), q = $('#seek-q'), out = $('[data-seek-result]');
    if (!SR || !row || !q) return;
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = 'seek__mic';
    b.setAttribute('aria-label', 'Search by voice');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    row.insertBefore(b, $('.seek__btn', row));
    var rec = null, heard = false;
    function set(on) { b.classList.toggle('is-listening', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', on ? 'Stop listening' : 'Search by voice'); }
    b.addEventListener('click', function () {
      if (rec) { try { rec.stop(); } catch (e) {} return; }
      try { rec = new SR(); } catch (e) { rec = null; return; }
      rec.lang = root.lang || 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      heard = false;
      rec.onresult = function (e) {
        var t = '';
        for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript;
        t = t.replace(/[.?!]+$/, '').slice(0, 60);
        if (!t) return;
        heard = true;
        q.value = t;
        q.dispatchEvent(new Event('input', { bubbles: true }));
      };
      rec.onerror = function (e) {
        if (!out) return;
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') out.textContent = 'Your browser has the microphone turned off for this site. You can type instead.';
        else if (e.error === 'no-speech') out.textContent = 'Didn\'t catch that. Tap the mic and try again, or type it.';
      };
      rec.onend = function () {
        rec = null;
        set(false);
        if (heard && q.value.trim()) {
          if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true }));
        }
      };
      try { rec.start(); set(true); if (out) out.textContent = 'Listening\u2026 say what you remember.'; } catch (e) { rec = null; set(false); }
    });
  })();
})();
