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

// Point the main download button at the visitor's OS.
(function () {
  var btn = document.getElementById('dl-auto');
  if (!btn) return;
  var ua = navigator.userAgent || '';
  var mac = /Macintosh|Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua);
  var win = /Windows/.test(ua);
  if (mac) {
    btn.href = btn.dataset.mac;
    btn.querySelector('.label').textContent = 'Mac版をダウンロード';
  } else if (win) {
    btn.href = btn.dataset.win;
    btn.querySelector('.label').textContent = 'Windows版をダウンロード';
  }
})();
