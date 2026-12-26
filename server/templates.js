'use strict';
// Ready websites: a gallery, a page for every kind of business and a page where a visitor fills in one website and gets it.
// No AI and no points. English: /templates, Bulgarian: /bg/gotovi-saitove and /bg/sait-za/...
const { KINDS, KIND } = require('./guest-kinds');
const LIB = require('./library');
const W = require('./library/words');
const { LOOKS } = require('./site-design');
const { VIEW, clean, CITIES } = require('./guest-preview');
const CLIENT = require('./templates-client');
const CSS = require('./templates-css');

const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const KEYS = W.GROUPS.flatMap(g => g[3]), TOTAL = KEYS.length * 4;
const bySlug = { en: Object.fromEntries(KEYS.map(k => [LIB[k][0], k])), bg: Object.fromEntries(KEYS.map(k => [LIB[k][1], k])) };
const hubPath = (bg) => (bg ? '/bg/gotovi-saitove' : '/templates');
const kindPath = (k, bg) => (bg ? '/bg/sait-za/' + LIB[k][1] : '/templates/' + LIB[k][0]);
const sitePath = (k, l, bg) => kindPath(k, bg) + '/' + l;
const shot = (k, l, bg) => `/media/s-${k}-${l}-${bg ? 'bg' : 'en'}.avif`;
const nameOf = (k, l, bg) => LIB[k][bg ? 4 : 3][Math.max(0, LIB[k][2].indexOf(l))];
const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c');

// The website as the visitor sees it: our example with everything they have already written on top
function demo(q, limit = 4) {
  const k = has(KIND, q.k) ? KIND[q.k] : KIND.any, bg = q.lang === 'bg', t = k[bg ? 'bg' : 'en'], l = has(LOOKS, q.l) ? q.l : k.looks[0], i = Math.max(0, k.looks.indexOf(l));
  let own = []; try { own = JSON.parse(String(q.o || '[]')); } catch (x) { /* a broken link shows the example */ }
  if (!Array.isArray(own)) own = [];
  const offers = t[4].map((o, j) => { const w = Array.isArray(own[j]) ? own[j] : []; if (w[0] === '') return null; const p = Number(w[1]); return { i: j, title: clean(w[0], 80) || o[0], price: w[1] !== undefined && w[1] !== '' && Number.isFinite(p) && p >= 0 && p < 1e7 ? Math.round(p * 100) / 100 : o[1], text: w[2] !== undefined ? clean(w[2], 300) : o[2] }; }).slice(0, limit).filter(Boolean);
  const name = clean(q.n, 60) || (q.n === undefined ? nameOf(k.key, l, bg) : t[1]), city = q.c !== undefined ? clean(q.c, 60) : CITIES[(KEYS.indexOf(k.key) + i) % 12][bg ? 1 : 0];
  return {
    kind: k.key, bg, look: l, name, city, offers, about: q.a !== undefined ? clean(q.a, 600) : t[2], hours: q.h !== undefined ? clean(q.h, 120) : t[3], phone: clean(q.p, 30).replace(/[^\d+()\s-]/g, ''), label: t[0], pics: k.pics,
    theme: has(W.COLORS, q.t) ? q.t : 'gold', book: q.b === undefined ? k.book : q.b === '1', faq: faqOf(k.book && q.b !== '0', bg)
  };
}
const faqOf = (book, bg) => (bg
  ? [{ question: book ? 'Как да запазя час?' : 'Как да поръчам?', answer: book ? 'Избери ден и свободен час и изпрати. Ще получиш потвърждение.' : 'Избери оферта и изпрати кратка заявка.' }, { question: 'Мога ли да попитам нещо?', answer: 'Да. Натисни „Пиши ни“ и отговаряме оттам.' }]
  : [{ question: book ? 'How do I book?' : 'How do I order?', answer: book ? 'Pick a day and a free time, then send. You get a confirmation.' : 'Choose an offer and send a short request.' }, { question: 'Can I ask something first?', answer: 'Yes. Press "Message us" and we answer there.' }]);

