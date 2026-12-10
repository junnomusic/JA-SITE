// Fade sections in as they scroll into view.
(function () {
  var items = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
})();

// Checkout link. Paste the Lemon Squeezy checkout URL here once the product exists.
var HOZONE_BUY_URL = '';

(function () {
  document.querySelectorAll('.js-buy').forEach(function (a) {
    if (HOZONE_BUY_URL) {
      a.href = HOZONE_BUY_URL;
      a.target = '_blank';
      a.rel = 'noopener';
    } else {
      a.textContent = '近日発売';
      a.classList.add('is-soon');
      a.removeAttribute('href');
    }
  });
})();
