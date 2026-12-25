'use strict';
// The other things AI Studio makes (presentation, brochure, menu, card, calculator, 3D showcase), laid out for the free preview.
// Each one uses the same page conventions as the finished versions, so the same engine turns the slides, folds the pages and adds up the prices.
const { LOOKS } = require('./site-design');
const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FORMATS = ['presentation', 'brochure', 'showcase', 'menu', 'card', 'estimator'];
const W = {
  en: { do: 'What we do', price: 'Prices', how: 'How it works', steps: [['Write to us', 'One short message is enough.'], ['We agree on the details', 'Day, price and what you need.'], ['You get it done', 'On time, the way we said.']], talk: 'Let us talk', in: 'Inside', fav: 'Favourites', all: 'Our offers', drinks: 'Drinks', dr: [['Sparkling water', 2], ['Homemade lemonade', 3.8], ['Espresso', 2.2], ['Fresh orange juice', 4.5]], person: 'Your Name', phone: 'Phone', mail: 'Email', site: 'Website', calc: 'Work out your price', calcp: 'Move the slider and tick what you need. The total changes at once.', qty: 'pcs', from: 'from', see: 'Order or book' },
  bg: { do: 'Какво правим', price: 'Цени', how: 'Как става', steps: [['Пишеш ни', 'Едно кратко съобщение е достатъчно.'], ['Уточняваме', 'Ден, цена и какво ти трябва.'], ['Готово', 'Навреме и както сме се разбрали.']], talk: 'Да поговорим', in: 'Вътре', fav: 'Любими', all: 'Нашите оферти', drinks: 'Напитки', dr: [['Газирана вода', 2], ['Домашна лимонада', 3.8], ['Еспресо', 2.2], ['Прясно изстискан портокал', 4.5]], person: 'Твоето име', phone: 'Телефон', mail: 'Имейл', site: 'Сайт', calc: 'Сметни си цената', calcp: 'Мести плъзгача и отбележи какво ти трябва. Сумата се сменя веднага.', qty: 'бр.', from: 'от', see: 'Поръчай или запази' }
};
const eur = (n) => (Number(n) >= 1000 ? Math.round(n).toLocaleString('en-US').replace(/,/g, ' ') : Number(n).toFixed(2)) + ' €';
const img = (o, now) => `<img src="${e(o.imageUrl)}" alt="${e(o.title)}"${now ? '' : ' loading="lazy"'}>`;

const base = (l) => `:root{--bg:${l.bg};--k:${l.ink};--pn:${l.panel};--ln:${l.line};--ac:${l.a};--on2:${l.on};--b2:${l.b};--onb:${l.onb};--s2:${l.s};--si:${l.si};--rr:${l.r};--rb:${l.rb}}
body{background:var(--bg)!important;color:var(--k)!important;font-family:${l.bf},system-ui,sans-serif!important}
.ai-original{font-size:17px;line-height:1.55}.ai-original h1,.ai-original h2,.ai-original h3,.ai-original .n{font-family:${l.hf},'Segoe UI',sans-serif!important;font-weight:${l.hw}!important;letter-spacing:${l.ls}!important;line-height:${l.lh}!important;margin:0;text-wrap:balance${l.up ? ';text-transform:uppercase' : ''}${l.it ? ';font-style:italic' : ''}}
.ai-original p{margin:0}.ai-original img{display:block;width:100%;height:100%;object-fit:cover;max-height:none!important}
.go-qr-fab{display:none!important}.go-deck-ui button,.go-dk-ppt{border-color:rgba(255,255,255,.5)!important;color:#fff!important}.go-dk-dots button.on{background:#fff!important}.go-dk-bar i,.go-showbar{background:var(--ac)!important}.go-dk-ppt{display:none!important}`;

