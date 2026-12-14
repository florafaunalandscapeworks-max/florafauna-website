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

  // project filters
  var fb = d.querySelectorAll('.filters button');
  fb.forEach(function (b) {
    b.addEventListener('click', function () {
      fb.forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
      var f = b.getAttribute('data-f');
      d.querySelectorAll('.proj').forEach(function (p) {
        p.classList.toggle('hide', f !== 'all' && p.getAttribute('data-cat') !== f);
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
      window.open('https://wa.me/971524419636?text=' + encodeURIComponent(compose()), '_blank', 'noopener');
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
})();
