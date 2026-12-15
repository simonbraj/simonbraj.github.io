// Fade elements in as they scroll into view.
(function () {
  var els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(function (e) { e.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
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
