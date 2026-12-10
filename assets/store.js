// JurassicAudio store: renders products from catalog.json (the same file JurassicAudio Connect reads).
(function () {
  var yen = function (v) { return '¥' + Number(v).toLocaleString('ja-JP'); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var onSale = function (p) { return p.salePrice > 0 && p.salePrice < p.price; };
  var priceHtml = function (p) {
    if (!p.licensed || !p.price) return '<span class="price free">FREE</span>';
    if (onSale(p)) return '<span class="price"><s>' + yen(p.price) + '</s><b>' + yen(p.salePrice) + '</b></span>';
    return '<span class="price"><b>' + yen(p.price) + '</b></span>';
  };
  // Not purchasable until the installers are out (available !== false).
  // Add ?preview to the URL to try the real buy/download buttons before launch.
  var preview = /[?&]preview\b/.test(location.search);
  var isAvailable = function (p) { return preview || p.available !== false; };
  var buyUrl = function (p) { return p.payhip && isAvailable(p) ? 'https://payhip.com/b/' + p.payhip : ''; };

  function wirePayhip(products) {
    if (!products.some(function (p) { return buyUrl(p); })) return;
    if (document.querySelector('script[src*="payhip.com/payhip.js"]')) return;
    var s = document.createElement('script');
    s.src = 'https://payhip.com/payhip.js';
    document.head.appendChild(s);
  }

  // Buy buttons anywhere on the page: <a class="js-buy" data-product="hozone">
  function wireBuyButtons(byId) {
    document.querySelectorAll('.js-buy').forEach(function (a) {
      var p = byId[a.dataset.product];
      var url = p && buyUrl(p);
      if (url) {
        a.href = url;
        a.classList.add('payhip-buy-button');
        a.setAttribute('data-theme', 'none');
        a.setAttribute('data-product', p.payhip);
      } else {
        a.textContent = '近日発売';
        a.classList.add('is-soon');
        a.removeAttribute('href');
      }
    });
    document.querySelectorAll('.js-price').forEach(function (el) {
      var p = byId[el.dataset.product];
      if (p) el.innerHTML = priceHtml(p);
    });
    document.querySelectorAll('.js-sale-note').forEach(function (el) {
      var p = byId[el.dataset.product];
      if (p && onSale(p)) { el.textContent = p.saleLabel || 'セール中'; el.hidden = false; }
    });
  }

  function card(p, cats) {
    var badges = (p.badges || []).slice();
    if (onSale(p) && badges.indexOf('SALE') < 0) badges.unshift('SALE');
    var cat = (cats.filter(function (c) { return c.id === p.type; })[0] || {}).name || p.type;
    return '<a class="pcard metal rv" href="' + esc(p.page || '#') + '" data-type="' + esc(p.type) + '">' +
      '<i class="screw tl"></i><i class="screw tr"></i>' +
      '<div class="pimg"><img loading="lazy" src="' + esc(p.image) + '" alt="' + esc(p.name) + ' の画面">' +
      (badges.length ? '<div class="badges">' + badges.map(function (b) { return '<span class="badge ' + (b === 'SALE' ? 'sale' : '') + '">' + esc(b) + '</span>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="pbody"><div class="pmeta"><span>' + esc(cat) + '</span>' + (p.formats ? '<span>' + esc(p.formats) + '</span>' : '') + '</div>' +
      '<h3 class="en">' + esc(p.name.toUpperCase()) + '</h3>' +
      '<p>' + esc(p.tagline) + '</p>' +
      '<div class="pfoot">' + priceHtml(p) + '<span class="more">詳しく →</span></div></div></a>';
  }

  function renderGrid(cat) {
    var grid = document.getElementById('grid');
    if (!grid) return;
    var list = cat.products.filter(function (p) { return !grid.dataset.filter || grid.dataset.filter === 'all' || p.type === grid.dataset.filter; });
    grid.innerHTML = list.map(function (p) { return card(p, cat.categories || []); }).join('') +
      '<div class="pcard soon-card"><span>MORE TOOLS<br>COMING SOON</span></div>';
    requestAnimationFrame(function () { grid.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); }); });
  }

  function renderChips(cat) {
    var chips = document.getElementById('chips');
    if (!chips) return;
    var used = (cat.categories || []).filter(function (c) { return cat.products.some(function (p) { return p.type === c.id; }); });
    var all = [{ id: 'all', name: 'すべて' }].concat(used);
    chips.innerHTML = all.map(function (c, i) { return '<button class="chip' + (i === 0 ? ' on' : '') + '" data-id="' + esc(c.id) + '">' + esc(c.name) + '</button>'; }).join('');
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('.chip');
      if (!b) return;
      chips.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x === b); });
      document.getElementById('grid').dataset.filter = b.dataset.id;
      renderGrid(cat);
    });
  }

  function renderSaleBanner(cat) {
    var el = document.getElementById('sale');
    if (!el) return;
    var sale = cat.products.filter(onSale);
    if (!sale.length) return;
    var p = sale[0];
    var off = Math.round((1 - p.salePrice / p.price) * 100);
    el.innerHTML = '<div class="wrap"><span class="sale-tag">SALE ' + off + '% OFF</span>' +
      '<span>' + esc(p.saleLabel || (p.name + ' がセール中')) + '：<s>' + yen(p.price) + '</s> → <b>' + yen(p.salePrice) + '</b></span>' +
      '<a href="' + esc(p.page) + '#buy">今すぐ見る →</a></div>';
    el.hidden = false;
  }

  // Download buttons stay disabled ("準備中") until the installers are on the
  // Releases page: set "available": true in catalog.json once they are.
  function soon(a, label) {
    a.innerHTML = label;
    a.classList.add('is-soon');
    a.removeAttribute('href');
  }

  function wireDownloads(byId) {
    document.querySelectorAll('.js-dl').forEach(function (a) {
      var p = byId[a.dataset.product];
      if (!p) return;
      if (!isAvailable(p)) { soon(a, '準備中 <small>まもなく公開</small>'); return; }
      var url = (p.downloads || {})[a.dataset.os];
      if (url) a.href = url;
    });
  }

  function connectLinks(cat) {
    var c = cat.connect || {};
    if (!isAvailable(c)) {
      document.querySelectorAll('.js-connect').forEach(function (a) { soon(a, '準備中 <small>まもなく公開</small>'); });
      var a0 = document.getElementById('connect-auto');
      if (a0) soon(a0, '<span class="label">まもなく公開</span>');
      document.querySelectorAll('.js-connect-version').forEach(function (el) { if (c.version) el.textContent = c.version; });
      return;
    }
    document.querySelectorAll('.js-connect').forEach(function (a) {
      var url = (c.downloads || {})[a.dataset.os];
      if (url) a.href = url;
    });
    var auto = document.getElementById('connect-auto');
    if (auto && c.downloads) {
      var ua = navigator.userAgent || '';
      var mac = /Macintosh|Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua);
      var win = /Windows/.test(ua);
      if (mac || win) {
        auto.href = c.downloads[mac ? 'mac' : 'windows'];
        auto.querySelector('.label').textContent = (mac ? 'Mac' : 'Windows') + ' 版をダウンロード';
      }
    }
    document.querySelectorAll('.js-connect-version').forEach(function (el) { if (c.version) el.textContent = c.version; });
  }

  fetch('catalog.json', { cache: 'no-cache' })
    .then(function (r) { return r.json(); })
    .then(function (cat) {
      var byId = {};
      cat.products.forEach(function (p) { byId[p.id] = p; });
      renderChips(cat);
      renderGrid(cat);
      renderSaleBanner(cat);
      connectLinks(cat);
      wireDownloads(byId);
      wireBuyButtons(byId);
      wirePayhip(cat.products);
    })
    .catch(function () {
      document.querySelectorAll('.js-buy').forEach(function (a) { a.textContent = '近日発売'; a.classList.add('is-soon'); a.removeAttribute('href'); });
    });
})();