function render(d, renderSite) {
  const id = (j) => String(j + 1).padStart(24, '0');
  const user = { _id: '0'.repeat(24), slug: 'preview', siteName: d.name, category: d.label, categoryLabel: d.label, city: d.city, phone: d.phone, hours: d.hours, firstName: d.name, lastName: '', sellerBio: d.about, bookingEnabled: d.book, published: true, plan: 'agency', subscriptionStatus: 'active', layout: d.look, theme: d.theme, font: 'sans', siteLang: d.bg ? 'bg' : 'en', faqItems: d.faq, _pics: d.pics };
  const offers = d.offers.map((o, j) => ({ _id: id(j), demo: true, title: o.title, price: o.price, description: o.text, longDescription: '', imageUrl: d.pics[o.i], images: [d.pics[o.i]], variants: [], createdAt: new Date(2026, 0, 1) }));
  let html = renderSite(user, offers, false);
  if (d.bg && d.city) html = html.split(e(d.label) + ' in ' + e(d.city)).join(e(d.label) + ', ' + e(d.city));
  return html.replace(/<head>/i, () => '<head><script>window.goPreview=1</script>').replace(/<\/body>/i, () => VIEW + '<style>.go-stick{display:none!important}</style></body>');
}

// ---------------------------------------------------------------- pages
function shell(req, { t, title, desc, path, alt, body, script = '', ld = [], image, cls = '', css = '', index = true, tint = '#15171b' }, base) {
  const self = base + path, bg = t.lang === 'bg';
  return `<!doctype html><html lang="${t.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)} | GoldOffer Studio</title><meta name="description" content="${e(desc)}">${index ? '' : '<meta name="robots" content="noindex,follow">'}
<link rel="canonical" href="${e(index ? self : base + alt.canon)}"><link rel="alternate" hreflang="en" href="${e(base + alt.en)}"><link rel="alternate" hreflang="bg" href="${e(base + alt.bg)}"><link rel="alternate" hreflang="x-default" href="${e(base + alt.en)}">
<meta property="og:type" content="website"><meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${e(self)}">${image ? `<meta property="og:image" content="${e(base + image)}">` : ''}<meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="${tint}"><link rel="icon" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400..700&display=swap"><style>${CSS}${css}</style>${ld.map(x => `<script type="application/ld+json">${json(x)}</script>`).join('')}</head><body class="${cls}">
<a class="skip" href="#main">${t.skip}</a><header class="top"><a class="logo" href="/"><img src="/favicon.svg" alt="" width="30" height="30">GoldOffer Studio</a><nav><a href="${hubPath(bg)}"${cls === 'hub' ? ' aria-current="page"' : ''}>${t.nav[0]}</a><a href="/tours${bg ? '?lang=bg' : ''}">${t.nav[1]}</a><a href="/pricing">${t.nav[2]}</a></nav><div><a class="lg" href="${e(alt[t.otherLang])}" hreflang="${t.otherLang}" lang="${t.otherLang}">${t.other}</a><a class="in" href="/login" data-in="${t.panel}">${t.login}</a></div></header>
${body}<script>${CLIENT.common(t.lang)}${script}</script></body></html>`;
}
const footer = (t) => { const bg = t.lang === 'bg'; return `<footer><h2>${t.foot}</h2><div class="fk">${W.GROUPS.map(g => `<div><b>${g[bg ? 2 : 1]}</b>${g[3].map(k => `<a href="${kindPath(k, bg)}">${e(KIND[k][t.lang][0])}</a>`).join('')}</div>`).join('')}</div><p>${t.footP}</p><p class="fl"><a href="/about">${t.about}</a><a href="/privacy">${t.privacy}</a><a href="/terms">${t.terms}</a></p></footer>`; };
const card = (k, l, t, eager) => { const bg = t.lang === 'bg', n = nameOf(k, l, bg); return `<a class="c" href="${sitePath(k, l, bg)}"><span class="sh"><img src="${shot(k, l, bg)}" alt="${e(n)}, ${e(KIND[k][t.lang][0].toLowerCase())}, ${W.DESIGNS[l][0]}" width="480" height="840"${eager ? '' : ' loading="lazy"'} decoding="async" data-alt="${KIND[k].pics[0]}"></span><b>${e(n)}</b><small>${W.DESIGNS[l][0]}</small></a>`; };
const faqLd = (list) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const faqHtml = (t, list) => `<section class="faq"><h2>${t.faqH}</h2><div>${list.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('')}</div></section>`;
const end = (t) => `<section class="end"><h2>${t.endH}</h2><div><p>${t.endP}</p><a class="b" href="/try">${t.endB}</a></div></section>`;

