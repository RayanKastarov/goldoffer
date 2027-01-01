'use strict';
// The languages of /tours. English is the official one; the visitor picks another from the menu.
// English and Bulgarian are written in the page. The languages with a file in lang/ have every word of the page; the rest are filled by the translator.
const fs = require('fs'), path = require('path');
const LANGS = [['en', 'English'], ['bg', 'Български'], ['ar', 'العربية'], ['zh', '中文'], ['hr', 'Hrvatski'], ['cs', 'Čeština'], ['da', 'Dansk'], ['de', 'Deutsch'], ['el', 'Ελληνικά'], ['es', 'Español'], ['et', 'Eesti'], ['fa', 'فارسی'], ['fi', 'Suomi'], ['fr', 'Français'], ['he', 'עברית'], ['hi', 'हिन्दी'], ['hu', 'Magyar'], ['id', 'Indonesia'], ['it', 'Italiano'], ['ja', '日本語'], ['ka', 'ქართული'], ['kk', 'Қазақша'], ['ko', '한국어'], ['lt', 'Lietuvių'], ['lv', 'Latviešu'], ['mk', 'Македонски'], ['nl', 'Nederlands'], ['no', 'Norsk'], ['pl', 'Polski'], ['pt', 'Português'], ['ro', 'Română'], ['ru', 'Русский'], ['sk', 'Slovenčina'], ['sl', 'Slovenščina'], ['sq', 'Shqip'], ['sr', 'Српски'], ['sv', 'Svenska'], ['th', 'ไทย'], ['tr', 'Türkçe'], ['uk', 'Українська'], ['ur', 'اردو'], ['vi', 'Tiếng Việt']];
const CODES = new Set(LANGS.map(l => l[0])), RTL = new Set(['ar', 'fa', 'he', 'ur']);
const FILE = (l) => path.join(__dirname, 'lang', 'tours-' + l + '.txt');
const WRITTEN = LANGS.map(l => l[0]).filter(l => fs.existsSync(FILE(l)));
const pick = (v) => CODES.has(v) ? v : 'en';
const big = (s) => s ? s[0].toUpperCase() + s.slice(1) : s;
// rows: the English texts in the order of the lines of a file; names: the English building names, sorted, 15 on a line
const made = new Map();
function dict(lang, rows, names) {
  if (made.has(lang)) return made.get(lang); const m = {};
  if (WRITTEN.includes(lang)) { const en = [...rows]; for (let i = 0; i < names.length; i += 15) en.push(names.slice(i, i + 15)); const L = fs.readFileSync(FILE(lang), 'utf8').trim().split(/\r?\n/);
    if (L.length !== en.length) throw new Error('tours-' + lang + '.txt: ' + L.length + ' lines, ' + en.length + ' expected');
    en.forEach((r, i) => { const w = L[i].split('|'); if (w.length !== r.length) throw new Error('tours-' + lang + '.txt line ' + (i + 1) + ': ' + w.length + ' texts, ' + r.length + ' expected'); r.forEach((k, j) => { m[k] = w[j].trim(); }); }); }
  made.set(lang, m); return m;
}
// A look-up that also finds "Mosque" and "The mosque" under "mosque"
const reader = (m) => (s) => { if (typeof s !== 'string' || !s) return s; if (m[s]) return m[s]; const low = s[0].toLowerCase() + s.slice(1), bare = low.replace(/^the /, ''); return m[low] ? big(m[low]) : m[big(s)] ? m[big(s)] : bare !== low && (m[bare] || m[big(bare)]) ? big(m[bare] || m[big(bare)]) : s; };
// The words of a visitor who writes in their own language: the name of the building goes to the builder in English
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function toEnglish(text, m, names) { const t = ' ' + plain(text).replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' '; let best = null; for (const n of names) if (m[n]) { const k = plain(m[n]).replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); if (k.length < 3) continue; const whole = t.indexOf(' ' + k + ' '), at = whole >= 0 ? whole : t.indexOf(' ' + k); /* a whole word first, then the one that is said first, then the longer one */ if (at >= 0) { const c = [n, whole >= 0 ? 0 : 1, at, -k.length]; if (!best || (c[1] - best[1] || c[2] - best[2] || c[3] - best[3]) < 0) best = c; } } return best ? best[0] + ', ' + text : text; }
// Texts that are still missing are asked for from the open page, 40 at a time, and put in place as they come
const fill = (lang, missing) => !missing.length ? '' : `<script>(function(){var W=${JSON.stringify(missing).replace(/</g, '\\u003c')},M={};function put(){var w=document.createTreeWalker(document.body,4),n,p,v;while(n=w.nextNode()){p=n.parentNode;if(/^(SCRIPT|STYLE|OPTION)$/.test(p.nodeName))continue;v=M[n.nodeValue.trim().replace(/\\b${'\\d{3}'}\\b/,'%n')]||M[n.nodeValue.trim()];if(v){n.nodeValue=v.replace('%n',document.querySelectorAll('#al li').length);p=p.closest('#al li');if(p)p.dataset.s+=' '+v.toLowerCase()}}document.querySelectorAll('input[placeholder]').forEach(function(i){if(M[i.placeholder])i.placeholder=M[i.placeholder]});var o=document.getElementById('al-o');if(o&&M.buildings)o.textContent=o.textContent.replace('buildings',M.buildings);M={}}
(async function(){for(var i=0,bad=0,k=14;i<W.length&&bad<2;i+=k,k=40){try{var r=await fetch('/api/i18n/page',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({lang:${JSON.stringify(lang)},strings:W.slice(i,i+k)})}),d=await r.json();M=d.map||{};bad=Object.keys(M).length?0:bad+1;put()}catch(e){bad++}}})()})()</script>`;
/* the menu has the languages that are really there: the written ones, and each other one from the moment the translator has finished it */
const menu = (lang, label, ready) => `<form class="lg" action="/tours" method="get"><label class="vh" for="lang">${label}</label><select id="lang" name="lang">${LANGS.filter(l => l[0] === 'en' || l[0] === 'bg' || l[0] === lang || WRITTEN.includes(l[0]) || (ready && ready.has(l[0]))).map(l => `<option value="${l[0]}"${l[0] === lang ? ' selected' : ''}>${l[1]}</option>`).join('')}</select><noscript><button type="submit">OK</button></noscript></form>`;
const CSS = `.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}form.lg{margin:0;max-width:none}.lg select{font:560 1rem/1 Inter,system-ui,sans-serif;color:#f4f1ea;background:rgba(20,23,28,.62);border:1px solid rgba(244,241,234,.28);border-radius:99px;height:44px;padding-block:0;padding-inline:16px 36px;max-width:46vw;cursor:pointer;appearance:none;-webkit-appearance:none}.lg{position:relative}.lg:after{content:"";position:absolute;inset-inline-end:17px;top:16px;width:7px;height:7px;border:solid #f4f1ea;border-width:0 1.6px 1.6px 0;transform:rotate(45deg);pointer-events:none}.lg select:hover{border-color:#e3b553}.lg option{background:#1c1f24;color:#f4f1ea}`;
const JS = `<script>(function(){var s=document.getElementById('lang');s.onchange=function(){location.href='/tours'+(s.value==='en'?'':'?lang='+s.value)}})()</script>`;
// Fills the other languages a little every night with the free requests that are left of the day (they start again at 00:00 UTC), and keeps the list of those that are ready
function filler({ need, known, translate, save, now = () => new Date() }) {
  const ready = new Set(), rest = LANGS.map(l => l[0]).filter(l => l !== 'en' && l !== 'bg' && !WRITTEN.includes(l)); let busy = false;
  const left = async (l) => { const have = new Set(await known(l, need)), m = need.filter(s => !have.has(s)); if (m.length <= need.length * .02) ready.add(l); else ready.delete(l); return m; };
  const count = async () => { for (const l of rest) await left(l); return ready; };
  async function step() { if (busy || now().getUTCHours() < 21) return ''; busy = true; try { for (const l of rest) { if (ready.has(l)) continue; const m = (await left(l)).slice(0, 110); if (ready.has(l)) continue; const got = await translate(l, m); for (let i = 0; i < m.length; i++) if (got[i]) await save(l, m[i], got[i]); await left(l); return l; } return ''; } finally { busy = false; } }
  return { ready, count, step };
}
module.exports = { filler, LANGS, WRITTEN, RTL, pick, dict, reader, toEnglish, fill, menu, CSS, JS, big };
