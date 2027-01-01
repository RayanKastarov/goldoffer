'use strict';
// The 3D house: what the description means, and what the planner builds from it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { askOf, fillGaps, tourConfig, tourPlaces, housePage, COLORS, STYLES, SITES } = require('../server/house-tour');
const ROOMS = JSON.parse(fs.readFileSync(path.join(__dirname, '../house/rooms.json'), 'utf8'));
const planner = () => import('../house/plan.js');

test('the description decides the house, with spelling mistakes too', () => {
  const a = askOf('i want a villa with 3flors and garage with 2aupercars and a big pool and to look realistic', 1);
  assert.deepEqual([a.floors, a.cars, a.carKinds, a.pool, a.bunker], [3, 2, ['super', 'super'], true, false]);
  const b = askOf('вила до морето с басеин и 4 спални, кино и фитнес, бяла кухня', 1); assert.deepEqual([b.site, b.pool, b.beds, b.want, b.colors.kitchen], ['sea', true, 4, ['cinema', 'gym'], COLORS.white]);
  const c = askOf('a modern black villa in the forest with a red ferrari and a white jeep, green kitchen', 1); assert.deepEqual([c.style, c.site, c.carKinds, c.colors.facade, c.colors.kitchen], ['dark', 'forest', ['super1', 'suv'], COLORS.black, COLORS.green]); assert.ok(c.carColors[0] !== c.carColors[1] && c.carColors.every(x => x != null));
  const d = askOf('къщата да е синя, покривът да е черен, без гараж', 1); assert.deepEqual([d.colors.facade, d.colors.roof, d.cars], [COLORS.blue, COLORS.black, 0]);
  const e = askOf('wooden chalet in the snow, 2 bedrooms, no pool', 1); assert.deepEqual([e.style, e.site, e.pool, e.beds], ['chalet', 'snow', false, 2]);
  assert.equal(askOf('двуетажна къща с джип и две ферарита', 1).carKinds.join(), 'super1,super1,suv');
  /* one named make is one car, with the shape and the colour people expect of it */
  const f = askOf('вила с ферари и кабрио', 1); assert.deepEqual([f.cars, f.carKinds, f.carColors[0]], [2, ['super1', 'cabrio'], 0xa30a0a]); assert.equal(askOf('house with a black g-class and a classic car', 1).carKinds.join(), 'boxy,classic');
});
test('every colour goes to the part it was said for', () => {
  const c = (t) => askOf(t, 1).colors, { red, green, blue, black, white, darkwood } = COLORS;
  assert.deepEqual(c('черна къща с червен покрив, зелена кухня, сини стени'), { roof: red, kitchen: green, facade: black, walls: blue });
  assert.deepEqual(c('blue house with white walls inside and a dark floor'), { floor: darkwood, walls: white, facade: blue });
  assert.deepEqual(c('къщата да е бяла, стените вътре да са зелени'), { walls: green, facade: white });
  assert.deepEqual(c('villa with blue walls'), { walls: blue, facade: blue });
  assert.deepEqual([askOf('вила с плосък покрив', 1).roof, askOf('house with a tiled roof', 1).roof, askOf('villa', 1).roof], ['flat', 'tile', undefined]);
});
test('a bunker is built only when it was asked for', () => {
  for (const s of ['villa', 'modern house by the sea without a bunker', 'къща без бункер', 'house with a basement garage']) assert.equal(askOf(s, 1).bunker, false, s);
  for (const s of ['house with a bunker', 'къща с бункер', 'villa with a bunkar', 'mansion with a panic room']) assert.equal(askOf(s, 1).bunker, true, s);
  assert.equal(fillGaps(askOf('villa', 1), { rooms: ['bunker', 'gym', 'spaceship'] }).want.join(), 'gym');
});
test('the AI only fills what the customer left open', () => {
  const a = fillGaps(askOf('black chalet', 1), { style: 'modern', place: 'mountain', colors: { facade: 'pink', roof: 'red', walls: 'nope', __proto__: 'red' } });
  assert.deepEqual([a.style, a.site, a.colors.facade, a.colors.roof, a.colors.walls], ['chalet', 'mountain', COLORS.black, COLORS.red, undefined]);
  assert.equal(fillGaps(askOf('villa', 1), { style: '<b>', place: 'moon' }).style, undefined);
});
test('every asked room is in the plan, houses differ and one seed is always the same house', async () => {
  const { makePlan } = await planner(), shape = (P) => P.style + P.rooms.map(o => o.m + o.f + o.x.toFixed(1)).join(), seen = new Set();
  for (let s = 1; s <= 60; s++) {
    const floors = 1 + s % 5, want = [['gym'], ['cinema', 'library'], ['bunker', 'games'], ['music', 'kids', 'office'], ['lounge', 'dining']][s % 5], ask = Object.assign(askOf('villa', s), { floors, want, bunker: want.includes('bunker'), cars: s % 5 });
    const h = tourConfig({ ask }).house, P = makePlan(h, s, ROOMS); seen.add(shape(P));
    for (const k of want) assert.ok(P.rooms.some(o => o.m === k), k + ' ' + s); assert.equal(P.rooms.some(o => o.m === 'bunker'), want.includes('bunker')); assert.equal(P.N, floors);
    assert.equal(P.rooms.some(o => /^garage/.test(o.m)), s % 5 > 0); assert.equal(shape(makePlan(h, s, ROOMS)), shape(P)); for (const q of P.way) for (const v of [...q.p, ...q.l]) assert.ok(Number.isFinite(v));
    const texts = tourConfig({ ask }, { lang: 'bg' }).texts; for (const q of P.stops) assert.ok(texts[q.k] && texts[q.k][0] && texts[q.k][1], 'words for ' + q.k);
  }
  assert.ok(seen.size > 55, seen.size + ' different houses');
});
test('houses saved before keep their floors, cars and rooms', () => {
  const t = tourConfig({ name: 'Villa', house: { floors: 3, cars: 2, pool: true, sport: true, rooms: [['cinema', 'studio'], ['master', 'gym']] } }, { seedText: 'villa-1' }), u = tourConfig({ name: 'Villa', house: { floors: 3, cars: 2 } }, { seedText: 'villa-1' });
  assert.deepEqual([t.house.floors, t.house.cars, t.house.want, t.house.bunker], [3, 2, ['cinema', 'music', 'gym'], false]); assert.equal(t.seed, u.seed);
});
test('the preview page is safe and every room has its files', () => {
  const html = housePage({ text: 'villa</script><script>alert(1)</script>', seed: 3, bg: false, importmap: '{}' }); assert.ok(!html.includes('<script>alert')); assert.ok(html.includes('"seed":3'));
  for (const m in ROOMS) for (const f of ['.bin.gz', '_S.webp', '_L.webp', '_S1.webp', '_L1.webp', '_c.webp']) assert.ok(fs.existsSync(path.join(__dirname, '../house/rooms', m + f)), m + f);
  /* the plan and the baked room must agree on doors and windows, or there are holes in the walls */
  for (const m in ROOMS) { const b = require('zlib').gunzipSync(fs.readFileSync(path.join(__dirname, '../house/rooms', m + '.bin.gz'))), h = JSON.parse(b.subarray(4, 4 + b.readUInt32LE(0)).toString()), near = (x, y) => x.length === y.length && x.every((q, i) => q.slice(0, 4).every((v, k) => typeof v !== 'number' || Math.abs(v - y[i][k]) < .01)); assert.ok(near(h.wins, ROOMS[m].w) && near(h.opens, ROOMS[m].o), m + ' has other doors or windows than the plan'); }
  assert.ok(tourPlaces(askOf('villa with a gym', 1)).some(x => x[0] === 'gym')); assert.ok(STYLES.length === 7 && SITES.length === 7);
});
