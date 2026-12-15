// Fade elements in as they scroll into view.
(function () {
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(function (e) { e.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); setTimeout(function (t) { t.classList.add('done'); }, 1300, en.target); }
    });
  }, { threshold: 0.12 });
  els.forEach(function (e, i) {
    e.style.transitionDelay = (i % 4) * 70 + 'ms';
    io.observe(e);
  });
})();

// Glass card: cursor-following highlight and gentle tilt.
(function () {
  var g = document.getElementById('glass');
  if (!g || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = g.parentElement;
  hero.addEventListener('mousemove', function (e) {
    var r = g.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    g.style.setProperty('--mx', (x * 100) + '%');
    g.style.setProperty('--my', (y * 100) + '%');
    g.style.transform = 'perspective(1100px) rotateY(' + ((x - .5) * 6) + 'deg) rotateX(' + ((.5 - y) * 6) + 'deg)';
  });
  hero.addEventListener('mouseleave', function () { g.style.transform = ''; });
})();

// ===== Scroll experience =====
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = document.getElementById('progress'), nav = document.getElementById('nav');
  var hero = document.getElementById('top'), glass = document.getElementById('glass');
  var orbs = document.querySelectorAll('.aurora i');

  // scrubbed words in the About lead
  var lead = document.querySelector('.lead.scrub'), words = [];
  if (lead) {
    var txt = lead.textContent.trim().split(/\s+/);
    lead.textContent = '';
    txt.forEach(function (w) {
      var s = document.createElement('span'); s.className = 'w'; s.textContent = w + ' ';
      lead.appendChild(s); words.push(s);
    });
  }

  function frame() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    if (nav) nav.classList.toggle('scrolled', y > 10);
    if (!reduce && hero && glass) {
      if (y < 2) {
        glass.style.opacity = ''; hero.style.transform = '';
        if (!glass.matches(':hover')) glass.style.transform = '';
        orbs.forEach(function (o) { o.style.translate = ''; });
      } else {
        var p = Math.min(1, y / (hero.offsetHeight * .7));
        glass.style.opacity = String(1 - p * .9);
        hero.style.transform = 'translateY(' + (y * .12) + 'px)';
        if (!glass.matches(':hover')) glass.style.transform = 'scale(' + (1 - p * .08) + ')';
        orbs.forEach(function (o, i) { o.style.translate = '0 ' + (y * (.12 + i * .08)) + 'px'; });
      }
    }
    if (words.length) {
      var r = lead.getBoundingClientRect(), vh = window.innerHeight;
      var prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (vh * .5 + r.height)));
      var n = Math.round(prog * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { frame(); ticking = false; }); }
  }, { passive: true });
  frame();

  // count-up stats
  var stats = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, m = el.getAttribute('data-count').match(/^(\D*)(\d+)(.*)$/);
        if (!m) return;
        var to = +m[2], t0 = performance.now();
        (function tick(t) {
          var k = Math.min(1, (t - t0) / 1400), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
          el.textContent = m[1] + v + m[3];
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, { threshold: .6 });
    stats.forEach(function (s) { io.observe(s); });
  }

  // cursor glow on glass cards
  document.addEventListener('mousemove', function (e) {
    var c = e.target.closest && e.target.closest('.card, .award, .skillcard, .stat');
    if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });

  // latest Medium posts (falls back to the static card if the feed is unavailable)
  var posts = document.getElementById('posts');
  if (posts) {
    fetch('https://api.rss2json.com/v1/api.json?rss_url=' + encodeURIComponent('https://medium.com/feed/@simonbraj'))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d.items || !d.items.length) return;
        posts.textContent = '';
        d.items.slice(0, 3).forEach(function (it) {
          var a = document.createElement('a'); a.className = 'card in'; a.href = it.link;
          var h = document.createElement('h3'); h.textContent = it.title;
          var p = document.createElement('p'); p.textContent = new Date(it.pubDate.replace(' ', 'T') + 'Z').toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
          var m = document.createElement('span'); m.className = 'more'; m.textContent = 'Read on Medium \u203A';
          a.appendChild(h); a.appendChild(p); a.appendChild(m); posts.appendChild(a);
        });
      }).catch(function () {});
  }
})();
