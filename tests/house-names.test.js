'use strict';
// Every building with a name of its own (server/house-names.txt): the words find it, its plan is complete, it has only the rooms it needs, and tours made before stay as they were.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { askOf, fillGaps, tourConfig, titleOf, ownName, placeOf, tourPlaces } = require('../server/house-tour');
const PL = require('../server/house-places'), N = PL.NAMES;
const ROOMS = JSON.parse(fs.readFileSync(path.join(__dirname, '../house/rooms.json'), 'utf8'));
const BAR = new Set(['hotel', 'yacht']);

test('every name is found in both languages and becomes a complete tour without rooms that do not belong', async () => {
  const { makePlan } = await import('../house/plan.js'); assert.ok(N.ROWS.length > 400); assert.equal(new Set(N.ROWS.map(r => r.key)).size, N.ROWS.length);
  const bad = []; for (const r of N.ROWS) for (const [t, bg] of [[r.bg.toLowerCase(), 1], [r.en, 0], ['моя ' + r.bg.toLowerCase() + ' с фитнес', 1], ['a big ' + r.en + ' in the city', 0]]) {
    const a = askOf(t, 7), kind = a.place || 'home'; if (kind !== r.kind || (a.mark || '') !== r.mark || placeOf(t) !== r.kind) bad.push(`${t}: ${kind} ${a.mark || ''}`); if (!r.plain && PL.nounFor(a) !== r.noun) bad.push(t + ': name');
    for (let s = 1; s < 3; s++) {
      const c = tourConfig({ ask: { ...a, seed: s * 7919 } }, { lang: bg ? 'bg' : 'en' }), P = makePlan(JSON.parse(JSON.stringify(c.house)), s * 7919, ROOMS);
      for (const q of P.way) for (const v of [...q.p, ...q.l]) if (!Number.isFinite(v)) { bad.push(t + ': way'); break; }
      for (const q of P.stops) if (!c.texts[q.k] || !c.texts[q.k][0] || !c.texts[q.k][1]) bad.push(t + ': words for ' + q.k);
      for (const o of P.rooms) { if (!c.texts[{ hall: 'entrance', bed: 'master' }[o.kind] || o.kind]) bad.push(t + ': name of ' + o.kind); if (o.kind === 'lounge' && !BAR.has(kind)) bad.push(t + ': a bar'); }
      for (const k of r.want) if (!P.rooms.some(o => o.m === k)) bad.push(t + ': no ' + k);
      if (!c.tagline || c.tagline.length > 90) bad.push(t + ': ' + c.tagline);
    }
  } assert.deepEqual(bad, []);
});
test('the numbers about the forms agree with the engine', async () => {
  const { FORM } = await import('../house/formdata.js'), { makePlan } = await import('../house/plan.js');
  for (const r of N.ROWS) assert.ok(!r.mark || FORM[r.mark], r.key + ' ' + r.mark);
  for (const m in FORM) { assert.equal(N.FLOORS[m] || 0, FORM[m].n || 0, m); assert.equal(N.WRAP.has(m), !!FORM[m].w, m); }
  for (const k of PL.KINDLIST) { const all = new Set(PL.STOPS2[k].split(' ')); for (let s = 1; s < 30; s++) { const P = makePlan({ v: 2, place: k, floors: 0, cars: 0, want: [] }, s * 7919, ROOMS); assert.ok(P.stops.filter(q => !all.has(q.k) && !['approach', 'finale', 'garden', 'terrace'].includes(q.k)).length < 3, k); } }
});
test('a building that only looks like its kind has rooms of its own', async () => {
  const { PROG } = await import('../house/places.js'), { makePlan } = await import('../house/plan.js'), has = (t, re) => { for (let s = 1; s <= 12; s++) { const P = makePlan(tourConfig({ ask: askOf(t, s * 17) }).house, s * 17, ROOMS); if (P.pool || P.rooms.some(o => re.test(o.m))) return true; } return false; };
  for (const r of N.ROWS) if (r.fit) assert.ok(PROG[r.fit] && PL.FITS[r.fit], r.key);
  for (const t of ['парламент', 'президентство', 'обреден дом']) assert.ok(!has(t, /^(bed|kids|garage|lounge)/), t);
  for (const t of ['крипта', 'катакомби']) assert.ok(!has(t, /^(bed|kids|garage|cinema|gym|living|kitchen)/), t);
  for (const t of ['лаборатория', 'химическа лаборатория', 'мелница', 'електроцентрала', 'оранжерия']) assert.ok(!has(t, /^(clinic|works|salon|gallery|lounge)/), t);
});
test('a bar only where it belongs or where it was asked for', async () => {
  const { makePlan } = await import('../house/plan.js'), bars = (t) => { let n = 0; for (let s = 1; s <= 12; s++) { const a = askOf(t, s * 31), P = makePlan(tourConfig({ ask: a }).house, s * 31, ROOMS); if (P.rooms.some(o => o.kind === 'lounge')) n++; } return n; };
  for (const t of ['джамия', 'църква', 'фирма за строителство', 'офис', 'училище', 'болница', 'магазин', 'музей', 'библиотека', 'фабрика', 'склад', 'гараж', 'бункер', 'замък', 'вила', 'къща', 'кафене', 'пекарна', 'mosque', 'bank', 'gym']) assert.equal(bars(t), 0, t);
  for (const t of ['нощен клуб', 'бар', 'хотел', 'вила с бар', 'офис с бар', 'house with a bar']) assert.ok(bars(t) >= 10, t + ' ' + bars(t));
  assert.ok(!fillGaps(askOf('джамия', 1), { rooms: ['lounge', 'gym', 'cinema'] }).want.length); assert.deepEqual(fillGaps(askOf('вила', 1), { rooms: ['lounge', 'gym'] }).want, ['gym']);
});
test('cars only where they belong or when they are asked for', async () => {
  for (const t of ['иглу', 'къща на дърво', 'джамия', 'офис', 'вятърна мелница', 'театър']) assert.equal(askOf(t, 3).cars, 0, t);
  assert.equal(askOf('къща на дърво с гараж за 2 коли', 3).cars, 2); assert.equal(askOf('джамия с гараж за 3 коли', 3).cars, 3); assert.ok(askOf('автосервиз', 3, '', true).cars > 1); assert.equal(askOf('автосервиз с 5 коли', 3).cars, 5); assert.deepEqual(['вила с 5 коли', 'хотел с 5 коли', 'вила с 12 коли', 'палат с 7 коли'].map(t => askOf(t, 3).cars), [5, 5, 12, 7]); assert.deepEqual(['гараж с 1 кола', 'гараж за 10 коли', 'garage for 15 cars', 'гараж за 100 коли'].map(t => askOf(t, 3).cars), [1, 10, 15, 20]);
  assert.deepEqual([...new Set(askOf('пожарна с гараж за 3 коли', 3).carKinds)], ['boxy', 'suv']);
  // the cars of a car service are up on its lifts, the engines of a fire station in its hall: the visit begins there
  const { makePlan } = await import('../house/plan.js'), P = (t) => makePlan(tourConfig({ ask: askOf(t, 3) }).house, 3, ROOMS), first = (p) => p.stops.map(q => q.k).find(k => /^(garage|h[a-z]{3,})$/.test(k));
  assert.equal(first(P('автосервиз')), 'hserv'); assert.ok(ROOMS.hserv.slots.length > 1); assert.equal(first(P('пожарна')), 'hfire'); assert.equal(first(P('автосервиз с 5 коли')), 'garage'); assert.ok(P('цирк').rooms.some(o => o.m === 'hcirc')); assert.ok(!P('цирк').wrap);
});
test('the name that leads wins, one that is only near or inside does not', () => {
  for (const [t, k, m] of [['вила до вятърна мелница', 'home', ''], ['a villa next to a lighthouse', 'home', ''], ['къща с обсерватория', 'home', ''], ['хотел с казино', 'hotel', ''], ['фар с фитнес', 'museum', 'light'], ['пагода в планината', '', 'pagoda'], ['катерачна зала', 'gym', 'climbw'], ['луксозна вила с винарна', 'home', '']]) { const a = askOf(t, 5); if (k) assert.equal(a.place || 'home', k, t); assert.equal(a.mark || '', m, t); }
  assert.deepEqual([titleOf(askOf('вятърна мелница', 1), true), titleOf(askOf('windmill', 1), false), ownName(askOf('пожарна', 1), true)], ['Вятърната мелница', 'The windmill', 'Моята пожарна']);
  assert.equal(askOf('вила до морето', 1, 'home').mark, undefined); assert.equal(askOf('вятърна мелница', 1, 'hotel').mark, undefined); assert.equal(askOf('вятърна мелница', 1, 'hotel').place, 'hotel');
});
test('tours that are already made keep the very same plan', async () => {
  const { makePlan } = await import('../house/plan.js'), h = crypto.createHash('sha1'), WAS = '311af243fd1a';
  for (const t of ['вила с 3 етажа и гараж с 2 коли', 'къща с бункер', 'църква', 'джамия с 4 минарета', 'яхта 150 м', 'офис', 'хотел на 12 етажа', 'космическа станция', 'замък']) for (let s = 1; s < 6; s++) { const a = askOf(t, s * 7919, '', true); assert.equal(a.v, 1); assert.equal(a.mark, undefined); const P = makePlan(tourConfig({ ask: a }).house, s * 7919, ROOMS); h.update(JSON.stringify([P.rooms.map(o => [o.m, o.f, +o.x.toFixed(2), o.z || 0]), P.stops.map(q => q.k), P.way.length])); }
  assert.equal(h.digest('hex').slice(0, 12), WAS);
});
test('big main halls: only in new tours, each with a name in both languages and with a stop', async () => {
  const { makePlan } = await import('../house/plan.js'), big = Object.keys(ROOMS).filter(k => ROOMS[k].big), bad = [];
  for (const k of big) for (const bg of [false, true]) { const w = PL.words({ v: 3, place: 'home', seed: 1, want: [] }, bg)[k]; if (!w || !w[0] || !w[1]) bad.push(k + ' has no words'); }
  for (const r of N.ROWS) for (const s of [5, 88]) {
    const ask = askOf(r.bg, s), P = makePlan(tourConfig({ ask }).house, s, ROOMS), h = P.rooms.filter(o => o.big), old = makePlan(tourConfig({ ask: askOf(r.bg, s, null, true) }).house, s, ROOMS);
    if (old.rooms.some(o => o.big)) bad.push(r.bg + ': a hall in an old tour');
    if (h.length > 1 || (h[0] && !P.stops.some(q => q.m === h[0].m || q.room === h[0] || q.k === ROOMS[h[0].m].kind))) bad.push(r.bg + ': no stop in ' + h[0].m);
    if (ask.hall && ROOMS[ask.hall] && h[0] && h[0].m !== ask.hall) bad.push(r.bg + ': ' + h[0].m + ' and not ' + ask.hall);
    const own = new Set(tourPlaces(ask).map(q => q[0])); for (const q of P.stops) if (/^h[a-z]+$/.test(q.k) && ROOMS[q.k] && ROOMS[q.k].big && !own.has(q.k)) bad.push(r.bg + ': ' + q.k + ' is not in the list of places');
  }
  assert.deepEqual(bad.slice(0, 12), []);
});
test('short words at the start find the hall, a house with the same thing stays a house', () => {
  for (const [t, h] of [['боулинг', 'hbowl'], ['искам голям боулинг с бар', 'hbowl'], ['bowling', 'hbowl'], ['пързалка', 'hice'], ['ледена пързалка', 'hice'], ['покрит басейн', 'hpool'], ['закрит басейн', 'hpool'], ['a big indoor pool', 'hpool'], ['skating rink', 'hice']]) assert.equal(askOf(t, 7).hall, h, t);
  for (const t of ['къща с боулинг', 'вила с покрит басейн', 'a house with indoor pool', 'house with bowling', 'хотел с закрит басейн']) assert.equal(askOf(t, 7).hall, undefined, t);
});
test('a shop sells what its name says', () => {
  for (const [w, own, goods] of [['аптека', 'pharmacy', 'shopph'], ['искам голяма аптека', 'pharmacy', 'shopph'], ['магазин за книги', 'bookshop', 'shopbk'], ['магазин за телефони', 'electronics-shop', 'shopel'], ['бижутерия', 'jewellery-shop', 'shopjw'], ['фурна', 'bakery', 'shopba'], ['bakery', 'bakery', 'shopba'], ['toy store', 'toy-shop', 'shopty'], ['florist', 'flower-shop', 'shopfl'], ['bike shop', 'bicycle-centre', 'shopbi'], ['магазин за мебели', 'furniture-shop', 'shopfu'], ['оптика', 'optician', 'shopop'], ['спортен магазин', 'sports-shop', 'shopsp']]) {
    const a = askOf(w, 7); assert.equal(a.own, own, w); assert.equal(a.goods, goods, w); assert.ok(ROOMS[goods], goods); assert.equal(tourConfig({ ask: a }).house.goods, goods);
  }
  for (const w of ['магазин за дрехи', 'магазин', 'хотел', 'къща с книжарница']) assert.ok(!askOf(w, 7).goods, w);
  const old = askOf('аптека', 7, '', true); assert.ok(!old.goods);
});
test('words people use every day find their building', () => {
  for (const [t, kind, own] of [['метро', 'mall', 'metro-station'], ['искам голямо метро с фитнес', 'mall', 'metro-station'], ['полиция', 'office', 'police-station'], ['полицейска академия', 'school', 'police-academy'], ['съд', 'office', 'courthouse'], ['court', 'office', 'courthouse'], ['хамам', 'spa', 'turkish-bath'], ['цирк', 'cinema', 'circus'], ['ясла', 'school', 'kindergarten'], ['пазар', 'mall', 'covered-market'], ['община', 'office', 'city-hall'], ['стая', '', ''], ['къща до метро', '', ''], ['вила с изба', '', ''], ['tennis court', '', '']]) { const a = askOf(t, 5); assert.equal(a.place || '', kind, t); assert.equal(a.own || '', own, t); }
  assert.ok(askOf('метро с фитнес', 5).want.includes('gym')); assert.ok(!askOf('къща', 5).own);
});
