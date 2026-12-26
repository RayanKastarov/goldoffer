'use strict';
// "Print it": a poster for the door, a price list, table cards, business cards, an opening-hours sign and pictures for social networks,
// made from the person's own website. Without an account the page shows an example. English: /print, Bulgarian: /bg/za-pechat
const { LOOKS, lookOf } = require('./site-design');
const W = require('./library/words');
const { KIND } = require('./guest-kinds');
const LIB = require('./library');
const CLIENT = require('./print-client');
const CSS = require('./print-css');
const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const EN = {
  title: 'Free QR poster, price list and cards for your business', desc: 'A poster for the door, a price list, table cards, business cards and pictures for Instagram, made from your own website with its QR code. Free.',
  h: 'Print your website', p: 'People who pass by your door can open it with their phone.', pEx: 'This is an example. Make your own website and everything here gets your name, prices and photos.',
  kinds: { poster: ['Poster for the door', 'One A4 page'], prices: ['Price list', 'One A4 page'], tables: ['Table cards', 'Four on one page'], cards: ['Business cards', 'Ten on one page'], hours: ['Opening hours', 'One A4 page'], post: ['Picture for a post', 'Instagram, Facebook'], story: ['Picture for a story', 'For the whole screen'] },
  text: 'Text', photo: 'Photo', look: 'Design', own: 'Like the website', color: 'Colour', save: 'White paper, uses less ink', print: 'Print', pic: 'Save the picture', get: 'Make mine', what: 'What do you need?',
  tip: 'Paper size: A4. Print one first and try its QR code with your phone.', tipPic: 'The picture is saved on this device. Add it to your post together with the link.',
  draft: 'Your website is not published yet, so its QR code would open nothing. Publish it first.', draftB: 'Publish the website', none: 'You have no website yet. Choose a ready one, it takes no AI points.', noneB: 'Choose a website', fail: 'Your website could not be loaded. Try again.', again: 'Try again', photoNo: 'This photo is on another website and cannot go into the picture. Choose another one.', noHours: 'Add your opening hours in the dashboard first.', noOffers: 'Add offers with prices in the dashboard first.', many: (n) => `Only the first ${n} offers fit on one page.`,
  w: { poster: ['See the prices and write to us', 'Book from your phone'], prices: 'Scan to order or ask', list: 'Prices', from: 'from', tables: ['Scan for the prices', 'Scan to book'], cards: '', hours: 'Closed? Write to us here.', open: 'Open', scan: 'Scan with your phone', by: 'Website by goldoffer.net' }
};
const BG = {
  title: 'Безплатен плакат с QR код, ценоразпис и визитки', desc: 'Плакат за вратата, ценоразпис, картички за масите, визитки и снимки за Instagram, направени от твоя сайт и с неговия QR код. Безплатно.',
  h: 'Отпечатай сайта си', p: 'Който мине покрай вратата ти, може да го отвори с телефона си.', pEx: 'Това е пример. Направи си сайт и всичко тук ще е с твоето име, цени и снимки.',
  kinds: { poster: ['Плакат за вратата', 'Един лист А4'], prices: ['Ценоразпис', 'Един лист А4'], tables: ['Картички за масите', 'Четири на лист'], cards: ['Визитки', 'Десет на лист'], hours: ['Работно време', 'Един лист А4'], post: ['Снимка за публикация', 'Instagram, Facebook'], story: ['Снимка за сторис', 'За целия екран'] },
  text: 'Текст', photo: 'Снимка', look: 'Дизайн', own: 'Като сайта', color: 'Цвят', save: 'Бял лист, по-малко мастило', print: 'Отпечатай', pic: 'Запази снимката', get: 'Направи моя', what: 'Какво ти трябва?',
  tip: 'Размер на листа: А4. Отпечатай първо един и пробвай QR кода с телефона си.', tipPic: 'Снимката се запазва на това устройство. Качи я заедно с линка.',
  draft: 'Сайтът ти още не е публикуван и QR кодът няма да отвори нищо. Първо го публикувай.', draftB: 'Публикувай сайта', none: 'Още нямаш сайт. Избери готов, не харчи AI точки.', noneB: 'Избери сайт', fail: 'Сайтът ти не се зареди. Опитай пак.', again: 'Опитай пак', photoNo: 'Тази снимка е от друг сайт и не може да влезе в картинката. Избери друга.', noHours: 'Първо добави работно време от таблото.', noOffers: 'Първо добави оферти с цени от таблото.', many: (n) => `На един лист се събират първите ${n} оферти.`,
  w: { poster: ['Виж цените и ни пиши', 'Запази час от телефона си'], prices: 'Сканирай, поръчай или попитай', list: 'Цени', from: 'от', tables: ['Сканирай за цените', 'Сканирай и запази час'], cards: '', hours: 'Затворено ли е? Пиши ни тук.', open: 'Работно време', scan: 'Сканирай с телефона си', by: 'Сайт от goldoffer.net' }
};
const PATHS = { en: '/print', bg: '/bg/za-pechat' };
const slim = (l) => ({ bg: l.bg, ink: l.ink, panel: l.panel, a: l.a, on: l.on, s: l.s, si: l.si, hf: l.hf, bf: l.bf, hw: l.hw, ls: l.ls, lh: l.lh, up: l.up ? 1 : 0, it: l.it ? 1 : 0, gf: l.gf });

