/* CCAI — progressive enhancement only. All content is in the HTML; nothing here is needed to read the site. */
(function () {
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');

  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = doc.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && doc.classList.contains('nav-open')) {
        doc.classList.remove('nav-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  // Reveal on scroll
  var reveals = document.querySelectorAll('.reveal');
  if (!hasIO || reduce) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { ro.observe(el); });
  }

  window.addEventListener('beforeprint', function () { reveals.forEach(function (el) { el.classList.add('in'); }); });

  // Demo videos: load and play only while visible (saves bandwidth, respects reduced motion)
  var videos = document.querySelectorAll('video[data-lazy]');
  function load(v) {
    if (v.dataset.loaded) return;
    var s = v.querySelector('source[data-src]');
    if (s) { s.src = s.dataset.src; v.load(); }
    v.dataset.loaded = '1';
  }
  function startVideos() {
    if (!hasIO) {
    videos.forEach(function (v) { load(v); v.setAttribute('controls', ''); });
  } else {
    var vo = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          load(v);
          if (!reduce) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        } else if (!v.paused) { v.pause(); }
      });
    }, { rootMargin: '200px 0px' });
    videos.forEach(function (v) {
      if (reduce) v.setAttribute('controls', '');
      vo.observe(v);
    });
  }
  }
  // Start video loading only after the page has finished loading, so it never competes with content.
  function idle() { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(startVideos); }
  if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle);
})();
