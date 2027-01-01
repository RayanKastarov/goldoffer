'use strict';
const test = require('node:test'), assert = require('node:assert');
const P = require('../server/tours-page'), TL = require('../server/tours-lang'), A = require('../server/tours-all'), H = require('../server/house-tour');
test('every language with a file has every word, and no two lines are mixed up', () => {
  assert.ok(TL.WRITTEN.length >= 10); for (const l of TL.WRITTEN) { const m = P.dict(l); /* throws when a line is short */
    for (const k of P.texts()) assert.ok(TL.reader(m)(k), l + ': ' + k); assert.ok(m['All %n buildings'].includes('%n') && m['Floor %a of %b'].includes('%a') && m['Floor %a of %b'].includes('%b'), l);
    for (const k of ['hotel', 'villa', 'mosque', 'hangar', 'pagoda', 'yurt', 'zoo office', 'igloo', 'museum']) assert.ok(m[k].length > 1, l + ' ' + k); }
  const at = (l, k) => P.dict(l)[k]; assert.deepEqual([at('de', 'bowling alley'), at('es', 'mosque'), at('fr', 'church'), at('it', 'prison'), at('tr', 'school'), at('ru', 'warehouse'), at('ro', 'windmill'), at('pt', 'winery'), at('el', 'skyscraper'), at('ar', 'airport')], ['Bowlingbahn', 'mezquita', 'église', 'prigione', 'okul', 'склад', 'moară de vânt', 'adega', 'ουρανοξύστης', 'مطار']);
});
test('the page speaks the picked language, English stays the official one', () => {
  const en = P.page({ base: '' }), de = P.page({ lang: 'de', base: '' }), ar = P.page({ lang: 'ar', base: '' }); assert.ok(en.includes('<html lang="en">') && en.includes('All 413 buildings') && en.includes('<option value="en" selected>'));
  assert.ok(de.includes('<html lang="de">') && de.includes('Alle 413 Gebäude') && de.includes('>Moschee</a>') && de.includes('&amp;lang=de') && !de.includes('/api/i18n/page')); assert.ok(ar.includes('<html lang="ar" dir="rtl">')); assert.ok(TL.LANGS.length > 35 && new Set(TL.LANGS.map(l => l[0])).size === TL.LANGS.length);
  const ja = P.page({ lang: 'ja', base: '', missing: ['Mosque', '</script>'] }); assert.ok(ja.includes('/api/i18n/page') && ja.includes('noindex') && !ja.includes('"</script>"')); assert.equal(TL.pick('xx'), 'en'); assert.equal(TL.pick(['de']), 'en');
});
test('a building named in the visitor\'s language is built, with the screen in that language', () => {
  for (const [l, d, k] of [['de', 'Moschee mit 4 Minaretten', 'mosque'], ['tr', '4 minareli cami', 'mosque'], ['es', 'una bolera moderna', 'bowling alley'], ['ru', 'старая тюрьма', 'prison'], ['el', 'Τζαμί', 'mosque'], ['fr', 'chateau', 'castle'], ['ar', 'مسجد كبير', 'mosque']]) assert.ok(P.english(d, l).startsWith(k + ', '), l + ' ' + P.english(d, l));
  assert.equal(P.english('a mosque', 'en'), 'a mosque'); const tr = TL.reader(P.dict('de')), h = H.housePage({ text: 'mosque', seed: 5, lang: 'de', tr, importmap: '{}' }), c = JSON.parse(h.match(/id="go-villa-cfg">([^<]*)/)[1]); assert.equal(c.name, 'Moschee'); assert.ok(h.includes('<title>Moschee | GoldOffer</title>')); assert.equal(c.tour.tagline, ''); assert.ok(!h.includes("a dome, minarets")); assert.equal(c.tour.words.play, 'Abspielen'); assert.equal(c.tour.back.href, '/tours?lang=de');
  const e1 = JSON.parse(H.housePage({ text: 'mosque', seed: 5, importmap: '{}' }).match(/id="go-villa-cfg">([^<]*)/)[1]); assert.deepEqual(c.tour.house, e1.tour.house);
});
test('the other languages are filled at night and come into the menu when they are finished', async () => {
  const need = Array.from({ length: 150 }, (_, i) => 'w' + i), db = {}; let h = 12; const f = TL.filler({ need, now: () => new Date(Date.UTC(2027, 0, 1, h)), known: async (l) => Object.keys(db[l] || {}), translate: async (l, p) => p.map(x => l + x), save: async (l, s, t) => { (db[l] = db[l] || {})[s] = t; } });
  assert.equal(await f.step(), ''); h = 22; const a = await f.step(); assert.equal(a, 'zh'); assert.ok(!f.ready.has('zh') && !P.page({ base: '', ready: f.ready }).includes('<option value="zh"')); assert.equal(await f.step(), 'zh'); assert.ok(f.ready.has('zh') && P.page({ base: '', ready: f.ready }).includes('<option value="zh"')); assert.equal(await f.step(), 'hr');
  const en = P.page({ base: '' }); for (const l of ['en', 'bg', ...TL.WRITTEN]) assert.ok(en.includes('<option value="' + l + '"')); assert.ok(!en.includes('<option value="ja"'));
});
