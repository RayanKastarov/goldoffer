'use strict';
// Scripts of the ready-websites pages. They are written as functions here and sent as text.
const dots = { 'neon-blue': '#00a9e0', emerald: '#00b877', ruby: '#ff0844', 'purple-haze': '#9a2bf0', 'sunset-orange': '#ff6a13', 'cyber-pink': '#ff007f', 'midnight-silver': '#64748b' };

function COMMON(lang) {
  var d = document, L = localStorage;
  function get(k) { try { return L.getItem(k); } catch (e) { return null; } }
  if (get('token')) d.querySelectorAll('[data-in]').forEach(function (a) { a.textContent = a.dataset.in; a.href = '/dashboard'; });
  // Someone who reads this page in Bulgarian finds the rest of the site in Bulgarian too, unless they chose a language themselves
  if (lang === 'bg' && get('goLang') === null) try { L.setItem('goLang', 'bg'); } catch (e) { }
  d.querySelectorAll('a.lg').forEach(function (a) { a.addEventListener('click', function () { try { L.setItem('goLang', a.hreflang); } catch (e) { } }); });
  // A picture of the website that is missing is replaced with a photo of the business
  function swap(i) { if (i.dataset.alt && !i.dataset.sw) { i.dataset.sw = 1; i.src = i.dataset.alt; i.classList.add('ph'); } }
  d.addEventListener('error', function (e) { if (e.target.tagName === 'IMG') swap(e.target); }, true);
  d.querySelectorAll('img[data-alt]').forEach(function (i) { if (i.complete && !i.naturalWidth && i.getAttribute('src')) swap(i); });
  window.goStep = function (s) { try { fetch('/api/step', { method: 'POST', body: s, keepalive: true }).catch(function () { }); } catch (e) { } };
  goStep('visit');
}

function HUB(kinds) {
  var d = document, q = d.getElementById('q'), rows = [].slice.call(d.querySelectorAll('.row')), chips = [].slice.call(d.querySelectorAll('.chips button')), none = d.getElementById('none'), more = d.getElementById('more'), g = '', all = false;
  var re = {}; kinds.forEach(function (k) { re[k[0]] = [new RegExp(k[1], 'i'), k[2].toLowerCase()]; });
  function show() {
    var v = q.value.trim().toLowerCase(), n = 0, cut = !all && !g && v.length < 2; more.hidden = !cut;
    rows.forEach(function (r) {
      var k = re[r.dataset.k], on = (!g || r.dataset.g === g) && (v.length < 2 || !!(k && (k[1].indexOf(v) > -1 || k[0].test(v)))) && !(cut && r.hasAttribute('data-m'));
      r.hidden = !on; if (on) n++;
    });
    none.hidden = !!n; if (!n) none.querySelector('a').href = '/try?d=' + encodeURIComponent(q.value.trim());
  }
  function pick(x) { g = x; chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.g === g)); }); show(); }
  chips.forEach(function (c) { c.addEventListener('click', function () { if (q.value) q.value = ''; pick(c.dataset.g); }); });
  more.addEventListener('click', function () { all = true; show(); var x = rows[2]; x.querySelector('a').focus({ preventScroll: true }); x.scrollIntoView({ behavior: 'smooth' }); });
  q.addEventListener('input', function () { if (g) pick(''); else show(); });
  d.getElementById('find').addEventListener('submit', function (e) { e.preventDefault(); q.blur(); d.getElementById('all').scrollIntoView({ behavior: 'smooth' }); });
  var p = new URLSearchParams(location.search), w = p.get('q'); if (w) { q.value = w.slice(0, 60); show(); d.getElementById('all').scrollIntoView(); }
  if (p.get('g')) pick(p.get('g')); if (!w) show();
}