const MAKE = {
  presentation(c, l, t) {
    const [a, b, d] = c.offers;
    return {
      html: `<section class="go-slide s1"><div><h1>${e(c.name)}</h1><p>${e(c.story)}</p></div><figure>${img(a, 1)}</figure></section>
<section class="go-slide s2"><h2>${t.do}</h2><div>${c.offers.slice(0, 3).map(o => `<article><h3>${e(o.title)}</h3><p>${e(o.description || c.line)}</p></article>`).join('')}</div></section>
<section class="go-slide s3"><figure>${img(b)}</figure><h2>${e(c.line)}</h2></section>
<section class="go-slide s4"><h2>${t.price}</h2><ul>${c.offers.map(o => `<li><b>${e(o.title)}</b><span class="n">${eur(o.price)}</span></li>`).join('')}</ul></section>
<section class="go-slide s5"><figure>${img(d)}</figure><div><h2>${t.how}</h2><ol>${t.steps.map(s => `<li><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join('')}</ol></div></section>
<section class="go-slide s6"><h2>${t.talk}</h2><p>${e(c.name)}</p><p>${e([c.city, c.hours].filter(Boolean).join('. '))}</p></section>`,
      css: `.go-slide{padding:clamp(28px,6vw,96px);padding-bottom:88px!important;background:var(--bg);color:var(--k)}.go-slide figure{margin:0}
.ai-original h1{font-size:clamp(2.6rem,7.4vw,7rem)!important}.ai-original h2{font-size:clamp(2.2rem,5.6vw,5.2rem)!important}.ai-original h3{font-size:clamp(1.3rem,2vw,2rem)!important}
.s1.go-slide{padding:0!important}.s1{display:grid!important;grid-template-columns:1.05fr 1fr}.s1>div{align-self:center;padding:clamp(28px,6vw,96px)}.s1 p{margin-top:26px;font-size:clamp(1.05rem,1.6vw,1.5rem);max-width:32ch}.s1 figure{height:100vh}
.s2>div{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(20px,4vw,64px);margin-top:clamp(30px,7vh,90px)}.s2 article{border-top:2px solid currentColor;padding-top:20px}.s2 article p{margin-top:12px;font-size:1.15rem;max-width:28ch}.go-slide.s2{background:var(--s2);color:var(--si)}
.s3.go-slide{padding:0!important}.s3 figure{position:absolute;inset:0}.s3 figure:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 20%,rgba(8,9,12,.82))}.s3 h2{position:relative;color:#fff!important;margin-top:auto!important;padding:clamp(28px,6vw,96px);padding-bottom:110px;max-width:18ch;font-size:clamp(2rem,4.8vw,4.6rem)!important}
.s4 ul{list-style:none;margin:clamp(24px,5vh,60px) 0 0;padding:0}.s4 li{display:flex;justify-content:space-between;align-items:baseline;gap:20px;border-top:1px solid var(--ln);padding:clamp(12px,2.4vh,24px) 0;font-size:clamp(1.1rem,1.9vw,1.8rem)}.s4 li b{font-weight:600}.s4 .n{font-size:clamp(1.3rem,2.6vw,2.6rem);white-space:nowrap}
.s5{display:grid!important;grid-template-columns:.8fr 1fr;padding:0!important}.s5 figure{height:100vh}.s5>div{align-self:center;padding:clamp(28px,5vw,80px)}.s5 h2{font-size:clamp(2rem,4.2vw,4rem)!important}.s5 ol{list-style:none;padding:0;margin:clamp(20px,5vh,54px) 0 0;display:grid;gap:clamp(16px,3vh,32px)}.s5 li p{margin-top:6px;font-size:1.08rem}
.go-slide.s6{background:var(--ac);color:var(--on2)}.s6 h2{font-size:clamp(3rem,10vw,10rem)!important}.s6 p{font-size:clamp(1.1rem,1.8vw,1.7rem);margin-top:14px!important}.s6 h2+p{margin-top:clamp(20px,5vh,50px)!important;font-weight:700}
@media(max-width:720px){.s1,.s5{grid-template-columns:1fr!important;grid-template-rows:auto 1fr}.s1 figure{height:auto;min-height:44vh}.s5 figure{height:30vh}.s2>div{grid-template-columns:1fr;gap:18px;margin-top:24px}.s1>div,.s5>div{padding:30px 24px}}`
    };
  },
  brochure(c, l, t) {
    const [a, b, d, f] = c.offers, page = (o, k) => `<section class="go-bpage bp ${k}"><figure>${img(o)}</figure><div><h2>${e(o.title)}</h2><p>${e(o.description || c.line)}</p><b class="n">${eur(o.price)}</b></div></section>`;
    return {
      html: `<section class="go-bpage bc"><figure>${img(a, 1)}</figure><div><h1>${e(c.name)}</h1><p>${e(c.kind)}${c.city ? ', ' + e(c.city) : ''}</p></div></section>
<section class="go-bpage bi"><h2>${t.in}</h2><ul>${c.offers.map((o, i) => `<li><b>${e(o.title)}</b><span class="n">${i + 3}</span></li>`).join('')}</ul><p>${e(c.story)}</p></section>
${page(a, 'l')}${page(b, 'r')}${page(d, 'l')}${page(f, 'r')}
<section class="go-bpage bz"><h2>${t.talk}</h2><p>${e([c.city, c.hours].filter(Boolean).join('. '))}</p><b>${e(c.name)}</b></section>`,
      css: `body{background:color-mix(in srgb,var(--k) 16%,var(--bg))!important}.go-bpage{background:var(--bg);color:var(--k);padding:0!important}.go-bpage figure{margin:0}
body.go-book-on .go-deck-item{inset:3vh 0 74px!important;margin:auto!important;width:min(1060px,calc(100% - 24px))!important;height:auto!important;border-radius:4px;overflow:hidden!important}
.ai-original h1{font-size:clamp(2.4rem,6vw,5.6rem)!important}.ai-original h2{font-size:clamp(2rem,4.6vw,4.2rem)!important}
.bc figure{position:absolute;inset:0}.bc figure:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(8,9,12,.08) 30%,rgba(8,9,12,.84))}.bc>div{position:relative;margin-top:auto;padding:clamp(24px,5vw,64px);color:#fff}.bc h1{color:#fff!important}.bc p{margin-top:12px!important;font-size:1.2rem;color:#fff}
.go-bpage.bi{padding:clamp(28px,6vw,80px)!important;background:var(--s2);color:var(--si)}.bi ul{list-style:none;padding:0;margin:clamp(20px,5vh,48px) 0}.bi li{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid color-mix(in srgb,currentColor 30%,transparent);padding:14px 0;font-size:1.25rem}.bi li .n{font-size:1.6rem}.bi p{max-width:52ch;font-size:1.1rem}
.bp{display:grid!important;grid-template-columns:1.15fr 1fr}.bp figure{height:100%;min-height:0;overflow:hidden}.bp>div{align-self:center;padding:clamp(24px,4.4vw,64px)}.bp.r figure{order:2}.bp p{margin:16px 0 26px!important;font-size:1.2rem;max-width:30ch}.bp .n{font-size:clamp(1.8rem,3.4vw,3rem);color:var(--k)}
.go-bpage.bz{background:var(--ac);color:var(--on2);padding:clamp(28px,6vw,80px)!important}.bz h2{font-size:clamp(2.8rem,8vw,7.6rem)!important}.bz p{margin:24px 0 8px!important;font-size:1.25rem}.bz b{font-size:1.25rem}
@media(max-width:720px){.bp{grid-template-columns:1fr!important;grid-template-rows:52% 1fr}.bp.r figure{order:0}.bp>div{align-self:start}.bp p{margin:10px 0 16px!important}}`
    };
  },
  showcase(c, l, t) {
    const [a, b, d, f] = c.offers;
    return {
      html: `<section class="w0"><figure>${img(a, 1)}</figure><h1>${e(c.name)}</h1><p>${e(c.story)}</p></section>
<section class="w1"><p>${e(c.line)}</p></section>
${[b, d, f].map((o, i) => `<section class="w2 k${i}"><figure>${img(o)}</figure><div><h2>${e(o.title)}</h2><p>${e(o.description || c.line)}</p></div></section>`).join('')}
<section class="w3"><h2>${t.talk}</h2><a href="#">${t.see}</a><p>${e([c.city, c.hours].filter(Boolean).join('. '))}</p></section>`,
      css: `.ai-original{overflow:clip}.ai-original section{position:relative;min-height:100vh;display:flex;flex-direction:column}.ai-original figure{margin:0}
.w0{justify-content:flex-end;padding:clamp(24px,5vw,80px);color:#fff;overflow:hidden}.w0 figure{position:absolute;inset:0;z-index:-1}.w0 figure img{animation:gz 14s cubic-bezier(.2,.6,.2,1) both}.w0 figure:after{content:"";position:absolute;inset:0;background:linear-gradient(rgba(8,9,12,.2),rgba(8,9,12,.1) 40%,rgba(8,9,12,.86))}@keyframes gz{from{transform:scale(1.22)}}
.w0 h1{font-size:clamp(3rem,11.5vw,11rem)!important;color:#fff!important}.w0 p{margin-top:18px!important;font-size:clamp(1.1rem,1.7vw,1.5rem);max-width:44ch;color:#fff}
.w1{align-items:center;justify-content:center;background:var(--s2);color:var(--si);padding:clamp(28px,8vw,140px)}.w1 p{font-family:${l.hf},sans-serif;font-weight:${l.hw};font-size:clamp(2rem,5.6vw,5.4rem);line-height:1.08;letter-spacing:${l.ls};max-width:18ch;text-align:center;text-wrap:balance}
.w2{display:grid!important;grid-template-columns:1.5fr 1fr;align-items:center;gap:clamp(20px,5vw,90px);padding:clamp(20px,4vw,60px)}.w2 figure{height:84vh;border-radius:var(--rr);overflow:hidden;clip-path:inset(0 round var(--rr))}.w2 h2{font-size:clamp(2.2rem,5vw,5rem)!important}.w2 p{margin-top:18px!important;font-size:1.3rem;max-width:26ch}.w2.k1{grid-template-columns:1fr 1.5fr}.w2.k1 figure{order:2}
@supports(animation-timeline:view()){.w2 figure img{animation:gp linear both;animation-timeline:view()}@keyframes gp{from{transform:scale(1.35) translateY(-7%)}to{transform:scale(1.05) translateY(5%)}}}
.w3{align-items:center;justify-content:center;gap:28px;background:var(--ac);color:var(--on2);text-align:center;padding:40px 24px}.w3 h2{font-size:clamp(3rem,11vw,11rem)!important}.w3 a{display:inline-flex;align-items:center;min-height:58px;padding:0 34px;border-radius:var(--rb);background:var(--on2);color:var(--ac);font-weight:700;text-decoration:none;font-size:1.1rem}
@media(max-width:760px){.w2,.w2.k1{grid-template-columns:1fr!important;align-content:center;gap:22px;min-height:auto!important}.w2 figure{height:62vh}.w2.k1 figure{order:0}}@media(prefers-reduced-motion:reduce){.w0 figure img,.w2 figure img{animation:none!important}}`
    };
  },
  menu(c, l, t) {
    const item = (o) => `<article class="go-menu-item" data-price="${o.price}">${o.imageUrl ? `<figure>${img(o)}</figure>` : ''}<h3>${e(o.title)}</h3>${o.description ? `<p>${e(o.description)}</p>` : ''}</article>`;
    return {
      html: `<header class="mh"><figure>${img(c.offers[0], 1)}</figure><h1>${e(c.name)}</h1><p>${e(c.line)}</p><small>${e(c.hours)}</small></header>
<section class="go-menu-cat" data-name="${c.food ? t.fav : t.all}"><h2>${c.food ? t.fav : t.all}</h2>${c.offers.map(item).join('')}</section>
${c.food ? `<section class="go-menu-cat" data-name="${t.drinks}"><h2>${t.drinks}</h2>${t.dr.map(([title, price]) => item({ title, price })).join('')}</section>` : ''}`,
      css: `.ai-original.ai-original{max-width:800px;margin:0 auto;padding:0 20px 90px}.mh{position:relative;margin:0 max(-20px,calc(50% - 50vw)) 24px;min-height:46vh;display:flex;flex-direction:column;justify-content:flex-end;padding:28px 24px;color:#fff;overflow:hidden;border-radius:0 0 var(--rr) var(--rr)}.mh figure{position:absolute;inset:0;margin:0;z-index:0}.mh figure:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent,rgba(8,9,12,.86))}.mh>*:not(figure){position:relative;color:#fff}.mh h1{font-size:clamp(2.4rem,9vw,4.8rem)!important;color:#fff!important}.mh p{margin-top:8px}.mh small{margin-top:10px;font-size:.98rem}
.go-menu-bar{display:flex;gap:8px;flex-wrap:wrap;padding:6px 0}.go-menu-bar button{text-transform:none!important;border:1px solid var(--ln);background:none;color:inherit;font:600 1rem/1 inherit;font-family:inherit;padding:14px 20px;border-radius:var(--rb);cursor:pointer}.go-menu-bar button.on{background:var(--k);color:var(--bg);border-color:var(--k)}.go-menu-print{display:none!important}
.go-menu-cat h2{font-size:clamp(1.9rem,6vw,3rem)!important;margin:34px 0 6px}.go-menu-item{display:grid;grid-template-columns:auto 1fr auto;column-gap:18px;align-items:center;border-top:1px solid var(--ln);padding:16px 0}.go-menu-item figure{margin:0;width:84px;height:84px;border-radius:calc(var(--rr)*.6);overflow:hidden;grid-row:1/3}.go-menu-item h3{font-size:1.28rem!important;grid-column:2;align-self:end}.go-menu-item:not(:has(p)) h3{align-self:center}.go-menu-item p{grid-column:2;margin-top:4px;align-self:start}.go-menu-item .go-menu-price{grid-column:3;grid-row:1/3;font-weight:700;font-size:1.15rem;white-space:nowrap}`
    };
  },
  card(c, l, t) {
    return {
      html: `<figure class="cb">${img(c.offers[0], 1)}</figure><div class="go-card" data-name="${t.person}" data-company="${e(c.name)}"><figure>${img(c.offers[1], 1)}</figure><h1>${t.person}</h1><p>${e(c.name)}</p><p>${e([c.kind, c.city].filter(Boolean).join(', '))}</p><nav><a href="#">${t.phone}</a><a href="#">${t.mail}</a><a href="#">${t.site}</a></nav></div>`,
      css: `.ai-original{min-height:100vh;display:grid;place-items:center;padding:28px 18px;position:relative;isolation:isolate}.cb{position:absolute;inset:0;margin:0;z-index:-1;overflow:hidden}.cb img{filter:blur(18px) brightness(.62);transform:scale(1.15)}
.go-card{width:min(430px,100%);background:var(--bg);color:var(--k);border-radius:calc(var(--rr) + 6px);overflow:hidden;padding:0 30px 30px;box-shadow:0 40px 90px rgba(0,0,0,.45)}.ai-original .go-card>figure{margin:0 -30px 26px;max-width:none;height:230px;overflow:hidden}.go-card h1{font-size:2.6rem!important}.go-card p{margin-top:8px!important;font-size:1.08rem}.go-card nav{display:grid;gap:0;margin:22px 0 20px}.go-card nav a{padding:15px 0;border-top:1px solid var(--ln);text-decoration:none;font-weight:600}
.go-card-save{width:100%;min-height:54px;border:0;border-radius:var(--rb);background:var(--ac);color:var(--on2);font:700 1.05rem inherit;font-family:inherit;cursor:pointer}`
    };
  },
  estimator(c, l, t) {
    const [a, ...o] = [...c.offers].sort((x, y) => x.price - y.price), big = a.price > 400;
    return {
      html: `<header><h1>${t.calc}</h1><p>${t.calcp}</p></header><div class="go-est" data-base="0"><figure>${img(c.offers[0], 1)}</figure><div class="go-est-row" data-label="${e(a.title)}" data-unit="${t.qty}" data-min="1" data-max="${big ? 5 : 20}" data-step="1" data-default="2" data-price="${a.price}"></div>${o.map(x => `<div class="go-est-opt" data-label="${e(x.title)}" data-price="${x.price}"></div>`).join('')}<div class="go-est-ui"></div></div>`,
      css: `.ai-original{max-width:1180px;margin:0 auto;padding:clamp(28px,5vw,72px) 22px 90px}.ai-original h1{font-size:clamp(2.4rem,6.4vw,5.8rem)!important}.ai-original header p{margin-top:14px!important;font-size:1.2rem;max-width:44ch}
.ai-original .go-est{max-width:none;padding:0;margin:clamp(26px,5vw,56px) 0 0;display:grid;grid-template-columns:1fr 1.05fr;gap:clamp(20px,4vw,56px);align-items:stretch}.go-est>figure{margin:0;border-radius:var(--rr);overflow:hidden;min-height:260px}.go-est-row,.go-est-opt{display:none}.go-est-panel{display:grid;gap:6px;background:var(--pn);border-radius:var(--rr);padding:clamp(20px,3vw,38px)}
.go-est-top{display:flex;justify-content:space-between;font-size:1.15rem;font-weight:600}.go-est-ctl input{width:100%;height:44px;accent-color:var(--ac)}.go-est-chk{display:flex;align-items:center;gap:14px;border-top:1px solid var(--ln);padding:15px 0;font-size:1.08rem;cursor:pointer}.go-est-chk input{width:22px;height:22px;accent-color:var(--ac)}.go-est-chk em{margin-left:auto;font-style:normal;font-weight:700;white-space:nowrap}
.go-est-out{border-top:1px solid var(--ln);padding-top:18px}.go-est-total{font-family:${l.hf},sans-serif;font-weight:${l.hw};font-size:clamp(2.4rem,5vw,4.2rem);line-height:1.1}.go-est-note{display:block;margin:8px 0 18px;font-size:.98rem}.go-est-send{width:100%;min-height:56px;border:0;border-radius:var(--rb);background:var(--ac);color:var(--on2);font:700 1.08rem inherit;font-family:inherit;cursor:pointer}
@media(max-width:760px){.ai-original .go-est{grid-template-columns:1fr}.go-est>figure{height:220px}}`
    };
  }
};
const FOOD = ['pizza', 'burger', 'sushi', 'icecream', 'cafe', 'cakes', 'bakery', 'restaurant'];
// Turns the preview site into one of the other formats. Houses and hotels get the real 3D walk, everything else a photo story.
function dress(s, format, line) {
  const u = s.user, l = LOOKS[s.layout] || LOOKS.mono, t = W[s.bg ? 'bg' : 'en'];
  const page = MAKE[format]({ name: u.siteName, story: u.sellerBio, line, kind: u.category, city: u.city, hours: u.hours, food: FOOD.includes(s.kind), offers: s.offers }, l, t);
  u.aiGenerated = true;
  u.aiPage = { format, html: '<div class="ai-original">' + page.html + '</div>', css: base(l) + page.css, palette: { bg: l.bg, panel: l.panel, text: l.ink, a: l.a, b: l.b } };
  if (format === 'showcase' && s.kind === 'house') { u.aiPage.scene3d = { scenePreset: 'luxury-villa', accent: '#d4a53a' }; u.aiPage.villa = { name: u.siteName, tagline: String(u.city || '').slice(0, 60), stops: [], stats: [] }; }
  return 'https://fonts.googleapis.com/css2?family=' + l.gf + '&display=swap';
}
module.exports = { FORMATS, dress };