function hub(req, bg, base) {
  const t = bg ? W.BG : W.EN, wall = Object.keys(W.DESIGNS).map(l => [W.DESIGNS[l][3], l]), col = (a) => a.concat(a).map(([k, l], i) => `<img src="${shot(k, l, bg)}" alt="" width="480" height="840" decoding="async"${i > 2 ? ' loading="lazy"' : ''}>`).join('');
  const body = `<main id="main"><section class="hero"><div class="ht"><h1>${t.hubH}</h1><p>${t.hubP(TOTAL, KEYS.length)}</p><form id="find" role="search"><label for="q">${t.find}</label><input id="q" type="search" autocomplete="off" placeholder="${e(t.findPh)}" enterkeyhint="search"></form></div><div class="wall" aria-hidden="true"><div>${col(wall.slice(0, 5))}</div><div>${col(wall.slice(5, 10))}</div><div>${col(wall.slice(10, 16))}</div></div></section>
<section class="lib" id="all"><div class="chips" role="group" aria-label="${t.foot}"><button type="button" aria-pressed="true" data-g="">${t.all}</button>${W.GROUPS.map(g => `<button type="button" aria-pressed="false" data-g="${g[0]}">${g[bg ? 2 : 1]}</button>`).join('')}</div>
<p class="none" id="none" role="status" hidden>${t.none} <a href="/try">${t.noneB}</a></p>
${W.GROUPS.map((g, gi) => g[3].map((k, i) => `<article class="row" data-g="${g[0]}" data-k="${k}"${i > 1 ? ' data-m' : ''}><div class="rh"><h2><a href="${kindPath(k, bg)}">${e(KIND[k][t.lang][0])}</a></h2><a class="m" href="${kindPath(k, bg)}">${e(t.more(LIB[k][bg ? 6 : 5].n))}</a></div><div class="rs">${LIB[k][2].map(l => card(k, l, t, !gi && !i)).join('')}</div></article>`).join('')).join('')}<button type="button" class="b all" id="more" hidden>${t.allB(KEYS.length)}</button></section>
<section class="looks"><h2>${t.looksH}</h2><p>${t.looksP}</p><div class="lg2">${Object.keys(W.DESIGNS).map(l => { const d = W.DESIGNS[l], c = LOOKS[l]; return `<a href="${sitePath(d[3], l, bg)}" style="--b:${c.bg};--i:${c.ink};--a:${c.a};--o:${c.on}"><i aria-hidden="true"></i><b>${d[0]}</b><span>${d[bg ? 2 : 1]}</span></a>`; }).join('')}</div></section>
<section class="how"><h2>${t.howH}</h2><ol>${t.how.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol></section>${faqHtml(t, t.faq)}${end(t)}</main>${footer(t)}`;
  return shell(req, { t, title: t.hubTitle(TOTAL, KEYS.length), desc: t.hubP(TOTAL, KEYS.length), path: hubPath(bg), alt: { en: hubPath(false), bg: hubPath(true) }, body, cls: 'hub', image: '/media/lib-og.webp', script: CLIENT.hub(KINDS.filter(k => k.re).map(k => [k.key, k.re.source, k.en[0] + ' ' + k.bg[0]])), ld: [faqLd(t.faq), { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: KEYS.map((k, i) => ({ '@type': 'ListItem', position: i + 1, name: KIND[k][t.lang][0], url: base + kindPath(k, bg) })) }] }, base);
}

function kind(req, k, bg, base) {
  const t = bg ? W.BG : W.EN, x = LIB[k][bg ? 6 : 5], looks = LIB[k][2], c = LOOKS[looks[0]], label = KIND[k][t.lang][0], list = x.q.concat(t.faq.slice(0, 3)), g = W.GROUPS.find(y => y[3].includes(k)), near = g[3].filter(y => y !== k).slice(0, 4);
  const alt = { en: kindPath(k, false), bg: kindPath(k, true) };
  const body = `<main id="main" style="--b:${c.bg};--i:${c.ink};--a:${c.a};--o:${c.on};--s:${c.s};--si:${c.si}"><section class="kh"><div><p class="cr"><a href="${hubPath(bg)}">${t.crumb}</a></p><h1>${e(t.kindH(x.n))}</h1><p>${e(x.i)}</p><a class="b" href="${sitePath(k, looks[0], bg)}">${t.use}</a></div><a class="kp" href="${sitePath(k, looks[0], bg)}" tabindex="-1" aria-hidden="true"><img src="${shot(k, looks[0], bg)}" alt="" width="480" height="840" fetchpriority="high" data-alt="${KIND[k].pics[0]}"></a></section>
<section class="four"><h2>${t.four}</h2><p>${t.fourP}</p><div class="rs">${looks.map(l => card(k, l, t, false)).join('')}</div></section>
<section class="want"><h2>${t.wantH}</h2><div>${x.w.map(([h, p]) => `<div><h3>${e(h)}</h3><p>${e(p)}</p></div>`).join('')}</div></section>
<section class="slip"><h2>${t.slipH}</h2><p>${e(x.m)}</p></section>
<section class="get"><h2>${t.getH}</h2><dl>${t.get.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join('')}</dl></section>${faqHtml(t, list)}
<section class="near"><h2>${t.near}</h2><div class="rs">${near.map(y => { const l = LIB[y][2][0]; return `<a class="c" href="${kindPath(y, bg)}"><span class="sh"><img src="${shot(y, l, bg)}" alt="" width="480" height="840" loading="lazy" decoding="async" data-alt="${KIND[y].pics[0]}"></span><b>${e(KIND[y][t.lang][0])}</b></a>`; }).join('')}</div></section>${end(t)}</main>${footer(t)}`;
  return shell(req, { t, title: t.kindTitle(label, x.n), desc: x.i, path: kindPath(k, bg), alt, body, cls: 'kind', image: KIND[k].pics[0], ld: [faqLd(list), { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: t.crumb, item: base + hubPath(bg) }, { '@type': 'ListItem', position: 2, name: label, item: base + kindPath(k, bg) }] }] }, base);
}

