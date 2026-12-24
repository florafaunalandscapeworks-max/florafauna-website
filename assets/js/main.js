/* Flora and Fauna Landscape Works — interactions */
(function () {
  var d = document, root = d.documentElement;
  root.classList.add('js');

  // sticky header state
  var header = d.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 30); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // mobile menu
  var btn = d.querySelector('.menu-btn');
  if (btn) {
    btn.addEventListener('click', function () {
      var open = d.body.classList.toggle('menu-open');
      btn.setAttribute('aria-expanded', open);
    });
    d.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { d.body.classList.remove('menu-open'); });
    });
  }

  // reveal on scroll
  var items = d.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // falling leaves (hero + page banners)
  var leafSVG = '<svg viewBox="0 0 24 24"><path d="M4 20C4 9 11 3 21 3c0 10-6 17-15 17z" fill="currentColor"/><path d="M4 20L15 9" stroke="rgba(255,255,255,.6)" stroke-width="1.2" fill="none"/></svg>';
  var colors = ['#6f9b73', '#a9c26a', '#c9733f', '#3f8fa3', '#8cae7c'];
  d.querySelectorAll('[data-leaves]').forEach(function (host) {
    var n = parseInt(host.getAttribute('data-leaves'), 10) || 8;
    for (var i = 0; i < n; i++) {
      var l = d.createElement('div');
      l.className = 'leaf';
      l.innerHTML = leafSVG;
      l.style.left = (Math.random() * 100) + '%';
      l.style.color = colors[i % colors.length];
      l.style.width = l.style.height = (16 + Math.random() * 20) + 'px';
      l.style.animationDuration = (12 + Math.random() * 14) + 's';
      l.style.animationDelay = (-Math.random() * 20) + 's';
      host.appendChild(l);
    }
  });


  // hero slider
  (function () {
    var hs = d.querySelector('.hs'); if (!hs) return;
    var slides = hs.querySelectorAll('.hs-slide'), n = slides.length;
    var dotsBox = hs.querySelector('.hs-dots'), count = hs.querySelector('.hs-count b');
    var MS = 6500, idx = 0, timer = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    hs.style.setProperty('--hs-ms', MS + 'ms');
    var dots = [];
    for (var i = 0; i < n; i++) {
      (function (k) {
        var b = d.createElement('button');
        b.className = 'hs-dot' + (k === 0 ? ' on' : '');
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', 'Go to slide ' + (k + 1));
        b.addEventListener('click', function () { go(k, true); });
        dotsBox.appendChild(b); dots.push(b);
      })(i);
    }
    function go(k, user) {
      idx = (k + n) % n;
      slides.forEach(function (s, j) {
        s.classList.toggle('on', j === idx);
        s.setAttribute('aria-hidden', j === idx ? 'false' : 'true');
      });
      dots.forEach(function (b, j) {
        b.classList.remove('on'); void b.offsetWidth; // restart fill animation
        if (j === idx) b.classList.add('on');
        b.setAttribute('aria-selected', j === idx);
      });
      if (count) count.textContent = ('0' + (idx + 1)).slice(-2);
      if (!hs.classList.contains('paused') || user) schedule();
    }
    function schedule() {
      clearTimeout(timer);
      if (reduce) return;
      timer = setTimeout(function () { go(idx + 1); }, MS);
    }
    function pause() { hs.classList.add('paused'); clearTimeout(timer); }
    function resume() { hs.classList.remove('paused'); go(idx); }
    hs.querySelector('.hs-next').addEventListener('click', function () { go(idx + 1, true); });
    hs.querySelector('.hs-prev').addEventListener('click', function () { go(idx - 1, true); });
    hs.addEventListener('mouseenter', pause); hs.addEventListener('mouseleave', resume);
    hs.addEventListener('focusin', pause); hs.addEventListener('focusout', resume);
    d.addEventListener('visibilitychange', function () { d.hidden ? pause() : resume(); });
    d.addEventListener('keydown', function (e) {
      if (!hs.contains(d.activeElement)) return;
      if (e.key === 'ArrowRight') go(idx + 1, true);
      if (e.key === 'ArrowLeft') go(idx - 1, true);
    });
    var sx = null;
    hs.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; pause(); }, { passive: true });
    hs.addEventListener('touchend', function (e) {
      if (sx !== null) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) go(idx + (dx < 0 ? 1 : -1), true); }
      sx = null; resume();
    }, { passive: true });
    go(0);
  })();


  // parallax backgrounds (image moves slower than the page)
  (function () {
    var els = d.querySelectorAll('[data-px]');
    if (!els.length) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // browsers with scroll-driven CSS animations move the backgrounds on the compositor: no JS jitter
    if (window.CSS && CSS.supports && CSS.supports('animation-timeline: view()')) return;
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight;
      els.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2); // 1 (entering) .. -1 (leaving)
        el.style.transform = 'translate3d(0,' + (-p * 10).toFixed(2) + '%,0)';
      });
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req);
    window.__pxUpdate = update;
    update();
  })();

  // project filters
  var fb = d.querySelectorAll('.filters button');
  fb.forEach(function (b) {
    b.addEventListener('click', function () {
      fb.forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var f = b.getAttribute('data-f');
      d.querySelectorAll('.proj').forEach(function (p) {
        p.classList.toggle('hide', f !== 'all' && (p.getAttribute('data-cat') || '').split(' ').indexOf(f) === -1);
      });
    });
  });

  // contact form -> WhatsApp / email (no backend needed)
  var form = d.getElementById('contact-form');
  if (form) {
    function compose() {
      var f = new FormData(form);
      return 'Hello Flora and Fauna Landscape Works,\n\n' +
        'Name: ' + (f.get('name') || '') + '\n' +
        'Phone: ' + (f.get('phone') || '') + '\n' +
        'Email: ' + (f.get('email') || '') + '\n' +
        'Service: ' + (f.get('service') || '') + '\n\n' +
        (f.get('message') || '');
    }
    form.querySelector('[data-send="wa"]').addEventListener('click', function () {
      if (!form.reportValidity()) return;
      window.open('https://wa.me/971564306270?text=' + encodeURIComponent(compose()), '_blank', 'noopener');
    });
    form.querySelector('[data-send="mail"]').addEventListener('click', function () {
      if (!form.reportValidity()) return;
      window.location.href = 'mailto:info@florafaunalandscape.ae?subject=' +
        encodeURIComponent('Website enquiry') + '&body=' + encodeURIComponent(compose());
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
  }

  // footer year
  var y = d.getElementById('yr'); if (y) y.textContent = new Date().getFullYear();

  // count-up numbers
  (function () {
    var els = d.querySelectorAll('[data-count]');
    if (!els.length) return;
    function run(el) {
      var to = parseInt(el.getAttribute('data-count'), 10), t0 = null, dur = 1400;
      function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); }
      requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.textContent = e.getAttribute('data-count'); }); return; }
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { run(e.target); o.unobserve(e.target); } }); }, { threshold: 0.4 });
    els.forEach(function (e) { o.observe(e); });
  })();

  // tabs
  d.querySelectorAll('[data-tabs]').forEach(function (box) {
    var btns = box.querySelectorAll('[data-tab]'), panels = box.querySelectorAll('[data-panel]');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var i = b.getAttribute('data-tab');
        btns.forEach(function (x) { x.classList.toggle('on', x === b); });
        panels.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === i); });
      });
    });
  });

  // before / after sliders
  d.querySelectorAll('[data-ba]').forEach(function (box) {
    var rng = box.querySelector('.ba-range'), bef = box.querySelector('.ba-before'), hd = box.querySelector('.ba-handle');
    function set(v) { bef.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)'; hd.style.left = v + '%'; }
    rng.addEventListener('input', function () { set(+rng.value); });
    set(50);
    if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      set(96);
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return; io.disconnect();
          var t0 = null;
          (function step(t) { if (!t0) t0 = t; var p = Math.min((t - t0) / 1500, 1), v = 96 - 46 * (1 - Math.pow(1 - p, 3)); rng.value = v; set(v); if (p < 1) requestAnimationFrame(step); })(performance.now());
        });
      }, { threshold: 0.5 });
      io.observe(box);
    }
  });

  // lightbox
  (function () {
    var items = d.querySelectorAll('[data-zoom]');
    if (!items.length) return;
    var lb = d.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Image viewer');
    lb.innerHTML = '<button type="button" aria-label="Close">&times;</button><img alt="">';
    d.body.appendChild(lb);
    var im = lb.querySelector('img');
    function open(src, alt) { im.src = src; im.alt = alt || ''; lb.classList.add('on'); }
    function close() { lb.classList.remove('on'); }
    items.forEach(function (el) {
      function go() { var i = el.querySelector('img'); open(el.getAttribute('data-zoom'), i ? i.alt : ''); }
      el.addEventListener('click', go);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
    lb.addEventListener('click', function (e) { if (e.target !== im) close(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  })();
})();

/* smooth inertia scroll (Lenis) + soft page transitions */
(function () {
  var d = document, root = d.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(pointer:fine)').matches;

  // soft page fade
  if (!reduce) {
    root.classList.add('pg-in');
    window.addEventListener('pageshow', function (e) { if (e.persisted) root.classList.remove('pg-out'); });
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      if (a.target && a.target !== '_self') return;
      var u = a.getAttribute('href');
      if (!u || u.charAt(0) === '#' || /^(mailto:|tel:|https?:\/\/(?!www\.florafaunalandscape\.ae|florafaunalandscape\.ae))/i.test(u) || a.hasAttribute('download')) return;
      e.preventDefault();
      root.classList.add('pg-out');
      setTimeout(function () { window.location.href = a.href; }, 220);
    });
  }

  // inertia scroll for mouse/trackpad users only (touch stays native)
  if (reduce || !fine) return;
  var s = d.createElement('script');
  s.src = '/assets/js/lenis.min.js';
  s.onload = function () {
    if (!window.Lenis) return;
    var lenis = new Lenis({ duration: 1.1, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    root.classList.add('lenis');
    function raf(t) { lenis.raf(t); if (window.__pxUpdate) window.__pxUpdate(); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (a && a.getAttribute('href').length > 1) {
        var t = d.querySelector(a.getAttribute('href'));
        if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -80 }); }
      }
    });
    window.__lenis = lenis;
  };
  d.head.appendChild(s);
})();
