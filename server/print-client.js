'use strict';
// The script of the "print it" page. The sheets are drawn in the browser from the data of the person's own website; nothing is stored.
function PRINT(C) {
  var d = document, $ = function (i) { return d.getElementById(i); }, U = C.u, form = $('form'), hold = $('hold'), fr = $('fr'), D = C.ex, own = false, stop = '', link = '', photos = [], typed = {}, W = 0, H = 0, turn = 0, cv = null, lib = null, qrs = {};
  var COMP = { atelier: 'top', editorial: 'top', coast: 'top', velvet: 'top', signature: 'top', orchard: 'disc', poster: 'disc', arcade: 'disc', storybook: 'disc', mono: 'side', blueprint: 'side', market: 'side', scrapbook: 'card', vitrine: 'card', aurora: 'card', neon: 'card' };
  function token() { try { return localStorage.getItem('token') || ''; } catch (e) { return ''; } }
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
  function put(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
  function radio(n) { var r = form.querySelector('[name=' + n + ']:checked'); return r ? r.value : ''; }
  function lum(c) { var n = parseInt(c.slice(1), 16), f = function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); }
  function ratio(a, b) { a = lum(a); b = lum(b); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }
  function money(v) { var s = (Math.round(v * 100) / 100).toFixed(2).replace(/\.00$/, ''); return D.lang === 'bg' ? s.replace('.', ',') + ' €' : '€' + s; }
  function short(u) { return u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''); }
  function words() { return C.w[D.lang]; }
  // The look: the one of the website, or another design; a colour changes the accent only
  function look() {
    var l = {}, s = C.looks[radio('l')] || D.look, k; for (k in s) l[k] = s[k]; var t = C.themes[radio('t')]; if (t) { l.a = t; l.on = lum(t) > .2 ? '#101014' : '#FFFFFF'; }
    if (!/^#[0-9a-f]{6}$/i.test(l.a)) l.a = '#15171b';
    if ($('sv').checked && !pic()) { l.bg = l.panel = l.s = '#ffffff'; l.ink = l.si = '#15171b'; }
    l.comp = COMP[radio('l') || D.layout] || 'top'; l.id = radio('l') || D.layout; return l;
  }
  function pic() { var k = radio('k'); return k === 'post' || k === 'story'; }
  function text() { var k = radio('k'); if (typed[k] !== undefined) return typed[k]; if (pic()) { var o = photos[+radio('p') || 0] || D.offers[0]; return o ? o.t : D.name; } var w = words()[k]; if (k === 'cards') return D.kind; return typeof w === 'string' ? w : w[D.book ? 1 : 0]; }

  // -------- the QR code, as squares that stay sharp on paper
  function library() {
    return lib || (lib = new Promise(function (ok, no) { if (window.QRCodeStyling) return ok(); var s = d.createElement('script'); s.src = '/qr-code-styling.js?v=2'; s.onload = function () { ok(); }; s.onerror = function () { lib = null; s.remove(); no(new Error('qr')); }; d.head.appendChild(s); }));
  }
  function grid(u) { if (qrs[u]) return qrs[u]; var q = new window.QRCodeStyling({ width: 100, height: 100, data: u, qrOptions: { errorCorrectionLevel: 'M' } })._qr, n = q.getModuleCount(), p = '', r, c, e; for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (q.isDark(r, c)) { e = c; while (e < n && q.isDark(r, e)) e++; p += 'M' + (c + 4) + ' ' + (r + 4) + 'h' + (e - c) + 'v1h-' + (e - c) + 'z'; c = e; } return (qrs[u] = [n + 8, p]); }
  function qr() { var g = grid(D.url), b = el('div', 'qr'), N = 'http://www.w3.org/2000/svg', s = d.createElementNS(N, 'svg'), p = d.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 ' + g[0] + ' ' + g[0]); s.setAttribute('shape-rendering', 'crispEdges'); p.setAttribute('d', g[1]); p.setAttribute('fill', '#111318'); s.appendChild(p); b.appendChild(s); return b; }

  // -------- the sheets
  function name() { return put(el('h1', 'nm'), el('span', '', D.name)); }
  function by() { return D.white ? null : el('p', 'by', words().by); }
  function photo(l) { var o = photos[+radio('p') || 0]; if (!o) return null; return put(el('div', 'ph lo-' + l.id), image(o)); }
  // A photo that does not open is left out, the sheet is made again without it
  function image(o) { var i = el('img'); i.alt = ''; i.onerror = function () { if (o.i) { o.i = ''; start(true); } }; i.src = o.i; return i; }
  function foot(phone) { return put(el('div', 'ft'), qr(), put(el('div'), el('p', 'tx', text()), phone && D.phone ? el('p', 'ct', D.phone) : null, el('p', 'ur', short(D.url)))); }
  function times(n, f) { var a = [], i; for (i = 0; i < n; i++) a.push(f(i)); return a; }
  // Every line of the hours on its own row; a time like 11:00-23:00 is never split in two
  function times2(h) { var b = el('div'), i = el('span'); h.split(/\s*[;\n]\s*/).filter(Boolean).forEach(function (l) { var p = el('span', 'ln'); l.split(/\s+/).forEach(function (w, n) { if (n) p.appendChild(d.createTextNode(' ')); p.appendChild(el('span', 'nb', w)); }); i.appendChild(p); }); return put(b, i); }
  var SHEET = {
    poster: function (l) { var p = photo(l), s = el('div', 'a4 po c-' + (p ? l.comp : 'none')), sub = [D.kind, D.city].filter(Boolean).join(', '); return put(s, p, put(el('div', 'hd'), name(), sub ? el('p', 'kd', sub) : null), foot(true), by()); },
    prices: function () {
      var n = Math.min(D.offers.length, 28), two = n > 12, pics = n > 0 && n < 7 && D.offers.every(function (o) { return o.i; }), s = el('div', 'a4 pr' + (two ? ' t2' : pics ? ' im' : '')), ul = el('ul'); if (two) ul.style.gridTemplateRows = 'repeat(' + Math.ceil(n / 2) + ',minmax(0,17mm))';
      D.offers.slice(0, n).forEach(function (o) { var b = el('b'); if (o.s < o.p && !o.f) put(b, el('s', '', money(o.p))); if (o.f) put(b, el('small', '', words().from + ' ')); b.appendChild(d.createTextNode(money(o.s))); var m = null; if (pics) m = image(o); put(ul, put(el('li'), m, el('span', '', o.t), b)); });
      return put(s, put(el('div', 'hd'), name(), el('p', '', words().list)), ul, foot(true), by());
    },
    tables: function () { var s = el('div', 'a4 tb'); times(4, function () { put(s, put(el('div'), name(), qr(), el('p', 'tx', text()), el('p', 'ur', short(D.url)), by())); }); return s; },
    cards: function () {
      var s = el('div', 'a4 cd'); times(10, function () { put(s, put(el('div'), put(el('div', 'l'), name(), el('p', 'kd', text()), D.phone ? el('p', 'ct', D.phone) : el('p', 'ct', ''), D.address || D.city ? el('p', 'ad', [D.address, D.city].filter(Boolean).join(', ')) : null, el('p', 'ur', short(D.url))), put(el('div', 'r'), qr(), by()))); });
      [20, 105, 190].forEach(function (x) { [3, 289].forEach(function (y) { var u = el('u', 'v'); u.style.left = x + 'mm'; u.style.top = y + 'mm'; s.appendChild(u); }); }); times(6, function (i) { [12, 193].forEach(function (x) { var u = el('u', 'w'); u.style.left = x + 'mm'; u.style.top = (11 + 55 * i) + 'mm'; s.appendChild(u); }); }); return s;
    },
    hours: function () { return put(el('div', 'a4 ho'), put(el('div', 'hd'), name()), put(el('div', 'op'), el('p', '', words().open), times2(D.hours)), foot(true), by()); }
  };
  // Letters as big as the place allows; a long word makes them smaller, it is never cut
  function fit(e, max, min) { var i = e.firstChild, s = max, w = e.clientWidth + 1, h = e.clientHeight + 1; for (; s > min; s *= .95) { e.style.fontSize = s + 'mm'; if (i.offsetHeight <= h && i.offsetWidth <= w && i.scrollWidth <= w) break; } if (s <= min) { e.style.fontSize = min + 'mm'; e.style.overflowWrap = 'anywhere'; } if (getComputedStyle(e).display === 'block') e.style.height = 'auto'; }
  function size(k, s) {
    s.querySelectorAll('.nm').forEach(function (n) { var m = { poster: s.classList.contains('c-none') ? [96, 14] : [44, 9], prices: [26, 6], tables: [17, 5], cards: [9, 3], hours: [34, 8] }[k]; fit(n, m[0], m[1]); });
    s.querySelectorAll('.tx').forEach(function (n) { if (!n.textContent) return; var g = parseFloat(getComputedStyle(n).fontSize) / 3.7795; n.style.overflow = 'hidden'; for (; g > 3; g *= .94) { n.style.fontSize = g + 'mm'; if (n.scrollHeight <= parseFloat(getComputedStyle(n).maxHeight) + 1 && n.scrollWidth <= n.clientWidth + 1) break; } });
    var hd = s.querySelector('.hd'), mm = hd && 210 / s.offsetWidth; if (k === 'poster') { s.style.setProperty('--t', (hd.offsetTop + hd.offsetHeight) * mm + 'mm'); s.style.setProperty('--d', Math.min(172, Math.max(120, 212 - (hd.offsetTop + hd.offsetHeight) * mm)) + 'mm'); }
    var o = s.querySelector('.op div'); if (o) fit(o, 34, 6);
    var ul = k === 'prices' && s.querySelector('ul'), g = s.classList.contains('t2') ? 6.4 : 9.6; if (ul) for (; g > 2.6; g *= .95) { ul.style.fontSize = g + 'mm'; if (![].some.call(ul.children, function (li) { return li.scrollHeight > li.clientHeight + 1 || li.scrollWidth > li.clientWidth + 1; })) break; }
  }

  // -------- the pictures for social networks
  function load(src) { return new Promise(function (ok) { if (!src) return ok(null); var i = new Image(); i.crossOrigin = 'anonymous'; i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function cover(x, i, a, b, w, h) { var k = Math.max(w / i.naturalWidth, h / i.naturalHeight), sw = w / k, sh = h / k; x.drawImage(i, (i.naturalWidth - sw) / 2, (i.naturalHeight - sh) / 2, sw, sh, a, b, w, h); }
  function wrap(x, t, w) { var out = [], line = ''; t.split(/\s+/).forEach(function (p) { var n = line ? line + ' ' + p : p; if (line && x.measureText(n).width > w) { out.push(line); line = p; } else line = n; }); if (line) out.push(line); return out; }
  function write(x, t, font, o) {
    var s = o.max, l, lh; for (; s > 16; s *= .95) { x.font = font(s); if ('letterSpacing' in x) x.letterSpacing = o.ls ? o.ls * s + 'px' : '0px'; l = wrap(x, t, o.w); lh = s * (o.lh || 1.04); if (l.length * lh <= o.h && l.every(function (y) { return x.measureText(y).width <= o.w; })) break; }
    x.textAlign = o.al || 'left'; x.textBaseline = 'alphabetic'; x.fillStyle = o.c; var y = o.up ? o.y - l.length * lh : o.y; l.forEach(function (q, i) { x.fillText(q, o.x, y + lh * i + s * .82); }); return { h: l.length * lh, s: s, w: Math.max.apply(0, l.map(function (q) { return x.measureText(q).width; })) };
  }
  function foot0(st, h) { return (st ? h - 330 : h - 64) - 96; }
  function draw(l, img, k) {
    var w = 1080, h = k === 'story' ? 1920 : 1350, c = cv || (cv = el('canvas')), x, st = k === 'story', o = photos[+radio('p') || 0] || D.offers[0], t = text(), up = function (v) { return l.up ? v.toUpperCase() : v; }; c.width = w; c.height = h; x = c.getContext('2d');
    var hf = function (s) { return (l.it ? 'italic ' : '') + l.hw + ' ' + s + 'px ' + l.hf + ',sans-serif'; }, bf = function (s) { return '600 ' + s + 'px ' + l.bf + ',sans-serif'; }, ls = parseFloat(l.ls) || 0;
    x.fillStyle = l.bg; x.fillRect(0, 0, w, h); var m = 72, top = st ? 250 : 0, end = st ? h - 330 : h - 64, ph, f = l.ink, comp = img ? l.comp : 'none';
    x.save();
    if (comp === 'none') { x.fillStyle = l.a; x.beginPath(); x.arc(w - 150, foot0(st, h) - 330, 330, 0, 7); x.fill(); }
    if (comp === 'top') { ph = [0, 0, w, st ? 1060 : 800]; x.beginPath(); x.rect.apply(x, ph); }
    if (comp === 'disc') { var R = st ? 440 : 385; ph = [w - R * 2 + 70, st ? 270 : 60, R * 2, R * 2]; x.fillStyle = l.a; x.beginPath(); x.arc(st ? 170 : 200, ph[1] + R * 2 - 214, 234, 0, 7); x.fill(); x.beginPath(); x.arc(ph[0] + R, ph[1] + R, R, 0, 7); }
    if (comp === 'side') { x.fillStyle = l.s; x.fillRect(0, st ? 1090 : 800, w, h); f = l.si; ph = [m, top, w - m, st ? 840 : 800]; x.beginPath(); x.rect.apply(x, ph); }
    if (comp === 'card') { ph = [m, st ? 250 : 64, w - m * 2, st ? 830 : 740]; x.beginPath(); if (l.id === 'vitrine') { x.moveTo(ph[0], ph[1] + ph[3]); x.lineTo(ph[0], ph[1] + ph[2] / 2.4); x.ellipse(ph[0] + ph[2] / 2, ph[1] + ph[2] / 2.4, ph[2] / 2, ph[2] / 2.4, 0, Math.PI, 0); x.lineTo(ph[0] + ph[2], ph[1] + ph[3]); x.closePath(); } else if (x.roundRect) x.roundRect(ph[0], ph[1], ph[2], ph[3], l.id === 'aurora' ? 60 : l.id === 'neon' ? 0 : 6); else x.rect.apply(x, ph); }
    if (ph) { if (comp === 'card' && l.id === 'scrapbook') { x.save(); x.fillStyle = '#fff'; x.shadowColor = 'rgba(20,30,25,.3)'; x.shadowBlur = 40; x.fillRect(ph[0] - 26, ph[1] - 26, ph[2] + 52, ph[3] + 52); x.restore(); } x.clip(); cover(x, img, ph[0], ph[1], ph[2], ph[3]); }
    x.restore();
    var y0 = ph ? ph[1] + ph[3] + 44 : (st ? 300 : 90), foot = end - 96, price = o && o.s > 0 ? (o.f ? words().from + ' ' : '') + money(o.s) : '';
    // the price wears the accent colour
    var pw = 0, pf = 76; if (price) { if ('letterSpacing' in x) x.letterSpacing = '-2px'; for (; pf > 30; pf -= 4) { x.font = bf(pf); pw = x.measureText(price).width; if (pw < (comp === 'disc' ? 300 : 420)) break; } pw += 64; x.fillStyle = l.a; var px = w - m - pw, py = y0; if (comp === 'disc') { px = (st ? 170 : 200) - pw / 2; py = ph[1] + ph[3] - 214 - 40; } else x.fillRect(px, py, pw, 118); x.fillStyle = l.on; x.textAlign = 'left'; x.fillText(price, px + 32, py + 59 + pf * .36); if (comp === 'disc') { pw = 0; } }
    write(x, up(t), hf, { x: m, y: y0, w: w - m * 2 - (pw ? pw + 36 : 0), h: comp === 'none' ? foot - 700 - y0 : foot - y0 - 24, max: comp === 'none' ? 210 : 132, c: f, ls: ls, lh: 1.03 });
    x.fillStyle = f; x.globalAlpha = .35; x.fillRect(m, foot, w - m * 2, 3); x.globalAlpha = 1; if ('letterSpacing' in x) x.letterSpacing = '0px';
    var a = write(x, D.name, bf, { x: m, y: foot + 30, w: 420, h: 56, max: 42, c: f }); write(x, short(D.url), bf, { x: w - m, y: foot + 32, w: w - m * 2 - a.w - 40, h: 56, max: 36, c: f, al: 'right' }); return c;
  }

  // -------- showing it
  function scale() { if (!W) return; var b = fr.getBoundingClientRect(), g = b.width < 700 ? 20 : 56, k = Math.min((b.width - g) / W, (b.height - g) / H, 1.2); hold.style.width = W + 'px'; hold.style.height = H + 'px'; hold.style.transform = 'scale(' + k + ') translate(-50%,-50%)'; }
  function fonts(l) {
    var id = 'f-' + l.gf.replace(/\W/g, ''); if (!$(id)) { var s = el('link'); s.id = id; s.rel = 'stylesheet'; s.href = 'https://fonts.googleapis.com/css2?family=' + l.gf + '&display=swap'; s._r = new Promise(function (ok) { s.onload = s.onerror = ok; setTimeout(ok, 4000); }); d.head.appendChild(s); }
    return $(id)._r.then(function () { var t = D.name + text() + 'Аб', all = [l.hf + '|' + l.hw, l.bf + '|400', l.bf + '|600', l.bf + '|700'].map(function (v) { v = v.split('|'); return d.fonts.load((l.it && v[1] === String(l.hw) ? 'italic ' : '') + v[1] + ' 40px ' + v[0], t).catch(function () { }); }); return Promise.race([Promise.all(all), new Promise(function (ok) { setTimeout(ok, 4000); })]); });
  }
  function gate() {
    var k = radio('k'), many = k === 'prices' && D.offers.length > 28; stop = own === 'draft' ? U.draft : own === true && k === 'hours' && !D.hours ? U.noHours : own === true && k === 'prices' && !D.offers.length ? U.noOffers : '';
    var n = $('no'); n.textContent = own === 'none' ? U.none : stop || (many ? U.many(28) : ''); n.hidden = !n.textContent; link = own === 'none' || own === false ? C.hub : ''; $('mk').textContent = own === 'none' ? U.noneB : own === false ? U.get : own === 'draft' ? U.draftB : pic() ? U.pic : U.print; $('mk').disabled = !!stop && own !== 'draft';
    $('nt').textContent = own === true && !stop ? (pic() ? U.tipPic : U.tip) : ''; $('lead').textContent = own === false || own === 'none' ? U.pEx : U.p; $('fs').hidden = pic(); $('fp').hidden = photos.length < 2 || !(pic() || k === 'poster'); $('ft').hidden = false;
  }
  function show() {
    var me = ++turn, k = radio('k'), l = look(); if (typed[k] === undefined) $('tx').value = text(); gate(); fr.classList.add('busy');
    return Promise.all([library(), fonts(l), pic() ? load((photos[+radio('p') || 0] || {}).i) : 0]).then(function (r) {
      if (me !== turn) return; var o = photos[+radio('p') || 0]; if (pic()) { $('er').textContent = o && !r[2] ? U.photoNo : ''; var c = draw(l, r[2], k); hold.replaceChildren(c); W = c.width; H = c.height; }
      else {
        $('er').textContent = ''; var s = SHEET[k](l), v = { bg: l.bg, ink: l.ink, a: l.a, on: l.on, s: l.s, si: l.si, line: 'color-mix(in srgb,' + l.ink + ' 34%,' + l.bg + ')', hf: l.hf + ',sans-serif', bf: l.bf + ',sans-serif', hw: l.hw, ls: l.ls, it: l.it ? 'italic' : 'normal', up: l.up ? 'uppercase' : 'none' }; Object.keys(v).forEach(function (n) { s.style.setProperty('--' + n, v[n]); });
        if (l.s === l.bg) s.querySelectorAll('.hd,.op,.r,.ft').forEach(function (e) { if (getComputedStyle(e).backgroundColor) e.style.boxShadow = 'none'; }); hold.replaceChildren(s); W = s.offsetWidth; H = s.offsetHeight; size(k, s);
      }
      scale(); hold.classList.add('on'); fr.classList.remove('busy'); d.title = own === true ? D.name + ' - ' + U.kinds[k][0] : U.title;
    }, function () { if (me === turn) { fr.classList.remove('busy'); $('er').textContent = U.fail; } });
  }
  function start(keep) {
    var seen = {}; photos = D.offers.filter(function (o) { if (!o.i || seen[o.i]) return false; seen[o.i] = 1; return true; }).slice(0, 12); var b = d.querySelector('.ps'); b.replaceChildren();
    photos.forEach(function (o, i) { var a = el('label'), r = el('input'), m = el('img'); r.type = 'radio'; r.name = 'p'; r.value = i; r.checked = !i; r.setAttribute('aria-label', o.t || U.photo + ' ' + (i + 1)); m.src = o.i; m.alt = ''; m.loading = 'lazy'; put(b, put(a, r, m)); });
    if (!keep) typed = {}; return show();
  }
  function ask() {
    if (!token()) return start(); fr.classList.add('busy');
    return fetch('/api/print', { headers: { Authorization: 'Bearer ' + token() } }).then(function (r) { if (r.status === 401 || r.status === 403 || r.status === 404) return null; if (!r.ok) throw new Error(); return r.json(); }).then(function (j) { if (j && j.ready) { D = j; own = j.live ? true : 'draft'; } else own = j ? 'none' : false; return start(); }, function () { own = false; return start().then(function () { $('er').textContent = U.fail + ' '; var b = el('button', 'ag', U.again); b.type = 'button'; b.onclick = ask; $('er').appendChild(b); }); });
  }
  var wait = 0; form.addEventListener('input', function (e) { if (e.target.id === 'tx') { typed[radio('k')] = e.target.value.trim(); clearTimeout(wait); wait = setTimeout(show, 160); } });
  form.addEventListener('change', function (e) { if (e.target.id !== 'tx') { show(); if (e.target.name === 'k') history.replaceState(null, '', '#' + e.target.value); } });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (link) { location.href = link; return; } var b = $('mk'); $('er').textContent = '';
    if (own === 'draft') { b.disabled = true; fetch('/api/site', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() }, body: '{"publish":true}' }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.message || U.fail); return ask(); }); }).catch(function (x) { b.disabled = false; $('er').textContent = x.message || U.fail; }); return; }
    clearTimeout(wait); show().then(function () {
      if (!pic()) return window.print();
      cv.toBlob(function (z) {
        if (!z) { $('er').textContent = U.fail; return; } var f = (D.url.split('/').pop() || 'goldoffer') + '-' + radio('k') + '.jpg', file = null; try { file = new File([z], f, { type: 'image/jpeg' }); } catch (x) { }
        function save() { var a = el('a'); a.href = URL.createObjectURL(z); a.download = f; d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000); }
        if (file && matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(function (x) { if (x.name !== 'AbortError') save(); }); else save();
      }, 'image/jpeg', .93);
    });
  });
  addEventListener('resize', scale); var h = location.hash.slice(1), r = h && form.querySelector('[name=k][value="' + h.replace(/\W/g, '') + '"]'); if (r) r.checked = true; ask();
}
const js = (v) => JSON.stringify(v, (k, x) => (typeof x === 'function' ? undefined : x)).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');
module.exports = (c) => `(function(){var c=${js(c)};c.u.many=${c.u.many};(${PRINT})(c)})();`;