function editor(req, k, l, bg, base) {
  const t = bg ? W.BG : W.EN, u = t.ed, n = nameOf(k, l, bg), d = demo({ k, l, lang: t.lang }), alt = { en: sitePath(k, l, false), bg: sitePath(k, l, true), canon: kindPath(k, bg) };
  const f = (id, label, attr = '', v = '') => `<label class="f"><span>${label}</span><input id="${id}" value="${e(v)}" autocomplete="off" ${attr}></label>`;
  const body = `<main id="main" class="ed"><section class="pv" aria-label="${e(n)}"><div class="pb"><a href="${kindPath(k, bg)}">${u.back}</a><b id="pn">${e(n)}</b><div role="group"><button type="button" data-v="desk" aria-pressed="true">${u.desk}</button><button type="button" data-v="phone" aria-pressed="false">${u.phone}</button></div></div><div class="fr" id="fr"><img src="${shot(k, l, bg)}" alt="" id="poster" data-alt="${KIND[k].pics[0]}"></div><p class="tip" id="tip" role="status"></p></section>
<form class="pf" id="form" novalidate><div id="fill"><h1>${e(u.title(n))}</h1>${f('n', u.name, `maxlength="60" required placeholder="${e(n)}"`)}<div class="two">${f('c', u.city, `maxlength="60" placeholder="${e(d.city)}"`)}${f('p', u.phoneN, 'type="tel" maxlength="30" placeholder="0888 123 456"')}</div>
<fieldset><legend>${u.offers}</legend><p>${u.offersP}</p><div id="of">${d.offers.map((o, i) => `<div class="o" data-i="${i}"><label class="fo"><input type="file" accept="image/*" aria-label="${u.photo}: ${e(o.title)}"><img src="${d.pics[i]}" alt="" loading="lazy"><span>${u.photoAdd}</span></label><button type="button" class="fx" aria-label="${u.photoOff}" title="${u.photoOff}" hidden>×</button><input aria-label="${u.oName}" data-f="0" maxlength="80" value="${e(o.title)}"><input aria-label="${u.oPrice}" data-f="1" inputmode="decimal" maxlength="10" value="${o.price}"><i aria-hidden="true">€</i><input class="ot" aria-label="${u.oText}" data-f="2" maxlength="300" value="${e(o.text)}"></div>`).join('')}</div><p class="p4" id="p4">${u.plan4}</p></fieldset>
<fieldset><legend>${u.look}</legend><div class="lk" role="radiogroup" aria-label="${u.look}">${Object.keys(W.DESIGNS).sort((a, b) => (LIB[k][2].includes(b) ? 1 : 0) - (LIB[k][2].includes(a) ? 1 : 0)).map(x => { const y = LOOKS[x]; return `<label style="--b:${y.bg};--i:${y.ink};--a:${y.a}"><input type="radio" name="l" value="${x}"${x === l ? ' checked' : ''}><i aria-hidden="true">${bg ? 'Аа' : 'Aa'}</i><span>${W.DESIGNS[x][0]}</span></label>`; }).join('')}</div></fieldset>
<fieldset><legend>${u.color}</legend><div class="co" role="radiogroup" aria-label="${u.color}">${Object.keys(W.COLORS).map((x, i) => `<label title="${W.COLORS[x][bg ? 1 : 0]}"><input type="radio" name="t" value="${x}"${i ? '' : ' checked'} aria-label="${W.COLORS[x][bg ? 1 : 0]}"><i data-c="${x}" aria-hidden="true"></i></label>`).join('')}</div></fieldset>
<details class="mo"><summary>${u.more}</summary><label class="f"><span>${u.story}</span><textarea id="a" rows="3" maxlength="600">${e(d.about)}</textarea></label>${f('h', u.hours, 'maxlength="120"', d.hours)}<label class="ck"><input type="checkbox" id="b"${d.book ? ' checked' : ''}><span>${u.book}<small>${u.bookP}</small></span></label><label class="f"><span>${u.lang}</span><select id="s"><option value="en"${bg ? '' : ' selected'}>English</option><option value="bg"${bg ? ' selected' : ''}>Български</option></select></label></details></div>
<div class="go"><p class="er" id="er" role="alert"></p><button class="b" type="submit" id="mk">${u.make}</button><p id="nt">${u.note}</p></div></form></main>`;
  return shell(req, { t, title: `${n}, ${KIND[k][t.lang][0].toLowerCase()}`, desc: LIB[k][bg ? 6 : 5].i, path: sitePath(k, l, bg), alt, body, cls: 'app', index: false, image: KIND[k].pics[0], script: CLIENT.editor({ k, l, lang: t.lang, u, colors: CLIENT.dots, pics: d.pics, prn: bg ? '/bg/za-pechat' : '/print', base: kindPath(k, bg), other: kindPath(k, !bg), ex: { en: KIND[k].en, bg: KIND[k].bg } }) }, base);
}