function printKit(app, { shell, base, authenticateToken, User, Offer, familyOf, limitsOf, themes, fonts, limiter, sellPrice }) {
  const THEME = Object.fromEntries(Object.keys(W.COLORS).filter(k => k !== 'gold').map(k => [k, themes[k].a]));
  const pack = (u, offers, url, white) => ({
    name: u.siteName, kind: u.categoryLabel || u.category || '', city: u.city || '', address: u.address || '', phone: u.phone || '', hours: u.hours || '', book: !!u.bookingEnabled, lang: u.siteLang === 'bg' ? 'bg' : 'en', url, white,
    layout: u.aiPage && u.aiPage.html ? '' : (u.layout || 'signature'), look: slim(lookOf(u, themes, fonts)),
    offers: offers.map(o => ({ t: o.title || '', p: Number(o.price) || 0, s: sellPrice(o), f: (o.variants || []).length ? 1 : 0, i: (o.images && o.images[0]) || o.imageUrl || '' }))
  });
  const example = (bg) => {
    const k = KIND.pizza, t = k[bg ? 'bg' : 'en'], u = { siteName: LIB.pizza[bg ? 4 : 3][0], categoryLabel: t[0], city: bg ? 'Пловдив' : 'Plovdiv', address: '', phone: '0888 123 456', hours: t[3], siteLang: bg ? 'bg' : 'en', layout: 'poster', theme: 'gold' };
    return pack(u, t[4].map((o, i) => ({ title: o[0], price: o[1], imageUrl: k.pics[i] })), base + (bg ? '/bg/gotovi-saitove' : '/templates'), false);
  };
  app.get('/api/print', authenticateToken, limiter, async (req, res) => {
    try {
      const u = await User.findById(req.user.id), root = u && await familyOf(req.user.id); if (!u || !root) return res.status(404).json({ message: 'Account not found.' });
      const offers = await Offer.find({ userId: u._id }).sort({ order: 1, createdAt: 1 }).limit(60).lean();
      res.set('Cache-Control', 'no-store').json({ ready: !!u.siteName, live: !!(u.published && u.slug), ...pack(u, offers, u.slug ? `${base}/site/${u.slug}` : base, !!limitsOf(root).whiteLabel) });
    } catch (x) { console.error('[print]', x.message); res.status(500).json({ message: 'Could not load your website.' }); }
  });
  const pages = {};
  for (const lang of ['en', 'bg']) app.get(PATHS[lang], (req, res) => {
    if (lang === 'en' && req.query.lang === 'bg') return res.redirect(302, PATHS.bg);
    const bg = lang === 'bg', u = bg ? BG : EN, t = bg ? W.BG : W.EN;
    const body = `<main id="main" class="ed pk"><section class="pv" aria-label="${u.h}"><div class="fr" id="fr"><div id="hold"></div></div></section>
<form class="pf" id="form" novalidate><div id="fill"><h1>${u.h}</h1><p class="lead" id="lead">${u.p}</p>
<fieldset><legend>${u.what}</legend><div class="ks" role="radiogroup" aria-label="${u.what}">${Object.keys(u.kinds).map((k, i) => `<label><input type="radio" name="k" value="${k}"${i ? '' : ' checked'}><i class="k-${k}" aria-hidden="true"></i><span><b>${u.kinds[k][0]}</b><small>${u.kinds[k][1]}</small></span></label>`).join('')}</div></fieldset>
<label class="f" id="ft"><span>${u.text}</span><input id="tx" maxlength="70" autocomplete="off"></label>
<fieldset id="fp"><legend>${u.photo}</legend><div class="ps" role="radiogroup" aria-label="${u.photo}"></div></fieldset>
<fieldset><legend>${u.look}</legend><div class="lk" role="radiogroup" aria-label="${u.look}"><label id="lo"><input type="radio" name="l" value="" checked><i aria-hidden="true">${bg ? 'Аа' : 'Aa'}</i><span>${u.own}</span></label>${Object.keys(W.DESIGNS).map(x => { const y = LOOKS[x]; return `<label style="--b:${y.bg};--i:${y.ink};--a:${y.a}"><input type="radio" name="l" value="${x}"><i aria-hidden="true">${bg ? 'Аа' : 'Aa'}</i><span>${W.DESIGNS[x][0]}</span></label>`; }).join('')}</div></fieldset>
<fieldset><legend>${u.color}</legend><div class="co" role="radiogroup" aria-label="${u.color}">${Object.keys(W.COLORS).map((x, i) => `<label title="${W.COLORS[x][bg ? 1 : 0]}"><input type="radio" name="t" value="${x}"${i ? '' : ' checked'} aria-label="${W.COLORS[x][bg ? 1 : 0]}"><i data-c="${x}" aria-hidden="true"></i></label>`).join('')}</div></fieldset>
<label class="ck" id="fs"><input type="checkbox" id="sv"><span>${u.save}</span></label></div>
<div class="go"><p class="no" id="no" hidden></p><p class="er" id="er" role="alert"></p><button class="b" type="submit" id="mk">${u.print}</button><p id="nt"></p></div></form></main>`;
    pages[lang] = pages[lang] || shell(req, { t, title: u.title, desc: u.desc, path: PATHS[lang], alt: PATHS, body, cls: 'app print', image: '/media/print-og.webp', css: CSS, script: CLIENT({ lang, u: { ...u, w: undefined }, w: { en: EN.w, bg: BG.w }, hub: bg ? '/bg/gotovi-saitove' : '/templates', ex: example(bg), looks: Object.fromEntries(Object.keys(LOOKS).map(k => [k, slim(LOOKS[k])])), themes: THEME }) }, base);
    res.set({ 'Content-Security-Policy': ["default-src 'self'", "script-src 'self' 'unsafe-inline'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data: blob: https:", "connect-src 'self'", "base-uri 'none'", "form-action 'self'"].join('; '), 'Cache-Control': 'public, max-age=600' }).send(pages[lang]);
  });
}
module.exports = { printKit, PATHS, EN, BG };
