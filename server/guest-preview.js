'use strict';
// "See your website before you sign up": a visitor writes a few words and looks at a finished page made from them.
// It is drawn by the same code as real customer websites, with example photos. No AI, no points, nothing saved, nothing published.
const { KIND, kindOf } = require('./guest-kinds');
const { FORMATS, dress } = require('./guest-formats');
const { LOOKS } = require('./site-design');
const LAYOUTS = Object.keys(LOOKS); // all sixteen designs
const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const up = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const CITIES = [['Sofia', 'София'], ['Plovdiv', 'Пловдив'], ['Varna', 'Варна'], ['Burgas', 'Бургас'], ['Ruse', 'Русе'], ['Stara Zagora', 'Стара Загора'], ['Pleven', 'Плевен'], ['Sliven', 'Сливен'], ['Dobrich', 'Добрич'], ['Shumen', 'Шумен'], ['Pernik', 'Перник'], ['Haskovo', 'Хасково'], ['Yambol', 'Ямбол'], ['Pazardzhik', 'Пазарджик'], ['Blagoevgrad', 'Благоевград'], ['Veliko Tarnovo', 'Велико Търново'], ['Vratsa', 'Враца'], ['Gabrovo', 'Габрово'], ['Vidin', 'Видин'], ['Montana', 'Монтана'], ['Kyustendil', 'Кюстендил'], ['Kardzhali', 'Кърджали'], ['Lovech', 'Ловеч'], ['Silistra', 'Силистра'], ['Razgrad', 'Разград'], ['Targovishte', 'Търговище'], ['Smolyan', 'Смолян'], ['Bansko', 'Банско'], ['Nessebar', 'Несебър'], ['Sozopol', 'Созопол'], ['Pomorie', 'Поморие'], ['Asenovgrad', 'Асеновград'], ['Kazanlak', 'Казанлък'], ['Sandanski', 'Сандански'], ['Velingrad', 'Велинград'], ['Petrich', 'Петрич']];

