'use strict';
// Any place the customer can think of: what the words mean, and that the 3D tour of it is complete.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { askOf, fillGaps, tourConfig, tourPlaces, housePage, placeOf, ownName, titleOf, PLACES } = require('../server/house-tour');
const PL = require('../server/house-places');
const ROOMS = JSON.parse(fs.readFileSync(path.join(__dirname, '../house/rooms.json'), 'utf8'));

const SAID = {
  home: ['малка нормална къща', 'голяма вила с басейн', 'i want a villa with 3flors and garage with 2aupercars and a big pool and to look realistic', 'вила с бункер, кино и фитнес', 'къща с офис и библиотека', 'house with a gym, an office and a garage for 3 cars', 'modern house near the sea', 'красива вила с изглед към яхти', 'garage with 2 cars and a villa with a pool', 'къща като дворец', 'my dream home with cinema', 'a loft style house', 'къща с бар', 'villa edno', 'хижа в планината', 'mansion with a library and a spa', 'къща до морето с лодка', 'house next to a school', 'къща близо до болница'],
  yacht: ['яхта', 'искам огромна яхта с джакузи и хеликоптер', 'luxury yacht like a villa', 'круизен кораб', 'sailing boat', 'qhta', 'яхти', 'mega yacht with a gym and a cinema', 'моята яхта до хотел'],
  submarine: ['подводница', 'подводници', 'подводница с лаборатория', 'underwater base', 'nuclear submarine', 'podvodnica'],
  station: ['космическа станция', 'космичести станции', 'spaceship with cabins', 'space station with a gym', 'къща на луната', 'mars base', 'хотел в космоса', 'космически кораб'],
  palace: ['дворец', 'дворец със златен купол и къща за гости', 'Royal palace with 20 rooms', 'дворци'], castle: ['замък с кули', 'medieval castle', 'стара крепост'],
  bunker: ['огромен бункер', 'бункери', 'underground shelter with 20 rooms', 'huge bunker with many levels', 'тайна военна база', 'бункер с кино и гараж'], garage: ['огромен гараж за коли', 'самостоятелен гараж до къщата', 'car garage for 10 cars', 'гараж', 'автосервиз', 'гаражи'],
  hotel: ['хотел с ресторант и спа', 'Hotel with 12 floors and a pool, near the yacht marina', 'подводен хотел', 'underwater hotel', 'къща за гости в планината', 'хотели', 'хотел с гараж', 'hotel with villas'], restaurant: ['италиански ресторант с тераса', 'coffee shop in paris', 'бар', 'ресторанти', 'пицария', 'нощен клуб'],
  flat: ['пентхаус в ню йорк', 'апартамент в центъра с кабинет', 'loft apartment', 'пентхаусове', 'апартаменти', 'duplex'], block: ['жилищен блок на 8 етажа', 'apartment building', 'блок', 'общежитие'],
  office: ['адвокатска кантора', 'фирма за строителство', 'небостъргач', 'IT company office', 'кабинети', 'фирми', 'офис на 5 етажа', 'bank', 'recording studio', 'skyscraper with 40 floors', 'полиция'], shop: ['магазин за дрехи', 'supermarket', 'аптека', 'flower shop'], mall: ['мол', 'летище', 'shopping center'],
  gym: ['фитнес зала', 'gym', 'yoga studio'], salon: ['фризьорски салон', 'barbershop', 'салон за красота'], clinic: ['болница', 'зъболекарски кабинет', 'dental clinic', 'ветеринарна клиника', 'hospital with 6 floors'], showroom: ['автосалон', 'car showroom', 'car dealership'], spa: ['спа център', 'wellness center'],
  school: ['училище', 'kindergarten', 'университет', 'детска градина'], museum: ['музей', 'art gallery', 'ancient temple'], church: ['църква', 'православен храм', 'gothic cathedral', 'манастир в планината', 'параклис', 'черква'], mosque: ['джамия', 'mosque with 4 minarets', 'минаре'], library: ['библиотека', 'public library'], cinema: ['кино', 'movie theater', 'театър'], factory: ['завод за метал', 'factory', 'фабрика за шоколад'], storage: ['склад', 'warehouse'], stadium: ['стадион', 'football stadium', 'спортен комплекс']
};
test('the words decide which place is built, in English and Bulgarian', () => {
  const bad = []; for (const k in SAID) for (const t of SAID[k]) { const g = placeOf(t); if (g !== k) bad.push(t + ': ' + g + ' instead of ' + k); } assert.deepEqual(bad, []);
  for (const t of ['нещо красиво', 'something beautiful', '', 'realistic']) assert.equal(placeOf(t), '', t);
  assert.deepEqual(Object.keys(SAID).filter(k => k !== 'home').sort(), PLACES.slice().sort());
});
test('floors, cars, pool and the sea floor come from the words', () => {
  const a = askOf('Hotel with 12 floors and a pool and a gym', 1); assert.deepEqual([a.place, a.floors, a.exact, a.pool, a.want.includes('gym')], ['hotel', 12, true, true, true]);
  const b = askOf('подводен хотел', 1); assert.deepEqual([b.place, b.under, b.pool], ['hotel', true, false]); assert.equal(tourConfig({ ask: b }).house.under, true);
  const c = askOf('гараж с 3 ферарита и джип', 1); assert.deepEqual([c.place, c.cars, c.carKinds], ['garage', 4, ['super1', 'super1', 'super1', 'suv']]); assert.equal(askOf('гараж', 1).cars, 4);
  const d = askOf('огромен бункер на 2 нива', 1); assert.deepEqual([d.place, d.wide, d.bunker, d.floors], ['bunker', true, false, 1]); assert.equal(askOf('хотел', 1).exact, undefined); assert.equal(tourConfig({ ask: askOf('хотел', 1) }).house.floors, 0);
  const e = askOf('малка къща', 1); assert.deepEqual([e.place, e.floors, e.pool], [undefined, 1, false]); assert.equal(askOf('вила под водата', 1).under, true); assert.equal(askOf('пентхаус', 1).site, 'city');
  assert.ok(askOf('вила със сауна', 1).want.includes('spa')); assert.ok(askOf('хотел със заседателна зала', 1).want.includes('meeting'));
});
test('the AI may name the place only when the words do not', () => {
  assert.equal(fillGaps(askOf('нещо красиво', 1), { kind: 'yacht' }).place, 'yacht'); assert.equal(fillGaps(askOf('малка къща', 1), { kind: 'yacht' }).place, undefined); assert.equal(fillGaps(askOf('хотел', 1), { kind: 'yacht' }).place, 'hotel'); assert.equal(fillGaps(askOf('нещо', 1), { kind: 'constructor' }).place, undefined); assert.equal(fillGaps(askOf('нещо', 1), {}).vague, undefined);
});
test('every kind of place has a full tour with words for every stop, and no two look alike', async () => {
  const { makePlan } = await import('../house/plan.js'), { PLACES: ENGINE } = await import('../house/places.js');
  assert.deepEqual(Object.keys(ENGINE).filter(k => k !== 'home').sort(), PLACES.slice().sort());
  for (const k of PLACES) for (const under of [false, true]) {
    if (under && ['yacht', 'submarine', 'station', 'flat', 'bunker', 'stadium'].includes(k)) continue; const seen = new Set();
    for (let s = 1; s <= 10; s++) {
      const ask = askOf((under ? 'underwater ' : '') + PL.NOUN[k][0] + ['', ' with a gym and a cinema', ', huge', ' with 4 floors', ', small'][s % 5], s); assert.equal(ask.place, k); assert.equal(!!ask.under, under);
      const cfg = tourConfig({ ask }), P = makePlan(JSON.parse(JSON.stringify(cfg.house)), s, ROOMS), bg = tourConfig({ ask }, { lang: 'bg' }); seen.add(P.style + P.rooms.map(o => o.m + o.f + o.x.toFixed(1)).join()); assert.equal(P.place, k);
      for (const q of P.way) for (const v of [...q.p, ...q.l]) assert.ok(Number.isFinite(v)); assert.ok(P.stops.length >= 6, k + ' ' + P.stops.length);
      for (const q of P.stops) for (const T of [cfg.texts, bg.texts]) assert.ok(T[q.k] && T[q.k][0] && T[q.k][1], k + ': words for ' + q.k); for (const o of P.rooms) { const key = { hall: 'entrance', bed: 'master' }[o.kind] || o.kind; assert.ok(cfg.texts[key], k + ': name for ' + key); }
      if (s % 5 === 1) for (const w of ['gym', 'cinema']) assert.ok(P.rooms.some(o => o.m === w), k + ' has ' + w);
      for (const c of [cfg, bg]) { assert.ok(c.tagline && c.tagline.length < 90, c.tagline); assert.ok(!/къщ| house/i.test([c.texts.approach, c.texts.finale, c.texts.entrance, c.texts.living, c.texts.stairs, c.texts.garden].flat().join()), k); }
      assert.ok(tourPlaces(ask).length >= 6); assert.ok(tourPlaces(ask).every(x => x[1]));
    }
    assert.ok(seen.size >= 9, k + ' ' + seen.size + ' different');
  }
});
test('rare places are built like the nearest kind and keep their own name', () => {
  for (const [t, k, bg, en] of [['църква', 'church', 'Църквата', 'church'], ['катедрала', 'church', 'Катедралата', 'cathedral'], ['джамия', 'mosque', 'Джамията', 'mosque'], ['летище', 'mall', 'Летището', 'airport'], ['болница на 5 етажа', 'clinic', 'Болницата', 'hospital'], ['затвор', 'block', 'Затворът', 'prison'], ['ядрена централа', 'factory', 'Централата', 'power plant'], ['язовир', 'factory', 'Язовирната станция', 'dam station'], ['хангар за самолети', 'storage', 'Хангарът', 'hangar'], ['бензиностанция', 'shop', 'Бензиностанцията', 'petrol station'], ['кметство', 'office', 'Кметството', 'city hall'], ['казино', 'cinema', 'Казиното', 'casino'], ['пентхаус', 'flat', 'Пентхаусът', 'penthouse'], ['космически кораб', 'station', 'Космическият кораб', 'spaceship'], ['детска градина', 'school', 'Детската градина', 'kindergarten'], ['хотел с бар и ресторант', 'hotel', 'Хотелът', 'hotel'], ['подземен паркинг', 'garage', 'Подземният паркинг', 'underground car park'], ['фар до морето', 'museum', 'Фарът', 'lighthouse'], ['плевня', 'storage', 'Плевнята', 'barn'], ['movie theater', 'cinema', 'Киното', 'cinema']]) { const a = askOf(t, 1); assert.equal(a.place, k, t); assert.equal(titleOf(a, true), bg); assert.equal(titleOf(a, false), 'The ' + en); }
  for (const [, k, n] of PL.ALSO) { assert.ok(PLACES.includes(k)); assert.equal(n.length, 4); }
});
test('names and pages speak about the right place', () => {
  assert.deepEqual([ownName(askOf('яхта', 1), true), ownName(askOf('yacht', 1), false), ownName(askOf('вила', 1), true)], ['Моята яхта', 'My yacht', 'Моята къща']);
  const h = housePage({ text: 'космическа станция', seed: 3, bg: true, importmap: '{}' }); assert.ok(h.includes('Космическата станция') && h.includes('"place":"station"') && !h.includes('Строим къщата')); assert.ok(housePage({ text: 'house', seed: 3, bg: false, importmap: '{}' }).includes('Building the house'));
});
test('a yacht is as long as the words say and has only the extras that were asked for', async () => {
  const { makePlan } = await import('../house/plan.js'), say = (t) => askOf(t, 1), size = (t, s = 5) => { const a = askOf(t, s), P = makePlan(tourConfig({ name: 'X', ask: a }, { lang: 'en' }).house, s, ROOMS); return { P, L: P.hull.e - P.hull.s + 3.4 }; };
  for (const [t, n] of [['40 метрова яхта', 40], ['яхта 47 метра', 47], ['а 63m yacht', 63], ['yacht, 88 meters long', 88], ['120-метрова яхта', 120], ['яхта дълга сто метра', 100], ['a 200 ft yacht', 61], ['iskam 55 metrova qhta', 55], ['подводница 90 метра', 90], ['яхта', undefined], ['a yacht with a 5 m pool', undefined], ['вила 200 м2', undefined]]) assert.equal(say(t).len, n, t);
  for (const n of [45, 58, 70, 95, 130, 160]) for (let s = 1; s < 9; s++) assert.ok(Math.abs(size(`yacht ${n} m`, s * 7919).L - n) < 7, n + ' m');
  assert.ok(size('yacht 150 m').P.rooms.length > size('yacht 60 m').P.rooms.length && size('yacht 60 m').P.rooms.length > size('yacht 40 m').P.rooms.length);
  for (const [t, x] of [['яхта с хеликоптерна площадка', { heli: true }], ['яхта без хеликоптерска площадка', { heli: false }], ['не искам хеликоптер на яхтата', { heli: false }], ['yacht with a helicopter', { heli: true, copter: true }], ['yacht, no helipad, with a pool and jet skis', { heli: false, pool: true, jets: true }], ['яхта без басейн и джакузи', { pool: false, tub: false }], ['яхта', undefined], ['хотел с хеликоптерна площадка', { heli: true }], ['вила с басейн', undefined]]) assert.deepEqual(say(t).extras, x, t);
  for (let s = 1; s < 30; s++) { assert.equal(size('yacht 44 m with a helipad', s).P.extras.heli, true); assert.equal(size('yacht 150 m without a helipad and without a pool', s).P.extras.heli, false); assert.equal(size('yacht 150 m without a helipad and without a pool', s).P.extras.pool, false); }
  const any = new Set(), L = []; for (let s = 1; s < 60; s++) { const q = size('yacht', s * 104729); L.push(q.L); any.add(JSON.stringify(q.P.extras)); } assert.ok(Math.max(...L) - Math.min(...L) > 60 && any.size > 6, 'without a size every yacht is another one');
});
test('as many bedrooms as the words say', async () => {
  const { makePlan } = await import('../house/plan.js'); for (const [t, n] of [['апартамент с 3 спални', 3], ['penthouse with 1 bedroom', 1], ['yacht 90 m with 5 bedrooms', 5], ['палат с 6 спални', 6]]) for (let s = 1; s < 12; s++) { const a = askOf(t, s), P = makePlan(tourConfig({ name: 'X', ask: a }, { lang: 'en' }).house, s * 31, ROOMS); assert.equal(P.rooms.filter(o => o.kind === 'bed').length, n, t); }
});
