/* piclabs prompts library - filter, search, copy. No dependencies, no network calls beyond the JSON. */
(function () {
  var L = (window.PL_PROMPTS && window.PL_PROMPTS.labels) || {};
  var AR = !!(window.PL_PROMPTS && window.PL_PROMPTS.ar);
  var grid = document.getElementById('pgrid');
  var box = document.getElementById('pq');
  var chips = document.getElementById('chips');
  var countEl = document.getElementById('pcount');
  var moreBtn = document.getElementById('more');
  var emptyEl = document.getElementById('pempty');
  if (!grid) return;

  var ICONS = {
    pen: 'M4 20h4l10-10-4-4L4 16v4z', image: 'M4 5h16v14H4zM8 11l3 3 3-4 4 5H6z',
    layout: 'M4 5h16v4H4zM4 12h7v7H4zM13 12h7v7h-7z', play: 'M8 5l11 7-11 7z',
    share: 'M14 4l6 6-6 6v-4H9a4 4 0 0 0-4 4v2H3v-2a6 6 0 0 1 6-6h5z',
    megaphone: 'M4 10v4l12 5V5L4 10zm14-1v6a3 3 0 0 0 0-6z', code: 'M9 6l-5 6 5 6M15 6l5 6-5 6',
    table: 'M4 5h16v14H4zM4 10h16M10 5v14', briefcase: 'M4 8h16v11H4zM9 8V5h6v3',
    book: 'M5 5h6v14H5zM13 5h6v14h-6z', user: 'M12 6a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM5 20a7 7 0 0 1 14 0',
    check: 'M4 12l5 5L20 6', film: 'M4 6h16v12H4zM8 6v12M16 6v12M4 10h4M4 14h4M16 10h4M16 14h4', cart: 'M4 5h3l2 9h9l2-6H8'
  };
  function icon(name) {
    var d = ICONS[name] || ICONS.check;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-ico]'), function (el) {
    el.innerHTML = icon(el.getAttribute('data-ico'));
  });

  var ALL = null, activeCat = '', query = '', shown = 24;

  function card(p) {
    var t = AR ? p.ar : p.en;
    var el = document.createElement('article');
    el.className = 'pc';
    el.setAttribute('data-cat', p.cat);
    el.setAttribute('data-search', ((t.title || '') + ' ' + (t.prompt || '')).toLowerCase());
    if (p.img) {
      var im = document.createElement('img');
      im.className = 'pc-img'; im.loading = 'lazy'; im.width = 512; im.height = 288;
      im.alt = (t.title || '') + (AR ? ' - ناتج البرومبت' : ' - output of this prompt');
      im.src = p.img;
      var lab = document.createElement('span'); lab.className = 'pc-lab';
      lab.textContent = AR ? 'ناتج البرومبت ده' : 'Output of this prompt';
      el.appendChild(im); el.appendChild(lab);
    }
    var h = document.createElement('div'); h.className = 'pc-h';
    if (!p.img) {
      var ic = document.createElement('span'); ic.className = 'pc-ico'; ic.innerHTML = icon(p.icon || 'check');
      h.appendChild(ic);
    }
    var h3 = document.createElement('h3'); h3.textContent = t.title || '';
    h.appendChild(h3);
    var body = document.createElement('p'); body.className = 'pc-p'; body.textContent = t.prompt || '';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pc-copy';
    btn.textContent = AR ? 'نسخ' : 'Copy';
    btn.addEventListener('click', function () { copy(t.prompt || '', btn); });
    el.appendChild(h); el.appendChild(body); el.appendChild(btn);
    return el;
  }

  function copy(text, btn) {
    var done = function () {
      btn.textContent = L.copied || 'Copied'; btn.classList.add('is-done');
      setTimeout(function () { btn.textContent = AR ? 'نسخ' : 'Copy'; btn.classList.remove('is-done'); }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { window.prompt('', text); }
      document.body.removeChild(ta);
    }
  }

  function render() {
    var list = ALL.filter(function (p) {
      if (activeCat && p.cat !== activeCat) return false;
      if (!query) return true;
      var t = AR ? p.ar : p.en;
      return ((t.title || '') + ' ' + (t.prompt || '')).toLowerCase().indexOf(query) !== -1;
    });
    grid.innerHTML = '';
    list.slice(0, shown).forEach(function (p) { grid.appendChild(card(p)); });
    countEl.textContent = AR ? (list.length + ' برومبت') : (list.length + (list.length === 1 ? ' prompt' : ' prompts'));
    if (moreBtn) moreBtn.parentNode.hidden = list.length <= shown;
    if (emptyEl) emptyEl.hidden = list.length !== 0;
  }

  if (box) box.addEventListener('input', function () { query = box.value.trim().toLowerCase(); shown = 24; render(); });
  if (chips) chips.addEventListener('click', function (e) {
    var b = e.target.closest('.pchip'); if (!b) return;
    activeCat = b.getAttribute('data-cat') || '';
    Array.prototype.forEach.call(chips.querySelectorAll('.pchip'), function (c) { c.classList.toggle('is-on', c === b); });
    shown = 24; render();
  });
  var allChip = document.querySelector('.pchip-all');
  if (allChip) allChip.addEventListener('click', function () {
    activeCat = ''; Array.prototype.forEach.call(chips.querySelectorAll('.pchip'), function (c) { c.classList.remove('is-on'); });
    allChip.classList.add('is-on'); shown = 24; render();
  });
  /* PL_CAT_PARAM: a category page links in with ?cat=<id> */
  var _cq = (location.search.match(/[?&]cat=([^&]+)/) || [])[1];
  if (_cq && chips) {
    _cq = decodeURIComponent(_cq);
    var _cb = chips.querySelector('.pchip[data-cat="' + _cq + '"]');
    if (_cb) {
      activeCat = _cq;
      Array.prototype.forEach.call(chips.querySelectorAll('.pchip'), function (c) { c.classList.toggle('is-on', c === _cb); });
      var _ac = document.querySelector('.pchip-all'); if (_ac) _ac.classList.remove('is-on');
    }
  }
  if (moreBtn) moreBtn.addEventListener('click', function () { shown += 36; render(); });

  fetch('/prompts-data.json', { cache: 'force-cache' })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var icons = {};
      (d.categories || []).forEach(function (c) { icons[c.id] = c.icon; });
      ALL = (d.prompts || []).map(function (p) { p.icon = icons[p.cat]; return p; });
      render();
    })
    .catch(function () { /* the first screen is already in the HTML */ });
})();
