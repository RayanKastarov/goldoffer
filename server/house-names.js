'use strict';
// Every building with a name of its own ("вятърна мелница", "pagoda", "пожарна"): house-names.txt says which rooms it gets and what is seen outside.
// This file finds the name in the customer's words and bends it: Мелницата / мелницата / Моята мелница.
const fs = require('fs'), path = require('path');
const S = '(?:^|[^\\p{L}])', END = '(?:а|я|о|е|и|у|ът|ят|та|то|те|ата|ята|ото|ето|ите|ове|овете|ци|ците|я)?(?!\\p{L})', LINK = new Set(['с', 'за', 'на', 'по', 'и', 'от', '–']);
// words that never change, so the article goes to the next one: Спа центърът
const FIXED = new Set(['спа', 'фитнес', 'яхт', 'арт', 'дата', 'сърф', 'картинг', 'гейминг', 'скуош', 'тенис', 'боулинг', 'ескейп', 'бадминтон', 'джудо', 'карате', 'трамплин', 'бизнес', 'офис', 'паркинг']);
const KEEP = new Set(['изложбен', 'камбанен', 'цистернен', 'куклен', 'производствен']), FEM = new Set(['крепост']), MANY = new Set(['катакомби']);
function bend(name) {
  const w = name.split(' '), i = FIXED.has(w[0].toLowerCase()) ? 1 : 0, whole = w[i], dash = whole.indexOf('-'), cut = dash > 0 && /[ая]$/.test(whole.slice(0, dash)) ? dash : whole.length, x = whole.slice(0, cut), tail = whole.slice(cut), l = x.toLowerCase(), put = (q) => [...w.slice(0, i), q + tail, ...w.slice(i + 1)].join(' ');
  let g, s, o; if (MANY.has(l)) { g = 'Моите'; s = o = x + 'те'; } else if (FEM.has(l)) { g = 'Моята'; s = o = x + 'та'; } else if (/[ая]$/.test(l)) { g = 'Моята'; s = o = x + 'та'; } else if (/и$/.test(l) && w.length > i + 1) { g = 'Моят'; s = x + 'ят'; o = x + 'я'; } else if (/[оеуи]$/.test(l)) { g = 'Моето'; s = o = x + 'то'; }
  else { g = 'Моят'; const adj = w.length > i + 1 && !LINK.has(w[i + 1]) && /(?:ен|ит|ан|ов|ев)$/.test(l); if (adj) { const b = /ен$/.test(l) && !KEEP.has(l) ? x.slice(0, -2) + (/ен$/.test(l) && /[аеиоуъюя]ен$/.test(l) ? 'йн' : 'н') : x; s = b + 'ият'; o = b + 'ия'; } else if (/й$/.test(l)) { s = x.slice(0, -1) + 'ят'; o = x.slice(0, -1) + 'я'; } else { s = x + 'ът'; o = x + 'а'; } }
  const low = (q) => q.charAt(0).toLowerCase() + q.slice(1); return [put(s), low(put(o)), g + ' ' + low(name)];
}
const esc = (q) => q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function pattern(bg, en) {
  const W = bg.toLowerCase().split(/[ -]+/), one = W.length === 1, p = W.map(w => { if (LINK.has(w)) return w === '–' ? '[–-]?' : esc(w) + '(?:ъс|ъв)?'; let b = w; if (/ен$/.test(w) && !one) b = w.slice(0, -2) + '(?:ен|й?н)'; else if (/(?:тър)$/.test(w)) b = w.slice(0, -2) + 'ъ?р'; else if (/ец$/.test(w)) b = w.slice(0, -2) + 'е?ц'; else if (/й$/.test(w)) b = w.slice(0, -1) + '(?:й|я|ят|и|ите)'; else if (one && /[иу]$/.test(w)) return w + '(?:то|та|те)?'; else if (/[аяоеи]$/.test(w) && w.length > 3) b = w.slice(0, -1); return b + (one || b.length < 4 ? END : '\\p{L}{0,5}'); }).join('[ -]+');
  const E = en.toLowerCase().replace(/['’]/g, '.?').split(/[ -]+/).join('[ -]?'), e2 = /y$/.test(E) ? E.slice(0, -1) + '(?:y|ies)' : E + '(?:e?s)?'; return new RegExp(S + '(' + p + '|' + e2 + ')(?!\\p{L})', 'u');
}
// names of one word that the lists in house-places.js do not know
const NEW = new Set(['townhouse', 'polyclinic', 'inn', 'castle keep', 'casemate', 'shelter']);
const ROWS = fs.readFileSync(path.join(__dirname, 'house-names.txt'), 'utf8').split('\n').filter(l => l.trim() && l[0] !== '#').map(l => { const [bg, en, kind0, mark, want] = l.trim().split('|'), [kind, fit] = kind0.split(':'), f = bend(bg); return { key: en.toLowerCase().replace(/[^a-z0-9]+/g, '-'), bg, en, kind, fit: fit || '', mark: mark || '', hall: ((want || '').match(/=(\S+)/) || ['', ''])[1], want: want ? want.split(' ').filter(w => w[0] !== '=') : [], noun: [en, ...f], plain: !mark && !want && !fit && !/[ -]/.test(bg) && !NEW.has(en), rx: pattern(bg, en) }; });
const BY = new Map(ROWS.map(r => [r.key, r]));
// The name that comes first in the words; of two at the same place the longer one. Words the old lists know well (plain) are left to them.
function find(t) {
  let best = null; for (const r of ROWS) { if (r.plain) continue; const m = r.rx.exec(t); if (!m) continue; const len = m[1].length, i = m.index + m[0].length - len; if (!best || i < best.i && i + len <= best.i + best.len * .5 || (i <= best.i && len > best.len) || (i < best.i + best.len && len > best.len)) best = { row: r, i, len }; } return best;
}
// Marks that stand over the whole building (forms.js) have as many floors as their shape allows and no pool; the same numbers are in house/formdata.js
const FLOORS = { pyramid: 2, ziggurat: 2, mausoleum: 2, igloo: 1, yurt: 1, tipi: 1, geodome: 1, hill: 1, colosseum: 2, pantheon: 2, stupa: 1, tent: 1, glass: 2, green: 1, hangar: 1, pagoda: 1, barn: 1 }, WRAP = new Set(['pyramid', 'ziggurat', 'mausoleum', 'igloo', 'yurt', 'tipi', 'geodome', 'hill', 'colosseum', 'pantheon', 'stupa', 'tent', 'glass', 'green', 'hangar']);
module.exports = { ROWS, BY, FLOORS, WRAP, find, bend };