// ---------------------------------------------------------------- routes
function templates(app, x) {
  const { renderSite, csp, limiter, base } = x;
  const PAGE_CSP = ["default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob:", "connect-src 'self'", "frame-src 'self'", "base-uri 'none'", "form-action 'self'"].join('; ');
  const cache = new Map(), send = (req, res, key, make) => { if (!cache.has(key)) { if (cache.size > 600) cache.clear(); cache.set(key, make()); } res.set({ 'Content-Security-Policy': PAGE_CSP, 'Cache-Control': 'public, max-age=600' }).send(cache.get(key)); };
  const lost = (res, bg) => res.redirect(302, hubPath(bg));
  app.get('/templates/live', limiter, (req, res) => {
    const d = demo(req.query, req.query.m === '3' ? 3 : 4);
    // Only inside our own page: an address of this kind must not look like somebody's real website
    if (req.get('sec-fetch-dest') === 'document') return res.redirect(302, sitePath(d.kind, d.look, d.bg));
    res.set({ 'Content-Security-Policy': csp.replace("img-src 'self'", "img-src 'self' blob:") + "; frame-ancestors 'self'", 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'private, max-age=600' }).send(render(d, renderSite));
  });
  // Links from the main site carry the language of the visitor
  const extra = (q) => { const p = new URLSearchParams(); for (const k of ['q', 'g']) if (typeof q[k] === 'string' && q[k]) p.set(k, q[k].slice(0, 60)); return p.size ? '?' + p : ''; };
  app.get('/templates/go', (req, res) => { const k = has(KIND, req.query.k) ? req.query.k : 'any', l = has(LOOKS, req.query.l) ? req.query.l : LIB[k][2][0]; res.redirect(302, sitePath(k, l, req.query.lang === 'bg')); });
  app.get(['/templates', '/templates/:kind', '/templates/:kind/:look'], (req, res, next) => {
    if (req.query.lang !== 'bg') return next(); const k = has(bySlug.en, req.params.kind) && bySlug.en[req.params.kind];
    res.redirect(302, k ? (has(LOOKS, req.params.look) ? sitePath(k, req.params.look, true) : kindPath(k, true)) : hubPath(true) + extra(req.query));
  });
  for (const bg of [false, true]) {
    const root = bg ? '/bg/sait-za' : '/templates', lang = bg ? 'bg' : 'en';
    app.get(hubPath(bg), (req, res) => send(req, res, 'hub' + lang, () => hub(req, bg, base)));
    app.get(root + '/:kind', (req, res) => { const k = has(bySlug[lang], req.params.kind) && bySlug[lang][req.params.kind]; if (!k) return lost(res, bg); send(req, res, k + lang, () => kind(req, k, bg, base)); });
    app.get(root + '/:kind/:look', (req, res) => { const k = has(bySlug[lang], req.params.kind) && bySlug[lang][req.params.kind], l = req.params.look; if (!k) return lost(res, bg); if (!has(LOOKS, l)) return res.redirect(302, kindPath(k, bg)); send(req, res, k + l + lang, () => editor(req, k, l, bg, base)); });
  }
  require('./templates-use')(app, { ...x, demo, clean });
}
const paths = () => [false, true].flatMap(bg => [hubPath(bg), ...KEYS.map(k => kindPath(k, bg))]);
module.exports = { shell, templates, demo, paths, hubPath, kindPath, sitePath, KEYS, TOTAL };
