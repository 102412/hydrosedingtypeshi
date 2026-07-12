(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Hero: scroll-linked yard transformation ---- */
  var hero = document.getElementById('hero');
  var yardAfter = document.querySelector('.yard--after');
  var mowerMarker = document.getElementById('mowerMarker');

  function updateHero() {
    if (!hero || reduceMotion) return;
    var rect = hero.getBoundingClientRect();
    var vh = window.innerHeight;
    // progress: 0 when hero top is at viewport top, 1 when hero bottom nears viewport top
    var total = rect.height - vh * 0.4;
    var scrolled = -rect.top;
    var progress = total > 0 ? scrolled / total : 0;
    progress = Math.max(0, Math.min(1, progress));

    var revealPct = 100 - progress * 100; // 100 -> 0
    yardAfter.style.clipPath = 'inset(0 ' + revealPct + '% 0 0)';
    mowerMarker.style.left = progress * 100 + '%';
  }

  var ticking = false;
  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateHero();
        toggleCallBar();
        ticking = false;
      });
      ticking = true;
    }
  }

  /* ---- Mow divider: trigger once when it enters view ---- */
  var mowDivider = document.getElementById('mowDivider');
  if (mowDivider && 'IntersectionObserver' in window) {
    var dividerObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          mowDivider.classList.add('is-active');
          dividerObserver.unobserve(mowDivider);
        }
      });
    }, { threshold: 0.4 });
    dividerObserver.observe(mowDivider);
  } else if (mowDivider) {
    mowDivider.classList.add('is-active');
  }

  /* ---- Generic reveal-on-scroll ---- */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.2 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---- Mobile sticky call bar ---- */
  var callBar = document.getElementById('callBar');
  function toggleCallBar() {
    if (!callBar || !hero) return;
    var heroBottom = hero.getBoundingClientRect().bottom;
    if (heroBottom < 0) {
      callBar.classList.add('is-visible');
    } else {
      callBar.classList.remove('is-visible');
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () {
    if (!reduceMotion) updateHero();
  });

  updateHero();
  toggleCallBar();
})();