function EDITOR(C) {
  var d = document, U = C.u, $ = function (i) { return d.getElementById(i); }, fr = $('fr'), form = $('form'), KEY = 'goTpl', small = matchMedia('(max-width:860px)');
  var st = { view: 'desk', mode: 'guest', max: 3, site: '', name: '' }, cur = null, next = null, timer = 0, tip = 0, url = '', busy = false, last = '', own = {}, tries = 0;
  function el(t, c, x) { var e = d.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; }
  function store(v) { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) { } }
  function saved() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && Date.now() - v.at < 72e5 ? v : null; } catch (e) { return null; } }
  function token() { try { return localStorage.getItem('token') || ''; } catch (e) { return ''; } }
  function radio(n) { var r = form.querySelector('[name=' + n + ']:checked'); return r ? r.value : ''; }
  function rows() { return [].slice.call(d.querySelectorAll('#of .o')); }
  function val() {
    return { k: C.k, l: radio('l'), t: radio('t'), lang: $('s').value, n: $('n').value.trim(), c: $('c').value.trim(), p: $('p').value.trim(), a: $('a').value.trim(), h: $('h').value.trim(), b: $('b').checked, o: rows().slice(0, Math.min(4, st.max)).map(function (r) { return [].map.call(r.querySelectorAll('[data-f]'), function (i) { return i.dataset.f === '1' ? i.value.replace(',', '.').replace(/[^\d.]/g, '') : i.value.trim(); }); }) };
  }
  function fill(v) {
    ['n', 'c', 'p', 'a', 'h'].forEach(function (k) { if (v[k] !== undefined) $(k).value = v[k]; }); $('b').checked = !!v.b; if (v.lang) $('s').value = v.lang;
    [['l', v.l], ['t', v.t]].forEach(function (x) { var r = form.querySelector('[name=' + x[0] + '][value="' + x[1] + '"]'); if (r) r.checked = true; });
    rows().forEach(function (r, i) { if (v.o && v.o[i]) r.querySelectorAll('[data-f]').forEach(function (e, j) { e.value = v.o[i][j]; }); }); last = $('s').value;
  }
  // -------- the person's own photos: made smaller here, kept in this browser until the website is created
  function box(mode, f) { try { var r = indexedDB.open('goTpl', 1); r.onupgradeneeded = function () { r.result.createObjectStore('p'); }; r.onsuccess = function () { try { var x = r.result.transaction('p', mode), s = x.objectStore('p'); x.oncomplete = x.onabort = function () { r.result.close(); }; f(s); } catch (e) { r.result.close(); } }; r.onerror = function () { }; } catch (e) { } }
  function keepPhotos() { box('readwrite', function (s) { if (Object.keys(own).length) s.put({ k: C.k, at: Date.now(), p: own }, 'own'); else s.delete('own'); }); }
  function shrink(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), i = new Image(); i.onerror = function () { URL.revokeObjectURL(u); no(); };
      i.onload = function () { var m = Math.min(1, 1600 / Math.max(i.naturalWidth, i.naturalHeight)), c = d.createElement('canvas'); c.width = Math.round(i.naturalWidth * m); c.height = Math.round(i.naturalHeight * m); var x = c.getContext('2d'); if (!c.width || !x) return no(); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); c.toBlob(function (b) { if (b) ok(b); else no(); }, 'image/jpeg', .84); }; i.src = u;
    });
  }
  function see(i) { if (own[i] && !own[i].see) Object.defineProperty(own[i], 'see', { value: URL.createObjectURL(own[i].b) }); return own[i] ? own[i].see : C.pics[i]; }
  function thumbs() { rows().forEach(function (r, i) { r.querySelector('.fo img').src = see(i); r.querySelector('.fx').hidden = !own[i]; r.querySelector('.fo span').textContent = own[i] ? U.photoNew : U.photoAdd; }); }
  function dress(f) { var doc = f && f.contentDocument; if (!doc) return; doc.querySelectorAll('img').forEach(function (m) { var i = m._i; if (i === undefined) { i = C.pics.indexOf((m.getAttribute('src') || '').replace(location.origin, '')); m._i = i; } if (i > -1 && m.getAttribute('src') !== see(i)) { m.removeAttribute('srcset'); m.src = see(i); } }); }
  function photos() { thumbs(); try { dress(cur); } catch (e) { } keepPhotos(); }
  form.addEventListener('change', function (e) {
    var t = e.target; if (t.type !== 'file' || !t.files[0]) return; var i = +t.closest('.o').dataset.i, r = t.closest('.o'); err(''); r.classList.add('up');
    shrink(t.files[0]).then(function (b) { own[i] = { b: b, url: '' }; photos(); }, function () { err(U.photoBad); }).then(function () { r.classList.remove('up'); t.value = ''; });
  });
  form.addEventListener('click', function (e) { if (!e.target.classList.contains('fx')) return; var r = e.target.closest('.o'); delete own[+r.dataset.i]; photos(); r.querySelector('.fo input').focus({ preventScroll: true }); });
  // Every photo is sent once; the website is created after all of them have arrived
  function send() {
    var go = Object.keys(own).filter(function (i) { return +i < st.max && !own[i].url; }); if (!go.length) return Promise.resolve(); $('mk').textContent = U.photoUp;
    return Promise.all(go.map(function (i) {
      var f = new FormData(); f.append('file', own[i].b, 'photo.jpg');
      return fetch('/api/upload', { method: 'POST', headers: { Authorization: 'Bearer ' + token() }, body: f }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.url) { var e = new Error(j.message || U.fail); e.s = r.status; throw e; } own[i].url = j.url; }); }, function () { throw new Error(U.off); });
    })).then(keepPhotos);
  }
  // -------- the picture: a real page in a frame, drawn again a moment after the last change
  function live() {
    var v = val(), q = 'k=' + v.k + '&l=' + v.l + '&t=' + v.t + '&lang=' + v.lang + '&m=' + (st.max > 3 ? 4 : 3) + '&b=' + (v.b ? 1 : 0) + '&a=' + encodeURIComponent(v.a) + '&h=' + encodeURIComponent(v.h) + '&o=' + encodeURIComponent(JSON.stringify(v.o));
    if (v.n) q += '&n=' + encodeURIComponent(v.n); if (v.n || v.c) q += '&c=' + encodeURIComponent(v.c); if (v.p) q += '&p=' + encodeURIComponent(v.p);
    return '/templates/live?' + q;
  }
  function size(f) {
    var W = fr.clientWidth, H = fr.clientHeight, ph = st.view === 'phone' || small.matches, iw = small.matches ? Math.max(480, W) : ph ? 390 : Math.max(1280, W), s, w, h;
    if (ph && !small.matches) { h = Math.min(H - 40, 844); w = Math.min(390, Math.round(h * .48)); s = w / 390; } else { w = W; h = H; s = W / iw; }
    f.style.width = iw + 'px'; f.style.height = Math.ceil(h / s) + 'px'; f.style.transform = 'scale(' + s + ')'; f.style.left = Math.round((W - w) / 2) + 'px'; f.style.top = Math.round((H - h) / 2) + 'px'; f.style.borderRadius = ph && !small.matches ? 30 / s + 'px' : '0';
  }
  function fit() { [].forEach.call(fr.querySelectorAll('iframe'), size); fr.classList.toggle('isph', st.view === 'phone' && !small.matches); }
  function load() {
    var u = live(); if (u === url) return; url = u; if (next) next.remove();
    var f = next = el('iframe'); f.title = $('pn').textContent; f.src = u; size(f); fr.classList.add('busy');
    f.addEventListener('load', function () {
      if (next !== f) return; var bad = false;
      try { bad = !f.contentDocument.getElementById('goGuest'); if (!bad) dress(f); if (cur && !bad) f.contentWindow.scrollTo({ top: cur.contentWindow.scrollY, behavior: 'instant' }); } catch (e) { bad = true; }
      if (bad) { f.remove(); next = null; url = ''; fr.classList.remove('busy'); if (navigator.onLine === false) say(U.off); else if (tries++ < 3) { clearTimeout(timer); timer = setTimeout(load, 3000); } return; }
      tries = 0;
      setTimeout(function () { if (next !== f) return; next = null; var o = cur; cur = f; f.classList.add('on'); fr.classList.remove('busy'); setTimeout(function () { if (o) o.remove(); var p = $('poster'); if (p) p.remove(); }, 420); }, 90);
    });
    fr.appendChild(f);
  }
  function soon(ms) { clearTimeout(timer); timer = setTimeout(load, ms); store(Object.assign(val(), { at: Date.now(), site: st.site })); }
  // While a word is being typed it changes in the page at once, letter by letter. Only whole words count, and only in the places found first
  var LET = /[0-9A-Za-z\u00c0-\u024f\u0400-\u04ff]/;
  function whole(x, a, b) { var o = '', p = 0, i; while ((i = x.indexOf(a, p)) > -1) { var ok = !(i && LET.test(x[i - 1])) && !LET.test(x[i + a.length] || ''); o += x.slice(p, i) + (ok ? b : a); p = i + a.length; } return o + x.slice(p); }
  function patch(t, a, b) {
    if (!cur || !a || !b || a === b) return; var doc; try { doc = cur.contentDocument; } catch (e) { return; }
    if (t._f !== cur) { t._f = cur; t._n = []; var w = doc.createTreeWalker(doc.body, 4), n; while ((n = w.nextNode())) if (!/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) && whole(n.nodeValue, a, '') !== n.nodeValue) t._n.push(n); }
    t._n.forEach(function (n) { n.nodeValue = whole(n.nodeValue, a, b); });
  }
  function say(t) { var e = $('tip'); e.textContent = t; e.classList.add('on'); clearTimeout(tip); tip = setTimeout(function () { e.classList.remove('on'); }, 3200); }
  function err(t) { $('er').textContent = t || ''; }
  var typed = false, T0 = d.querySelector('#fill h1').textContent;
  form.addEventListener('focusin', function (e) { if (e.target.value !== undefined) e.target._was = e.target.id === 'n' ? e.target.value.trim() || e.target.placeholder : e.target.value.trim(); });
  form.addEventListener('input', function (e) {
    var t = e.target, v = t.value.trim(); if (t.type === 'file') return; err('');
    if (!typed) { typed = true; goStep('type'); goStep('preview'); }
    if (t.type === 'radio') { if (t.name === 'l') history.replaceState(null, '', C.base + '/' + t.value + location.search); say(t.name === 'l' ? t.parentNode.textContent.replace(/^(Aa|Аа)/, '') : t.getAttribute('aria-label')); return soon(0); }
    if (t.id === 's') { words(last, v); last = v; return soon(0); }
    if (t.type === 'checkbox') return soon(0);
    if (t.id === 'n') { $('pn').textContent = v || t.placeholder; if (!v) v = t.placeholder; }
    if (t.dataset.f !== '1' && t._was && v.length > 1) { patch(t, t._was, v); t._was = v; }
    soon(700);
  });
  // The example words follow the language of the website; the person's own words are never touched
  function words(from, to) {
    var a = C.ex[from], b = C.ex[to]; if (!a || !b) return;
    if ($('a').value === a[2]) $('a').value = b[2]; if ($('h').value === a[3]) $('h').value = b[3];
    rows().forEach(function (r, i) { var f = r.querySelectorAll('[data-f]'); if (f[0].value === a[4][i][0]) f[0].value = b[4][i][0]; if (f[2].value === a[4][i][2]) f[2].value = b[4][i][2]; });
  }
  d.querySelectorAll('[data-v]').forEach(function (b) { b.addEventListener('click', function () { st.view = b.dataset.v; d.querySelectorAll('[data-v]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); fit(); }); });
  addEventListener('resize', fit);
  addEventListener('message', function (e) { if (e.origin === location.origin && e.data && e.data.goGuest === 'touch') say(U.tapped); });

  // -------- the account: what the button will do is said before it is pressed
  function api(path, o) {
    o = o || {}; o.headers = { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() };
    return fetch(path, o).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(r.status >= 500 || !j.message ? U.fail : j.message); e.s = r.status; e.d = j; throw e; } return j; }); }, function () { throw new Error(U.off); });
  }
  function paint() {
    var put = st.mode === 'put', full = st.mode === 'full'; form.classList.toggle('put', put || full);
    $('mk').textContent = put ? U.put(st.name) : full ? U.full : U.make; $('nt').textContent = put ? U.notePut : full ? U.noteFull : st.mode === 'new' ? U.noteNew : U.note;
    if (put && $('n').value !== st.name) { $('n').value = st.name; $('pn').textContent = st.name; } d.querySelector('#fill h1').textContent = put ? U.putT : T0;
    $('p4').hidden = st.max > 3; rows().forEach(function (r, i) { r.hidden = i >= st.max; });
  }
  function room() {
    if (!token()) { st.mode = 'guest'; paint(); return Promise.resolve(); }
    return api('/api/templates/room' + (st.site ? '?site=' + st.site : '')).then(function (r) { st.mode = r.mode; st.max = r.offers; st.name = r.name; if (r.mode !== 'again') st.site = ''; paint(); }, function (e) { if (e.s === 401 || e.s === 403) { st.mode = 'guest'; paint(); } });
  }
  function wait(on) { busy = on; $('mk').disabled = on; if (on) $('mk').textContent = U.wait; else paint(); }
  function make() {
    if (busy) return; err('');
    if (st.mode === 'full') { location.href = '/pricing'; return; }
    var v = val();
    if (st.mode !== 'put' && !v.n) { err(U.needName); $('n').focus(); return; }
    if (st.mode === 'guest' || !token()) { goStep('signup'); store(Object.assign(v, { at: Date.now(), go: 1, path: C.base + '/' + v.l })); location.href = st.old ? '/login' : '/signup'; return; }
    wait(true); v.site = st.site; v.mode = st.mode;
    send().then(function () { v.o.forEach(function (o, i) { if (own[i]) o[3] = own[i].url; }); return api('/api/templates/use', { method: 'POST', body: JSON.stringify(v) }); }).then(function (r) {
      try { localStorage.setItem('token', r.token); } catch (e) { }
      wait(false); if (r.mode === 'put') return changed(r);
      st.site = r.site.id; st.mode = 'again'; paint(); store(Object.assign(val(), { at: Date.now(), site: st.site })); ready(r.site, v);
    }).catch(function (e) {
      wait(false); if (e.s === 409) return room().then(function () { err(e.message); });
      if (e.s === 401 || e.s === 403) { try { localStorage.removeItem('token'); } catch (x) { } st.mode = 'guest'; st.old = 1; return make(); }
      err(e.message);
    });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); make(); });
  function panel(h, p) { var o = $('dn'); if (o) o.remove(); var x = el('div', 'dn'); x.id = 'dn'; var t = el('h1', '', h); t.tabIndex = -1; x.appendChild(t); x.appendChild(el('p', '', p)); form.classList.add('done'); form.insertBefore(x, form.firstChild); form.scrollTop = 0; if (small.matches) scrollTo({ top: 0, behavior: 'smooth' }); t.focus({ preventScroll: true }); return x; }
  function back() { var o = $('dn'); if (o) o.remove(); form.classList.remove('done'); $('n').focus({ preventScroll: true }); }
  function btn(x, t, f, c) { var b = el('button', c || 'b', t); b.type = 'button'; b.addEventListener('click', function () { f(b); }); x.appendChild(b); return b; }
  function link(x, t, h, c, blank) { var a = el('a', c || 'q', t); a.href = h; if (blank) { a.target = '_blank'; a.rel = 'noopener'; } x.appendChild(a); return a; }
  // Before publishing: a short honest list of what is still an example
  function ready(site, v) {
    var mine = v.o.filter(function (o, i) { return own[i]; }).length;
    var x = panel(U.doneH, U.doneP), ul = el('ul'), ex = C.ex[v.lang][4], same = v.o.filter(function (o) { return ex.some(function (y) { return y[0] === o[0] && String(y[1]) === String(Number(o[1])); }); }).map(function (o) { return o[0]; });
    [[true, v.n + (v.c ? ', ' + v.c : '')], [!!v.p, v.p || U.checkNo[1]], [!same.length, same.length ? U.checkNo[2](same.join(', ')) : ''], [mine === v.o.length, !mine ? U.checkNo[3] : mine < v.o.length ? U.checkNo[4](mine, v.o.length) : '']].forEach(function (c, i) { var li = el('li', c[0] ? 'ok' : 'no'); li.appendChild(el('b', '', U.check[i])); if (c[1]) li.appendChild(el('span', '', c[1])); ul.appendChild(li); });
    x.appendChild(ul); var e = el('p', 'er'); e.setAttribute('role', 'alert');
    btn(x, same.length ? U.anyway : U.publish, function (b) { b.disabled = true; e.textContent = ''; api('/api/site', { method: 'PUT', body: JSON.stringify({ publish: true }) }).then(function (r) { online(r.user.siteUrl); }).catch(function (z) { b.disabled = false; e.textContent = z.message; }); });
    btn(x, U.edit, back, 'q'); link(x, U.dash, '/dashboard'); x.appendChild(e);
  }
  function online(u) {
    var x = panel(U.liveH, U.liveP), a = link(x, u.replace(/^https?:\/\//, ''), u, 'ad', true); store(null); st.site = ''; box('readwrite', function (s) { s.clear(); });
    btn(x, U.copy, function (b) { function ok() { b.textContent = U.copied; setTimeout(function () { b.textContent = U.copy; }, 1800); } if (navigator.clipboard) navigator.clipboard.writeText(u).then(ok, sel); else sel(); function sel() { var r = d.createRange(); r.selectNodeContents(a); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { if (d.execCommand('copy')) ok(); } catch (e) { } } });
    link(x, U.open, u, 'q', true); link(x, U.prn, C.prn, 'q'); link(x, U.dash, '/dashboard'); fr.classList.add('yes');
  }
  function changed(r) {
    var x = panel(U.putH, st.name), e = el('p', 'er'); e.setAttribute('role', 'alert'); if (r.url) link(x, U.open, r.url, 'b', true);
    btn(x, U.undo, function (b) { b.disabled = true; api('/api/site', { method: 'PUT', body: JSON.stringify(r.old) }).then(function () { b.remove(); e.className = ''; e.textContent = U.undone; }).catch(function (z) { b.disabled = false; e.textContent = z.message; }); }, 'q');
    link(x, U.dash, '/dashboard'); x.appendChild(e);
  }
  // -------- start: words from a moment ago, and the button pressed for a person who has just made an account
  var was = saved(), same = was && was.k === C.k, go = same && was.go; last = $('s').value;
  if (was) {
    st.site = was.site || ''; was.l = location.pathname.split('/').pop();
    if (same) fill(was); else ['n', 'c', 'p'].forEach(function (k) { $(k).value = was[k] || ''; }); // another kind of business: only the name, city and phone come along
    if (same && !was.n && was.lang !== C.lang) { $('s').value = C.lang; words(was.lang, C.lang); last = C.lang; }
    if (was.n) $('pn').textContent = was.n; if (same) { delete was.go; store(was); }
  }
  paint(); fit();
  // photos chosen before signing up
  var back2 = new Promise(function (ok) { setTimeout(ok, 1500); box('readonly', function (s) { var r = s.get('own'); r.onsuccess = function () { var v = r.result; if (v && v.k === C.k && Date.now() - v.at < 72e5 && was) Object.keys(v.p).forEach(function (i) { own[i] = { b: v.p[i].b, url: v.p[i].url }; }); if (Object.keys(own).length) thumbs(); ok(); }; r.onerror = ok; }); });
  back2.then(load); Promise.all([back2, room()]).then(function () { load(); if (go && token() && (st.mode === 'fill' || st.mode === 'new')) make(); });
  C.other && d.querySelectorAll('a.lg').forEach(function (a) { a.addEventListener('click', function () { a.href = C.other + '/' + radio('l'); }); });
}

const src = (f, ...a) => `(${f.toString()})(${a.map(x => JSON.stringify(x)).join(',')});`.replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');
// Two of the texts are functions: they are sent as functions
const words = (u) => '{' + Object.keys(u).filter(k => k !== 'title').map(k => JSON.stringify(k) + ':' + (typeof u[k] === 'function' ? u[k].toString() : Array.isArray(u[k]) ? '[' + u[k].map(x => (typeof x === 'function' ? x.toString() : JSON.stringify(x))).join(',') + ']' : JSON.stringify(u[k]))).join(',') + '}';
module.exports = {
  dots,
  common: (lang) => src(COMMON, lang),
  hub: (kinds) => src(HUB, kinds),
  editor: ({ u, ...c }) => `(${EDITOR.toString()})(Object.assign(${JSON.stringify(c)},{u:${words(u)}}));`.replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--')
};
