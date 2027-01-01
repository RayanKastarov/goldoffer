'use strict';
// "All buildings" on /tours: every building that has a name of its own (house-names.txt), with a small picture of what its link opens.
// The link carries the words, the number of the building and daylight, so the picture and the tour agree. The pictures: media/tour/bld<name>.webp.
const N = require('./house-names');
const e = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const GROUPS = [ // [key, English, Bulgarian, the kinds (or kind:own program) in it]
  ['faith', 'Mosques and churches', 'Храмове', 'church mosque bunker:crypt'],
  ['culture', 'Museums and stages', 'Музеи и култура', 'museum library cinema'],
  ['transport', 'Transport and storage', 'Транспорт и складове', 'mall:terminal garage storage'],
  ['castles', 'Palaces and castles', 'Дворци и замъци', 'palace castle'],
  ['sport', 'Sport and pools', 'Спорт и басейни', 'gym stadium spa'],
  ['homes', 'Homes', 'Домове', 'home flat block'],
  ['industry', 'Factories and energy', 'Заводи и енергия', 'factory'],
  ['stay', 'Hotels and food', 'Хотели и ресторанти', 'hotel restaurant'],
  ['offices', 'Offices and public', 'Офиси и държавни', 'office block:prison block:barracks'],
  ['shops', 'Shops', 'Магазини', 'shop mall showroom'],
  ['health', 'Hospitals and labs', 'Болници и лаборатории', 'clinic'],
  ['schools', 'Schools', 'Училища', 'school'],
  ['under', 'Under ground and water', 'Под земята и водата', 'bunker submarine station']
];
const OF = new Map(GROUPS.flatMap(g => g[3].split(' ').map(k => [k, g[0]])));
const groupOf = (r) => (r.mark === 'pins' ? 'sport' : '') || OF.get(r.kind + ':' + r.fit) || OF.get(r.kind) || 'homes';
const seedOf = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h % 99991 + 1; };
const pic = (r) => 'bld' + r.en.toLowerCase().replace(/[^a-z0-9]/g, '');
const big = (s) => s[0].toUpperCase() + s.slice(1);
/* one of each group after another, so the first screen shows how different they are */
const LIST = (() => { const by = new Map(GROUPS.map(g => [g[0], []])); for (const r of N.ROWS) by.get(groupOf(r)).push(r); for (const [g, en] of [['faith', 'mosque'], ['sport', 'bowling alley'], ['transport', 'airport'], ['culture', 'opera house']]) { const a = by.get(g), k = a && a.findIndex(r => r.en === en); if (k > 0) a.unshift(...a.splice(k, 1)); } const out = []; for (let i = 0; out.length < N.ROWS.length; i++) for (const a of by.values()) if (a[i]) out.push(a[i]); return out; })();
const FIRST = 24;
const href = (r, lang) => '/tours/preview?d=' + encodeURIComponent(r.en) + '&s=' + seedOf(r.en) + '&t=day' + (lang && lang !== 'en' ? '&lang=' + lang : '');
const T = {
  en: { h: 'All %n buildings', p: 'Pick one and walk through it. Each has the rooms it needs and looks like what it is.', s: 'Search a building', ph: 'mosque, bowling, airport', all: 'All', more: 'Show more', none: 'No building with that name. Describe it in the box at the top and it will be built.', n: 'buildings' },
  bg: { h: 'Всички %n сгради', p: 'Избери една и мини през нея. Всяка има стаите, които са ѝ нужни, и изглежда като това, което е.', s: 'Търси сграда', ph: 'джамия, боулинг, летище', all: 'Всички', more: 'Покажи още', none: 'Няма сграда с това име. Опиши я в полето най-горе и ще бъде построена.', n: 'сгради' }
};
const CSS = `.al-t{display:flex;gap:16px 28px;flex-wrap:wrap;align-items:end;margin-top:30px}.al-t label{margin:0 0 8px}.al-t input{width:min(420px,100%);height:52px;border-radius:14px;border:1px solid rgba(244,241,234,.28);background:#1c1f24;color:#fff;font:inherit;padding:0 18px;outline:0}.al-t input:focus{border-color:#e3b553}.al-t>div{flex:1 1 300px}.al-t output{color:#b0aca3;padding-bottom:13px}
.al-c{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}.al-c button{font:inherit;font-size:.95rem;color:#f4f1ea;min-height:44px;padding:0 16px;border-radius:99px;border:1px solid rgba(244,241,234,.22);background:none;cursor:pointer;white-space:nowrap}.al-c button:hover{border-color:#e3b553}.al-c button[aria-pressed=true]{background:#f4f1ea;color:#15171b;border-color:#f4f1ea}
.al{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:22px 14px;margin-top:28px;list-style:none}.al li[hidden]{display:none}.al a{display:block;text-decoration:none;line-height:1.35;overflow-wrap:break-word;hyphens:auto}.al img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover;border-radius:14px;background:#23262c;margin-bottom:10px;transition:opacity .2s}.al a:hover img{opacity:.82}.al-m{margin-top:34px}.al-m[hidden],.al-n[hidden]{display:none}
@media(max-width:560px){.al{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 10px}.al a{font-size:.95rem}.al-c{flex-wrap:nowrap;overflow-x:auto;margin-inline:-20px;padding:2px 20px;scrollbar-width:none}.al-c::-webkit-scrollbar{display:none}.al-t output{padding:0}}`;
/* the list works without the script too: then all of it is shown */
const JS = `(function(){var U=document.getElementById('al'),L=[].slice.call(U.children),I=document.getElementById('al-q'),B=document.getElementById('al-m'),O=document.getElementById('al-o'),E=document.getElementById('al-n'),C=[].slice.call(document.querySelectorAll('.al-c button')),g='',n=${FIRST},P=function(s){return s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'')};
function go(){var q=P(I.value).trim(),k=0,s=0;L.forEach(function(l){var ok=(!g||l.dataset.g===g)&&(!q||P(l.dataset.s).indexOf(q)>=0);if(ok)k++;var v=ok&&s<n;if(v)s++;l.hidden=!v});O.textContent=k+' '+O.textContent.replace(/^[0-9 ]+/,'');B.hidden=k<=n;E.hidden=k>0}
C.forEach(function(b){b.onclick=function(){g=b.dataset.g;n=${FIRST};C.forEach(function(c){c.setAttribute('aria-pressed',c===b)});go()}});I.oninput=function(){n=${FIRST};go()};B.onclick=function(){var a=n;n+=${FIRST * 2};go();var v=L.filter(function(l){return !l.hidden})[a];if(v)v.firstChild.focus({preventScroll:true})};go()})()`;
function section(lang, tr) { /* tr: the translation of an English text; English and Bulgarian are written here */
  const bg = lang === 'bg', t = {}; for (const k in T.en) t[k] = e(bg ? T.bg[k] : tr(T.en[k])); t.h = t.h.replace('%n', LIST.length);
  return `<section id="all"><h2>${t.h}</h2><p>${t.p}</p><div class="al-t"><div><label for="al-q">${t.s}</label><input id="al-q" type="search" placeholder="${t.ph}" autocomplete="off"></div><output id="al-o" for="al-q" >${t.n}</output></div>
<div class="al-c"><button type="button" data-g="" aria-pressed="true">${t.all}</button>${GROUPS.map(g => `<button type="button" data-g="${g[0]}" aria-pressed="false">${e(bg ? g[2] : tr(g[1]))}</button>`).join('')}</div>
<ul class="al" id="al">${LIST.map(r => { const name = big(bg ? r.bg : tr(big(r.en))); return `<li data-g="${groupOf(r)}" data-s="${e((r.bg + ' ' + r.en + (bg || lang === 'en' ? '' : ' ' + name)).toLowerCase())}"><a rel="nofollow" href="${e(href(r, lang))}"><img src="/tours/img/${pic(r)}.webp" alt="" width="480" height="320" loading="lazy" decoding="async">${e(name)}</a></li>`; }).join('')}</ul>
<p class="al-n" id="al-n" role="status" hidden>${t.none}</p><button type="button" class="b al-m" id="al-m" hidden>${t.more}</button></section><script>${JS}</script>`;
}
/* every English text of the section, for the translations */
const ROWS = [Object.values(T.en), GROUPS.map(g => g[1])], NAMES = LIST.map(r => r.en).sort();
module.exports = { section, ROWS, NAMES, CSS, LIST, GROUPS, groupOf, pic, href, seedOf, count: LIST.length };
