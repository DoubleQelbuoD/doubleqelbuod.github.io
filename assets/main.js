/* Double.Q — interactions: scroll reveal, nav state, sticky header */
(function () {
  'use strict';

  var doc = document;
  var header = doc.getElementById('siteHeader');
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  var navLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav-links a[data-nav]'));
  var sections = navLinks
    .map(function (a) { return doc.getElementById(a.getAttribute('data-nav')); })
    .filter(Boolean);

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Scroll reveal ---- */
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    // Give grouped elements a small cascade delay
    reveals.forEach(function (el) {
      var siblings = el.parentElement ? Array.prototype.filter.call(el.parentElement.children, function (c) {
        return c.classList && c.classList.contains('reveal');
      }) : [el];
      var idx = siblings.indexOf(el);
      if (idx > 0) {
        el.style.transitionDelay = Math.min(idx, 5) * 80 + 'ms';
      }
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });

    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---- Sticky header + active nav ---- */
  var ticking = false;

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', y > 12);
    }

    var probe = y + (parseInt(getComputedStyle(doc.documentElement).getPropertyValue('--nav-h'), 10) || 66) + 90;
    var current = null;
    sections.forEach(function (sec) {
      if (sec.offsetTop <= probe) {
        current = sec.id;
      }
    });

    // Bottom of page: keep the last link highlighted
    if (window.innerHeight + y >= doc.documentElement.scrollHeight - 4 && sections.length) {
      current = sections[sections.length - 1].id;
    }

    navLinks.forEach(function (a) {
      var on = a.getAttribute('data-nav') === current;
      a.classList.toggle('is-active', on);
      if (on) {
        a.setAttribute('aria-current', 'true');
      } else {
        a.removeAttribute('aria-current');
      }
    });

    ticking = false;
  }

  function requestScroll() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }

  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll, { passive: true });
  onScroll();
})();
