'use strict';
// Reads what kind of house the customer described: floors, garage, cars, pool and special rooms. No AI needed.
const WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, 'един': 1, 'една': 1, 'два': 2, 'две': 2, 'три': 3, 'четири': 4, 'пет': 5, 'шест': 6, 'едно': 1, 'дву': 2 };
const NUM = '(\\d{1,2}|' + Object.keys(WORDS).sort((a, b) => b.length - a.length).join('|') + ')';
const MAX_FLOORS = 6, MAX_CARS = 4;
const n = (v) => (/^\d+$/.test(v) ? +v : WORDS[v]) || 0;
const BIG = ['cinema', 'lounge', 'kids', 'games'], SMALL = ['office', 'gym', 'library', 'studio', 'music'];
const WANT = { cinema: /cinema|theat(er|re)|кино/, games: /billiard|game ?room|games room|билярд|игри|игрална/, kids: /\bkids?\b|child|nursery|детск/, lounge: /lounge|лаундж/, office: /office|study|кабинет|офис/, gym: /\bgym\b|fitness|фитнес/, library: /library|библиотек/, studio: /studio|atelier|ателие|студио/, music: /piano|music|пиано|музик/ };
// Words typed in a hurry: "3flors" -> "3 flors", "2aupercars" -> "2 supercars", "гараш" -> "гараж"
const KNOWN = ['supercars', 'supercar', 'sportscars', 'garage', 'garages', 'swimming', 'bedroom', 'bedrooms', 'bathroom', 'kitchen', 'cinema', 'library', 'bunker', 'basement', 'balcony', 'apartment', 'penthouse', 'mountain', 'forest', 'modern', 'classic', 'mediterranean', 'fitness', 'ferrari', 'floors', 'гараж', 'басейн', 'бункер', 'етажа', 'етажна', 'спални', 'библиотека', 'фитнес', 'кабинет', 'апартамент', 'модерна', 'планина', 'суперколи', 'триетажна', 'двуетажна'];
const KNOW = new Set(KNOWN);
function near(a, b) { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; let x = a.length - 1, y = b.length - 1; while (x >= i && y >= i && a[x] === b[y]) { x--; y--; } return (x - i <= 0 && y - i <= 0) || (x - i === 1 && y - i === 1 && a[i] === b[i + 1] && a[i + 1] === b[i]); }
const REAL = new Set(['barrage', 'moderna', 'modern', 'modernа', 'mountains', 'forests', 'floor', 'classics', 'library', 'bunkers', 'garage', 'fountain', 'етажи', 'гаражи', 'басейни', 'гаража', 'бункера', 'кабинети', 'етажен', 'етаж', 'floored']);
function tidy(text) {
  const t = ' ' + String(text || '').toLowerCase().replace(/(\d)(?=\p{L}{3,})/gu, '$1 ').replace(/\s+/g, ' ') + ' ';
  return t.replace(/\p{L}{5,}/gu, (w) => (KNOW.has(w) || REAL.has(w) ? w : KNOWN.find(k => w.length > 4 && k.length > 4 && near(w, k)) || w));
}
// `fixed` is what is already decided about the house (floors, cars, pool)
function houseSpec(text, fixed) {
  const t = tidy(text);
  const B = '(?:^|[^\\p{L}\\d])';
  let floors = 0;
  // "3 floors", "3flors", "three-storey", "3 етажа", "триетажна"; "5th floor" is an address, not a number of floors
  for (const m of t.matchAll(new RegExp(B + NUM + '[\\s-]*(?:big |full |големи )?(?:fl[aeou]{0,2}o?[aeou]{0,2}rs?(?![a-z])|stor(?:e?ys?|e?yed|ies|ied)|levels?(?![a-z])|eta[jz]\\w*|етаж(?!и)[а-я]*)', 'gu'))) floors = Math.max(floors, n(m[1]));
  const flat = /apartment|penthouse|\bflat\b|апартамент/.test(t);
  if (flat && !/floors|flors|storey|етажа|етажен/.test(t)) floors = 0;
  if (!floors && /duplex|мезонет/.test(t)) floors = 2;
  const asked = floors; if (fixed && fixed.floors) floors = fixed.floors; floors = Math.min(MAX_FLOORS, Math.max(1, floors));
  let cars = 0; const c = t.match(new RegExp(B + NUM + '\\s*(?:[\\p{L}-]+ ){0,2}?(?:super|sports?|спортни |супер)?\\s?-?(?:cars?(?!\\p{L})|supercars?|коли(?!\\p{L})|автомобил|возила)', 'u'));
  const noGarage = /(no|without( an?)?) garage|без гараж/.test(t);
  if (c) cars = n(c[1]); else if (/supercars|sports ?cars|спортни коли|суперколи/.test(t)) cars = 2; else if (/garage|гараж|(super|sports?) ?car\b|спортна кола/.test(t)) cars = 1;
  cars = noGarage ? 0 : Math.min(MAX_CARS, fixed ? fixed.cars : cars);
  const pool = fixed ? fixed.pool : /(no|without( an?)?) (swimming )?pool|без басейн/.test(t) ? false : /pool|басейн/.test(t) || /villa|vila|вила/.test(t);
  const wants = (list) => list.filter(k => WANT[k].test(t)).concat(list.filter(k => !WANT[k].test(t)));
  const big = ['master', ...wants(BIG)], small = wants(SMALL), rooms = [];
  for (let f = 1; f < floors; f++) rooms.push([big[f - 1], small[f - 1]]);
  return { floors, asked, cars, sport: /super|sport|ferrari|lambo|porsche|спорт|супер/.test(t), pool, rooms };
}
// Every place the camera visits, in order
function places(h) {
  return ['approach', ...(h.cars ? ['garage'] : []), 'entrance', 'kitchen', 'living', 'bath', h.floors > 1 ? 'guest' : 'bedroom', ...(h.floors > 1 ? ['stairs', ...h.rooms.flat(), 'balcony', 'down'] : []), h.pool ? 'terrace' : 'garden', 'finale'];
}
const TEXT = {
  en: {
    approach: ['Arrival', 'Follow the lit path to the house. Warm light behind the glass shows the way in.'], garage: ['The garage', (h) => (h.cars > 1 ? `Room for ${h.cars} cars, with space to walk around each one.` : 'A bright garage with space to walk around the car.')],
    entrance: ['Entrance hall', 'Stone underfoot, a mirror by the door and a first view straight through the house.'], kitchen: ['Kitchen and dining', 'A marble island for breakfast and a long table for everyone.'], living: ['Living room', 'Two sofas, an open fire and a glass wall towards the garden.'],
    bath: ['Bathroom', 'A deep tub, soft light and marble around the basin.'], bedroom: ['Bedroom', 'A calm room with a wide bed and a full wall of storage.'], guest: ['Guest bedroom', 'Guests have their own quiet room on the ground floor.'],
    stairs: ['The staircase', (h) => `Up the wooden steps between glass rails. The house has ${h.floors} floors.`], master: ['Master bedroom', 'The largest bedroom, with a window over the garden.'], cinema: ['Home cinema', 'Two rows of deep seats in front of a wall-wide screen.'], lounge: ['Upstairs lounge', 'A second living room, away from the noise below.'], kids: ['Children\u2019s room', 'Two beds, a soft rug and shelves for everything.'], games: ['Games room', 'A full-size billiard table under low lamps.'],
    office: ['Home office', 'A wide desk, shelves and a door that closes.'], gym: ['Gym', 'A treadmill, weights and a mirror wall.'], library: ['Library', 'Shelves to the ceiling and one very good armchair.'], studio: ['Studio', 'A work table and daylight for making things.'], music: ['Music room', 'A grand piano with room for listeners.'],
    balcony: ['Top balcony', (h) => (h.pool ? 'The pool far below and the sea on the horizon.' : 'The garden far below and the sea on the horizon.')], down: ['Down the stairs', 'Back down, floor by floor, to the garden doors.'], terrace: ['Terrace and pool', 'A wooden deck, sun loungers and water that glows after dark.'], garden: ['Terrace and garden', 'A wooden deck, a fire table and an open lawn.'], finale: ['The whole house', 'One last look from above.']
  },
  bg: {
    approach: ['Пристигане', 'Осветената пътека води към къщата. Топлата светлина зад стъклото показва входа.'], garage: ['Гаражът', (h) => (h.cars > 1 ? `Място за ${h.cars} коли и пространство да обиколиш всяка от тях.` : 'Светъл гараж, в който можеш да обиколиш колата.')],
    entrance: ['Антре', 'Камък под краката, огледало до вратата и гледка през цялата къща.'], kitchen: ['Кухня и трапезария', 'Мраморен остров за закуска и дълга маса за всички.'], living: ['Хол', 'Два дивана, камина и стъклена стена към градината.'],
    bath: ['Баня', 'Дълбока вана, мека светлина и мрамор около мивката.'], bedroom: ['Спалня', 'Спокойна стая с широко легло и голям гардероб.'], guest: ['Стая за гости', 'Гостите имат своя тиха стая на първия етаж.'],
    stairs: ['Стълбището', (h) => `Нагоре по дървените стъпала между стъклени парапети. Къщата е на ${h.floors} етажа.`], master: ['Голямата спалня', 'Най-голямата спалня с прозорец към градината.'], cinema: ['Домашно кино', 'Два реда дълбоки кресла пред огромен екран.'], lounge: ['Горен хол', 'Втори хол, далеч от шума долу.'], kids: ['Детска стая', 'Две легла, мек килим и рафтове за всичко.'], games: ['Стая за игри', 'Истинска билярдна маса под ниски лампи.'],
    office: ['Кабинет', 'Широко бюро, рафтове и врата, която се затваря.'], gym: ['Фитнес', 'Пътека, тежести и огледална стена.'], library: ['Библиотека', 'Рафтове до тавана и едно много удобно кресло.'], studio: ['Ателие', 'Работна маса и дневна светлина.'], music: ['Музикална стая', 'Роял и място за слушатели.'],
    balcony: ['Горният балкон', (h) => (h.pool ? 'Басейнът е далеч долу, а морето е на хоризонта.' : 'Градината е далеч долу, а морето е на хоризонта.')], down: ['Надолу по стълбите', 'Обратно надолу, етаж по етаж, до вратите към градината.'], terrace: ['Тераса и басейн', 'Дървена тераса, шезлонги и вода, която свети вечер.'], garden: ['Тераса и градина', 'Дървена тераса, огнище и широка поляна.'], finale: ['Цялата къща', 'Последен поглед отгоре.']
  }
};
const WORDING = {
  en: { floor: 'Floor %a of %b', play: 'Play tour', pause: 'Pause', hint: 'Scroll to walk through the house', again: 'Walk again', call: 'Call to book a viewing', floors: 'floors', cars: 'cars', garage: 'garage for % cars', garage1: 'garage', pool: 'pool' },
  bg: { floor: 'Етаж %a от %b', play: 'Пусни обиколката', pause: 'Пауза', sound: 'Звук', mute: 'Спри звука', hint: 'Скролвай, за да вървиш из къщата', again: 'Обиколи пак', call: 'Обади се за оглед', floors: 'етажа', cars: 'коли', garage: 'гараж за % коли', garage1: 'гараж', pool: 'басейн' }
};
// Words for each place; the AI may replace them later
function houseWords(h, lang) {
  const T = TEXT[lang === 'bg' ? 'bg' : 'en'], W = WORDING[lang === 'bg' ? 'bg' : 'en'];
  return { house: { floors: h.floors, cars: h.cars, sport: h.sport, pool: h.pool, rooms: h.rooms }, words: W, tagline: [h.floors > 1 && h.floors + ' ' + W.floors, h.cars && (h.cars > 1 ? W.garage.replace('%', h.cars) : W.garage1), h.pool && W.pool].filter(Boolean).join(' · '),
    stops: places(h).map(k => ({ k, title: T[k][0], text: typeof T[k][1] === 'function' ? T[k][1](h) : T[k][1], facts: [] })),
    stats: [h.floors > 1 && { k: W.floors, v: String(h.floors) }, h.cars > 1 && { k: W.cars, v: String(h.cars) }].filter(Boolean) };
}
const timeOf = (text) => (/\bnight\b|нощ/i.test(text) ? 'night' : /sunny|daylight|bright day|during the day|in the morning|слънчев|дневна светлина|през деня|денем|сутрин/i.test(text) ? 'day' : 'dusk');
module.exports = { tidy, houseSpec, houseWords, places, timeOf, MAX_FLOORS };