// "haircut 15 euro, beard for 10 €": the prices people write are kept, everything else gets example prices
const PRICE = /(?:€|eur(?:o|os)?|евро)\s*(\d{1,6}(?:[.,]\d{1,2})?)|(\d{1,6}(?:[.,]\d{1,2})?)\s*(€|eur(?:o|os)?|евро|лв\.?|лева|bgn)(?![a-zа-я])/i;
function read(text) {
  const out = { offers: [], hours: '', left: [] };
  const bits = text.split(/((?<!\d)[,.;!\n]+|[,.;!\n]+(?!\d)|\s+(?:and|и|also|както и)\s+(?=[^,.;]{2,40}?(?:€|eur|евро|\d+\s*(?:лв|лева))))/i);
  for (let b = 0; b < bits.length; b += 2) {
    const part = bits[b].trim(), sep = /[.!;\n]/.test(bits[b + 1] || '') ? '. ' : ', '; if (!part) continue;
    const m = PRICE.exec(part);
    if (m && m.index + m[0].length > 0) {
      let n = Number(String(m[1] || m[2]).replace(',', '.')); if (/лв|лева|bgn/i.test(m[3] || '')) n = Math.round(n / 1.95583 * 100) / 100;
      const t = part.replace(m[0], ' ').replace(/^(?:we (?:do|sell|offer|have)|with|and|правим|предлагаме|продаваме|имаме|със?|и)\s+/i, '').replace(/\s*(?:\b(?:for|at|from|costs?)|(?:^|\s)(?:за|от|по|струва)|[-–—:=])\s*$/i, '').replace(/\s+/g, ' ').trim();
      if (n > 0 && t.length > 2 && t.length < 46 && out.offers.length < 4) { out.offers.push([up(t), n]); continue; }
    }
    const h = /(?:(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\s*[-–to ]+\s*(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\s*)?\b\d{1,2}(?::\d\d)?\s*(?:am|pm)?\s*(?:-|–|to|до)\s*\d{1,2}(?::\d\d)?\s*(?:am|pm)?\b/i.exec(part);
    if (h && /open|hours|every ?day|mon|отворен|работ|всеки ден|часа|ч\.|:\d\d/i.test(part) && !out.hours) { out.hours = part.replace(/^(?:we are |we're )?(?:open|opening hours|hours|отворено|отворени сме|работно време|работим)[: ]*/i, '').slice(0, 50); if (/^(?:от |from )?\d/i.test(out.hours)) out.hours = (/[а-я]/i.test(text) ? 'Всеки ден ' : 'Every day ') + out.hours; out.hours = up(out.hours); continue; }
    if (/\+?\d[\d\s()-]{6,}\d|@|https?:|www\./i.test(part)) continue; // contact details are not shown in a preview
    out.left.push([part, sep]);
  }
  return out;
}
function place(text, bg) {
  for (const [en, b] of CITIES) if (new RegExp('(?:^|[^a-z])' + en + '(?![a-z])|(?:^|[^а-я])' + b + '(?![а-я])', 'i').test(text)) return bg ? b : en;
  const m = /\b(?:in|near) ((?:[A-Z][a-z]+)(?: [A-Z][a-z]+)?)\b/.exec(text) || /(?:^|\s)(?:във?|край|до|град|гр\.|село|с\.)\s+([А-Я][а-я]{2,}(?: [А-Я][а-я]+)?)/.exec(text);
  return m && !/^(?:The|A|My|Our|English|Bulgarian|January|February|March|April|May|June|July|August|September|October|November|December|Моят?|Нашия?т?)$/.test(m[1]) ? m[1] : '';
}
// "Пекарна Златен клас във Варна", "Golden Wheat Bakery in Varna": the name stands next to the kind of place, without quotes
const PLACES = 'пекарна|фурна|сладкарница|пицария|ресторант|механа|таверна|бистро|кафене|кафе|бар|бръснарница|барбершоп|салон|салон за красота|студио|ателие|цветарница|магазин|бутик|бижутерия|автосервиз|сервиз|автомивка|автокъща|хотел|хостел|вила|къща за гости|фитнес|клиника|кабинет|кантора|школа|училище|академия|агенция|ферма|изба|винарна|фирма|аптека|галерия|клуб|градина|дюнер|бургери'.split('|').map(w => '[' + w[0] + w[0].toUpperCase() + ']' + w.slice(1)).join('|');
const BESIDE = new RegExp('(?:^|[\\s,-])(?:' + PLACES + ')\\s+([А-ЯA-Z][А-Яа-яA-Za-z0-9&’\'-]*(?:\\s+[А-Яа-яA-Za-z0-9&’\'-]+){0,2}?)(?=\\s+(?:в|във|край|до|на|с|със|за|от|при|и|който|която|където|in|near)\\s|\\s*[,.;:!?\\n(–-]|\\s*\\d{4}|\\s*\\d+\\s*(?:лв|лева|евро|euro|eur|€)|\\s*$)');
const BEFORE = /(?:^|[\s,.])((?:[A-Z][A-Za-z0-9&’'-]*\s+){1,3}(?:Bakery|Barbers?|Barbershop|Cafe|Café|Coffee|Restaurant|Pizzeria|Pizza|Grill|Bistro|Bar|Salon|Studio|Florist|Flowers|Boutique|Jewell?ers|Garage|Motors|Auto|Hotel|Hostel|Villas?|Resort|Gym|Fitness|Clinic|Dental|Academy|School|Agency|Farm|Winery|Gallery|Club|Shop|Store))(?![A-Za-z])/;
const PLAIN = /^(?:An?|The|My|Our|I|We|This|Modern|Small|New|Best|Italian|French|Greek|Japanese|Chinese|Mexican|Bulgarian|Family|Online|Luxury|Local|Cozy|Beauty|Hair|Nail|Coffee|Auto|Car|Dental|Clothing|Flower|Barber|Pet|Book|Music|Dance|Yoga|Photo|Art|Wine|Beach|Website|Site|Make|Create|Build|For)(?:\s|$)/i;
function beside(text) {
  const m = BESIDE.exec(text) || BEFORE.exec(text), n = m ? m[1].trim() : '';
  if (n.length < 2 || n.length > 40 || PLAIN.test(n) || n === place(text, true) || n === place(text, false) || /^(?:BMW|Audi|Mercedes|VW|Opel|Toyota|Apple|iPhone|Samsung)$/i.test(n)) return '';
  return n;
}
function called(text) {
  const quoted = /(?:called|named|the name is|its name is|казва се|нарича се|наречена?|с име|името е|името му е)\s+["“„«]([^"”“»\n]{2,40})["”“»]/i.exec(text); if (quoted) return up(quoted[1].trim());
  const m = /(?:called|named|the name is|its name is|казва се|нарича се|наречена?|с име|името е|името му е)\s+["“„'«]?([^"”“'»,.;!?\n]{2,40})/i.exec(text) || /["“„«]([^"”“»\n]{2,40})["”“»]/.exec(text);
  if (!m) return beside(text);
  return up(m[1].replace(/\s+(?:in|at|with|for|that|which|and|в|във|с|със|за|който|която|и)\s.*$/i, '').trim());
}
// The person's own words, without "make me a website for"
function own(parts) {
  let s = parts.map(([p, sep], i) => p + (i < parts.length - 1 ? sep : '')).join('').replace(/\s*,?\s*(?:called|named|казва се|нарича се|наречена?|с име)\s+(?:["“„«][^"”“»\n]{2,40}["”“»]|["“„'«]?[^"”“'»,.;!?\n]{2,40}["”“'»]?)$/i, '').replace(/^(?:please\s+)?(?:i\s+(?:want|need|would like)|i'd like|make|create|build|generate|design)(?:\s+(?:me|us))?\s+(?:to (?:have|make|create|build)\s+)?(?:an?|the|my|our)?\s*(?:[a-z]+\s+)?(?:web ?site|web ?page|site|page)\s*(?:for|about|of)?\s*(?:my|our|an?|the)?\s*/i, '')
    .replace(/^(?:моля\s+)?(?:искам|трябва ми|направи(?:\s+ми)?|създай(?:\s+ми)?|нужен ми е)?\s*(?:да\s+(?:ми\s+)?направиш\s+)?(?:един\s+)?(?:хубав\s+|красив\s+|модерен\s+)?(?:сайт|уебсайт|уеб ?сайт|страница)\s*(?:за|на)?\s*(?:моята|моя|моето|нашата|нашия|нашето)?\s*/i, '').replace(/^[\s,.:;-]+/, '').trim();
  if (s.length > 180) { const c = s.slice(0, 180), i = Math.max(c.lastIndexOf('. '), c.lastIndexOf(', ')); s = i > 60 ? c.slice(0, i) : c.slice(0, c.lastIndexOf(' ')); }
  s = s.replace(/[\s,.;:-]+$/, ''); return s ? up(s) + (/[!?…]$/.test(s) ? '' : '.') : '';
}

function site({ d, n, look, lang, kind, layout }) {
  const text = clean(d, 600), bg = /[а-яё]/i.test(text + ' ' + clean(n, 60)) || (!text && lang === 'bg');
  const k = (typeof kind === 'string' && Object.hasOwn(KIND, kind) && KIND[kind]) || kindOf(clean(n, 60) + ' . ' + text), t = k[bg ? 'bg' : 'en'], got = read(text), words = own(got.left);
  const order = [...k.looks, ...LAYOUTS.filter(x => !k.looks.includes(x))], i = order.includes(layout) ? order.indexOf(layout) : Math.abs(parseInt(look, 10) || 0) % order.length;
  const offers = got.offers.map(([title, price]) => [title, price, '']).concat(t[4].filter(o => !got.offers.some(g => g[0].toLowerCase() === o[0].toLowerCase()))).slice(0, 4);
  const city = place(text, bg);
  return {
    kind: k.key, line: t[2], bg, layout: order[i], looks: order.length, city, named: !!(clean(n, 40) || called(text)),
    user: {
      _id: '0'.repeat(24), slug: 'preview', siteName: clean(n, 40) || called(text) || t[1], category: t[0], categoryLabel: t[0], city, hours: got.hours || t[3], firstName: clean(n, 40) || called(text) || t[1], lastName: '',
      sellerBio: words.length > 44 ? words : words.length > 14 ? words + ' ' + t[2] : t[2], bookingEnabled: k.book, published: true, plan: 'agency', subscriptionStatus: 'active', layout: order[i], theme: 'gold', font: 'sans', siteLang: bg ? 'bg' : 'en',
      faqItems: bg
        ? [{ question: k.book ? 'Как да запазя час?' : 'Как да поръчам?', answer: k.book ? 'Избери ден и свободен час и изпрати. Ще получиш потвърждение.' : 'Избери оферта и изпрати кратка заявка.' }, { question: 'Мога ли да попитам нещо?', answer: 'Да. Натисни „Пиши ни“ и отговаряме оттам.' }]
        : [{ question: k.book ? 'How do I book?' : 'How do I order?', answer: k.book ? 'Pick a day and a free time, then send. You get a confirmation.' : 'Choose an offer and send a short request.' }, { question: 'Can I ask something first?', answer: 'Yes. Press "Message us" and we answer there.' }]
    },
    offers: offers.map(([title, price, description], j) => ({ _id: String(j + 1).padStart(24, '0'), demo: true, title, price, description, longDescription: '', imageUrl: k.pics[j], images: [k.pics[j]], variants: [], createdAt: new Date(2026, 0, 1) }))
  };
}
// The page inside the window can be scrolled and looked at. Buttons and forms only tell the window that they were touched.
const VIEW = `<style>html{scrollbar-width:thin}#go-hosted-branding{display:none!important}html:has(#goGuest){--top:0px!important}body{padding-top:0!important}.map iframe{pointer-events:none}</style><i id="goGuest" hidden></i>
<script>(function(){function tell(e){if(e.isTrusted===false)return;var a=e.target.closest&&e.target.closest('a,button,[role=button],input,select,textarea,form,summary,.go-est-chk');if(e.type!=='submit'&&!a)return;var h=a&&a.getAttribute('href')||'';if(e.type==='click'&&a.closest('summary,.go-deck-ui,.go-menu-bar,.go-est-ctl,.go-est-chk'))return;if(h.charAt(0)==='#'){e.preventDefault();var t=h.length>1&&document.getElementById(h.slice(1));if(t)t.scrollIntoView({behavior:'smooth'});return}e.preventDefault();e.stopImmediatePropagation();if(a&&a.blur)a.blur();try{parent.postMessage({goGuest:'touch'},location.origin)}catch(x){}}
['click','submit'].forEach(function(k){addEventListener(k,tell,true)});addEventListener('focusin',function(e){if(/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)&&!/range|checkbox/.test(e.target.type))e.target.blur()});})();</script>`;

// The slides, the menu and the calculator bring their own English buttons; a Bulgarian preview gets Bulgarian ones
const BG = { 'All': 'Всички', 'Send request': 'Изпрати запитване', 'Save contact': 'Запази контакта', 'Estimated price': 'Приблизителна цена', 'Indicative estimate. The final price is confirmed after we review your request.': 'Приблизителна сметка. Крайната цена се потвърждава, след като видим заявката.' };
const BGJS = `<script>(function(){var w=${JSON.stringify(BG)};function go(){document.querySelectorAll('.go-menu-bar button,.go-est-out *,.go-card-save').forEach(function(e){if(!e.children.length&&w[e.textContent])e.textContent=w[e.textContent]})}go();addEventListener('load',go)})();</script>`;
// One sentence the person can read and change, so the AI follows the look they liked
function style(s) {
  const l = LOOKS[s.layout], f = l.hf.replace(/'/g, '');
  return s.bg ? `Стил: фон ${l.bg}, текст ${l.ink}, акцент ${l.a}, заглавия с шрифт ${f}.` : `Style: background ${l.bg}, text ${l.ink}, accent ${l.a}, headlines in ${f}.`;
}

function guestPreview(app, { renderSite, csp, limiter, cost }) {
  app.get('/preview', limiter, (req, res) => {
    // Only inside our own window: a link to this address opens the window instead of a page that looks like somebody's real site
    if (req.get('sec-fetch-dest') === 'document') return res.redirect(302, '/try?d=' + encodeURIComponent(clean(req.query.d, 300)));
    const s = site({ d: req.query.d, n: req.query.n, look: req.query.look, lang: req.query.lang, kind: req.query.k, layout: req.query.l });
    const f = FORMATS.includes(req.query.f) ? req.query.f : 'website';
    const font = f !== 'website' ? dress(s, f, s.line) : '';
    const meta = JSON.stringify({ goGuest: 'ready', name: s.user.siteName, named: s.named, kind: s.kind, looks: s.looks, style: style(s), ready: f !== 'website' ? undefined : { k: s.kind, l: s.layout, lang: s.bg ? 'bg' : 'en', c: s.city, h: s.user.hours, a: s.user.sellerBio, b: s.user.bookingEnabled, o: s.offers.map(o => [o.title, String(o.price), o.description]) }, cost: cost(f, clean(req.query.d, 600)) }).replace(/</g, '\\u003c');
    let html = renderSite(s.user, s.offers, false);
    if (s.bg && s.city) html = html.split(s.user.category + ' in ' + s.city).join(s.user.category + ', ' + s.city);
    res.set({ 'Content-Security-Policy': csp + "; frame-ancestors 'self'", 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'private, max-age=600' });
    res.send(html.replace(/<head>/i, () => '<head><script>window.goPreview=1</script>' + (font ? `<link rel="stylesheet" href="${font.replace(/&/g, '&amp;')}">` : '')).replace(/<\/body>/i, () => VIEW + (s.bg ? BGJS : '') + `<script>try{parent.postMessage(${meta},location.origin)}catch(e){}</script></body>`));
  });
}
module.exports = { called, guestPreview, site, LAYOUTS, KIND, VIEW, clean, CITIES };
