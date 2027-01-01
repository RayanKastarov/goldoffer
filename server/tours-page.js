'use strict';
// The public tour page: ready example walks, and a box where a visitor describes a place and walks through it at once.
// Everything here uses our own planner and the example photos, so it costs nothing and works when the AI is out of quota.
const placePlan = require('./place-plan');
const tourPhotos = require('./tour-photos');
const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EXAMPLES = { // key: [English name, Bulgarian name, English line, Bulgarian line, description for the planner, cover, light, words for a house built in 3D]
  villa: ['Villa Mira', 'Вила Мира', 'A villa with a pool', 'Вила с басейн', 'villa with a pool, garage, garden and terrace', 'h3d1', 'dusk', ['villa by the sea with 2 floors, a pool and a garage for 2 cars', 'вила край морето на 2 етажа с басейн и гараж за 2 коли']],
  forest: ['House Nox', 'Къща Нокс', 'A black house in the forest with a bunker', 'Черна къща в гората с бункер', 'villa in the forest with a pool, garage and garden', 'h3d2', 'dusk', ['modern black house in the forest with 2 floors, a pool, a bunker, a cinema and a garage for 2 cars, in the evening', 'модерна черна къща в гората на 2 етажа с басейн, бункер, кино и гараж за 2 коли, вечер']],
  chalet: ['Chalet Elva', 'Шале Елва', 'A wooden chalet in the snow', 'Дървено шале в снега', 'chalet in the mountain with a garden and a view', 'h3d3', 'photo', ['wooden chalet in the snow with 2 floors, a library and a garage for 1 car, sunny day', 'дървено шале в снега на 2 етажа с библиотека и гараж за 1 кола, слънчев ден']],
  hotel: ['Hotel Solena', 'Хотел Солена', 'A hotel by the sea', 'Хотел край морето', 'hotel by the sea with a pool and a restaurant', 'hot1', 'photo'],
  garage: ['Garage Nero', 'Гараж Неро', 'A garage for sports cars', 'Гараж за спортни коли', 'garage with sports cars', 'car3', 'photo'],
  restaurant: ['Osteria Lume', 'Остерия Луме', 'Dinner by candlelight', 'Вечеря на свещи', 'restaurant with a bar', 'eat1', 'photo'],
  apartment: ['Loft Nine', 'Лофт Девет', 'A flat above the city', 'Апартамент над града', 'apartment with a terrace and a view', 'live3', 'dusk'],
  office: ['Studio Halden', 'Студио Халден', 'A bright office', 'Светъл офис', 'office', 'off1', 'photo'],
  gym: ['Forge Club', 'Клуб Фордж', 'A gym after dark', 'Фитнес вечер', 'gym', 'gym1', 'night'],
  salon: ['Salon Vela', 'Салон Вела', 'A calm hair salon', 'Спокоен фризьорски салон', 'hair salon', 'hair1', 'photo']
};
const IMG = (name) => '/tours/img/' + name + '.webp';
// Scenes with a photo that really shows them; other photos of the same place only fill up to four
function scenes(name, description, bg) {
  const p = placePlan.plan({ name, description, languageName: bg ? 'Bulgarian' : 'English', shots: 7 }), used = new Set(), about = name + '. ' + description;
  const out = p.shots.map(s => ({ s, src: tourPhotos.pickPhoto(about, s.title + ' ' + s.photo_query, used, true) || tourPhotos.pickPhoto(about, s.title, used, true) }));
  let left = 4 - out.filter(x => x.src).length;
  for (const x of out) if (!x.src && left > 0) { x.src = tourPhotos.pickPhoto(about, x.s.title, used, false); if (x.src) left--; }
  return { kind: p.kind, scenes: out.filter(x => x.src).map(x => ({ title: x.s.title, text: x.s.caption, facts: [], img: IMG(x.src), ...tourPhotos.roomOf({ src: x.src, title: x.s.title, outside: x.s.outside }) })) };
}
function example(key, bg) {
  if (!Object.hasOwn(EXAMPLES, key)) return null; const x = EXAMPLES[key], n = x[bg ? 1 : 0];
  return { name: n, tagline: x[bg ? 3 : 2], light: x[6], ...scenes(x[0], x[4], bg) };
}
function preview(text, bg) {
  const d = String(text || '').replace(/\s+/g, ' ').trim().slice(0, 300); if (d.length < 3) return null;
  const r = scenes('', d, bg); if (r.scenes.length < 2) return { none: true };
  const light = /night|нощ/i.test(d) ? 'night' : /sunset|dusk|evening|залез|вечер/i.test(d) ? 'dusk' : 'photo';
  const names = { home: ['The house', 'Къщата'], flat: ['The apartment', 'Апартаментът'], hotel: ['The hotel', 'Хотелът'], food: ['The restaurant', 'Ресторантът'], garage: ['The garage', 'Гаражът'], office: ['The office', 'Офисът'], shop: ['The shop', 'Магазинът'], gym: ['The gym', 'Фитнесът'], salon: ['The salon', 'Салонът'], clinic: ['The clinic', 'Клиниката'] };
  return { name: (names[r.kind] || ['Your place', 'Твоето място'])[bg ? 1 : 0], tagline: d.length > 70 ? d.slice(0, 67).trim() + '…' : d, light, ...r };
}
const T = {
  en: { title: 'Scroll tours', h: 'Walk into any place by scrolling', p: 'Describe a place and step inside. Look around with the mouse, change the light, turn on the sound.', label: 'Describe the place', ph: 'A villa with a pool and a garage, at sunset', go: 'Walk in', note: 'The preview is free. A house is built in 3D from your words: style, place, colours, floors, rooms and cars. Other places use example photos.', none: 'We have no example photos for that kind of place yet. Try a house, hotel, restaurant, garage, office, shop, gym or salon. AI Studio can make pictures for any place.', ex: 'Ten example tours', exp: 'The places are invented. The first three are 3D houses you can walk through, and every visit builds another one. The photos of the others are examples from Unsplash.', own: 'Make one for your own place', ownp: 'Write what it looks like. You get a page with its own link to send to guests, buyers or clients.', ownb: 'Open AI Studio', home: 'GoldOffer Studio', other: 'Български', try: ['Villa by the sea with a pool and two supercars', 'Wooden chalet in the snow', 'House with a cinema and a bunker', 'Hotel by the sea', 'Restaurant at night'] },
  bg: { title: 'Разходки със скрол', h: 'Влез във всяко място със скрол', p: 'Опиши място и влез вътре. Оглеждай се с мишката, смени светлината, пусни звука.', label: 'Опиши мястото', ph: 'Вила с басейн и гараж, по залез', go: 'Влез вътре', note: 'Прегледът е безплатен. Къщата се строи в 3D по думите ти: стил, място, цветове, етажи, стаи и коли. За другите места има примерни снимки.', none: 'Още нямаме примерни снимки за такова място. Пробвай къща, хотел, ресторант, гараж, офис, магазин, фитнес или салон. AI Studio може да направи снимки за всяко място.', ex: 'Десет примерни разходки', exp: 'Местата са измислени. Първите три са 3D къщи, през които минаваш цял, и при всяко влизане се строи друга. Снимките на останалите са примерни, от Unsplash.', own: 'Направи разходка за твоето място', ownp: 'Напиши как изглежда. Получаваш страница със собствен линк за гости, купувачи или клиенти.', ownb: 'Отвори AI Studio', home: 'GoldOffer Studio', other: 'English', try: ['Вила край морето с басейн и две супер коли', 'Дървена хижа в снега', 'Къща с кино и бункер', 'Хотел на морето', 'Ресторант през нощта'] }
};
const CSS = `*{box-sizing:border-box;margin:0;padding:0}html{background:#15171b;scroll-behavior:smooth}body{background:#15171b;color:#f4f1ea;font:17px/1.6 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}a{color:inherit}
:focus-visible{outline:2px solid #e3b553;outline-offset:3px}
header{position:absolute;z-index:3;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;padding:20px clamp(20px,4vw,56px)}header a{text-decoration:none;font-weight:560;min-height:44px;display:inline-flex;align-items:center}
.hero{position:relative;min-height:min(100svh,900px);display:flex;align-items:flex-end;overflow:hidden;isolation:isolate}.hero .bgs{position:absolute;inset:0;z-index:-1}.hero .bgs img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;animation:walk 24s infinite}
.hero .bgs img:nth-child(1){animation-delay:-1.4s}.hero .bgs img:nth-child(2){animation-delay:4.6s}.hero .bgs img:nth-child(3){animation-delay:10.6s}.hero .bgs img:nth-child(4){animation-delay:16.6s}
@keyframes walk{0%{opacity:0;transform:scale(1)}6%{opacity:1}25%{opacity:1}32%{opacity:0;transform:scale(1.28)}100%{opacity:0;transform:scale(1.28)}}
.hero .bgs:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,15,19,.62),rgba(13,15,19,.2) 34%,rgba(13,15,19,.88) 86%,#15171b)}
.in{width:100%;max-width:1320px;margin:0 auto;padding:130px clamp(20px,4vw,56px) 56px}h1{font-size:clamp(2.5rem,6.4vw,5.6rem);line-height:1;letter-spacing:-.045em;font-weight:560;max-width:13ch;text-wrap:balance}.hero p{max-width:46ch;margin-top:20px;font-size:1.12rem;color:#ddd8cc}
form{margin-top:30px;max-width:760px}label{display:block;font-size:.95rem;margin-bottom:8px;color:#ddd8cc}.f{display:flex;gap:8px;background:rgba(20,23,28,.78);border:1px solid rgba(244,241,234,.28);border-radius:20px;padding:8px}.f:focus-within{border-color:#e3b553}.f input{flex:1;min-width:0;background:none;border:0;color:#fff;font:inherit;padding:0 14px;height:52px;outline:0}.f input::placeholder{color:#a9a599}
.b{font:560 1rem/1 Inter,sans-serif;min-height:52px;padding:0 26px;border:0;border-radius:14px;background:#e3b553;color:#17110a;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;transition:background .2s}.b:hover{background:#f0c86e}
.try{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.try a{font-size:.95rem;text-decoration:none;min-height:44px;display:inline-flex;align-items:center;padding:0 16px;border-radius:99px;border:1px solid rgba(244,241,234,.28);background:rgba(20,23,28,.5)}.try a:hover{border-color:#e3b553}.hero .note{font-size:.92rem;color:#bdb8ac;margin-top:16px;max-width:60ch}.none{background:#3a2d14;border-radius:14px;padding:14px 18px;margin-top:20px;max-width:760px;color:#f6e6c0!important}
section{max-width:1320px;margin:0 auto;padding:clamp(56px,7vw,104px) clamp(20px,4vw,56px)}h2{font-size:clamp(2rem,4vw,3.4rem);line-height:1.05;letter-spacing:-.04em;font-weight:560;text-wrap:balance}section>p{color:#b0aca3;margin-top:12px;max-width:56ch}
.g{display:grid;grid-template-columns:repeat(12,1fr);gap:14px;margin-top:40px}.g a{grid-column:span 4;position:relative;height:340px;border-radius:20px;overflow:hidden;text-decoration:none;display:block;background:#23262c}.g a:nth-child(1){grid-column:span 7;height:460px}.g a:nth-child(2){grid-column:span 5;height:460px}.g a:nth-child(6),.g a:nth-child(7){grid-column:span 3}.g a:nth-child(8){grid-column:span 6}.g a:nth-child(9){grid-column:span 5}.g a:nth-child(10){grid-column:span 7}
.g img{width:100%;height:100%;object-fit:cover;transition:transform 1.4s cubic-bezier(.2,.7,.2,1)}.g a:hover img{transform:scale(1.12)}.g a:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 45%,rgba(10,11,14,.86))}.g span{position:absolute;z-index:1;left:22px;right:22px;bottom:18px;color:#e2ddd1}.g b{display:block;font-size:1.4rem;line-height:1.2;letter-spacing:-.02em;font-weight:560;color:#fff}
.own{display:grid;grid-template-columns:1fr auto;gap:24px;align-items:end;border-top:1px solid rgba(244,241,234,.14)}.own p{color:#b0aca3;margin-top:12px;max-width:52ch}
@media(max-width:860px){.g a,.g a:nth-child(n){grid-column:span 12;height:250px}.own{grid-template-columns:1fr;align-items:start}}@media(max-width:560px){.f{flex-direction:column;padding:10px}.f input{flex:none;width:100%}.in{padding-bottom:36px}}
@media(prefers-reduced-motion:reduce){.hero .bgs img{animation:none}.hero .bgs img:first-child{opacity:1}.g img{transition:none}html{scroll-behavior:auto}}`;
function page({ bg, none, base }) {
  const t = T[bg ? 'bg' : 'en'], q = bg ? '?lang=bg' : '';
  return `<!doctype html><html lang="${bg ? 'bg' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t.title} | GoldOffer Studio</title><meta name="description" content="${e(t.p)}"><link rel="canonical" href="${e(base)}/tours${q}"><link rel="alternate" hreflang="en" href="${e(base)}/tours"><link rel="alternate" hreflang="bg" href="${e(base)}/tours?lang=bg"><meta property="og:title" content="${e(t.h)}"><meta property="og:description" content="${e(t.p)}"><meta property="og:image" content="${e(base) + IMG('h3d1')}"><meta name="theme-color" content="#15171b"><link rel="icon" href="/favicon.svg"><style>${CSS}</style></head><body>
<header><a href="/">${t.home}</a><a href="/tours${bg ? '?lang=en' : '?lang=bg'}" hreflang="${bg ? 'en' : 'bg'}" lang="${bg ? 'en' : 'bg'}">${t.other}</a></header>
<main><div class="hero"><div class="bgs" aria-hidden="true">${['h3d1', 'hot1', 'h3d2', 'eat1'].map((n, i) => `<img src="${IMG(n)}" alt=""${i ? ' loading="lazy"' : ' fetchpriority="high"'}>`).join('')}</div><div class="in"><h1>${t.h}</h1><p>${t.p}</p>${none ? `<p class="none" role="status">${t.none}</p>` : ''}
<form action="/tours/preview" method="get"><label for="d">${t.label}</label><div class="f"><input id="d" name="d" maxlength="300" minlength="3" required placeholder="${e(t.ph)}" autocomplete="off">${bg ? '<input type="hidden" name="lang" value="bg">' : ''}<button class="b" type="submit">${t.go}</button></div></form>
<div class="try">${t.try.map(x => `<a href="/tours/preview?d=${encodeURIComponent(x)}${bg ? '&amp;lang=bg' : ''}">${x}</a>`).join('')}</div><p class="note">${t.note}</p></div></div>
<section><h2>${t.ex}</h2><p>${t.exp}</p><div class="g">${Object.keys(EXAMPLES).map(k => { const x = EXAMPLES[k]; return `<a href="/tours/${k}${q}"><img src="${IMG(x[5])}" alt="" loading="lazy" decoding="async"><span><b>${e(x[bg ? 1 : 0])}</b>${e(x[bg ? 3 : 2])}</span></a>`; }).join('')}</div></section>
<section class="own"><div><h2>${t.own}</h2><p>${t.ownp}</p></div><a class="b" href="/ai-sites">${t.ownb}</a></section></main></body></html>`;
}
module.exports = { EXAMPLES, example, preview, page };
