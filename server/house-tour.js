'use strict';
// From the customer's words to the house that is built for the tour: style, place, rooms, cars and colours.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { houseSpec, tidy } = require('./house-spec');
const DIR = path.join(__dirname, '..', 'house');
const S = '(?:^|[^\\p{L}])', has = (t, s) => new RegExp(S + '(?:' + s + ')', 'u').test(t);

const STYLE = [
  ['chalet', 'chalet|log (?:house|cabin|home)|cabin|alpine|wooden (?:house|villa|home)|шале|хижа|дървена (?:къща|вила)|алпийск'],
  ['med', 'mediterranean|spanish|tuscan|greek|italian|средиземномор|гръцк|тоскан|испанск|италианск'],
  ['classic', 'classic|traditional|palace|mansion|manor|castle|victorian|baroque|класическ|имение|палат|дворец|замък|старинн|бароков'],
  ['farm', 'farm|barn|country house|rustic|scandinav|nordic|ranch|селска|скандинав|ранчо|ферма'],
  ['loft', 'loft|industrial|brick|лофт|индустриал|тухлен'],
  ['dark', 'dark (?:modern|house|villa|style|home)|black (?:modern )?(?:house|villa|home|mansion)|gothic|тъмн\\p{L}* (?:къща|вила|стил)|черн\\p{L}* (?:\\p{L}+ )?(?:къща|вила)|готическ'],
  ['modern', 'modern|minimal|contemporary|futur|модерн|минимал|съвремен|футурист']
];
const SITE = [
  ['snow', 'snow|winter|\\bski\\b|aspen|bansko|сняг|снеж|снег|зим|ски(?!\\p{L})|банско|боровец|пампорово'],
  ['desert', 'desert|dunes?|sahara|dubai|пустин|дубай'],
  ['sea', 'sea(?!\\p{L}*t)|ocean|beach|coast|island|waterfront|ibiza|maldiv|santorini|море|морск|плаж|остров|крайбреж|океан|бургас|варна|созопол|несебър'],
  ['mountain', 'mountain|alps|планин|рила|пирин|родоп|алпите'],
  ['city', 'city|urban|downtown|new york|london|paris|tokyo|sofia|в града?(?!\\p{L})|градска|центъра|софия|пловдив'],
  ['forest', 'forest|woods(?!\\p{L})|among trees|гора(?!\\p{L}{3})|горск|дървета'],
  ['hills', 'hills?(?!\\p{L})|vineyard|countryside|village|хълм|лозя|село(?!\\p{L})|полето']
];
const WANT = { bunker: 'bunker|panic room|safe room|(?:bomb|nuclear|underground) shelter|бункер|скривалищ|укрити', cinema: 'cinema|home theat(?:er|re)|movie room|кино', games: 'billiard|pool table|game ?s? ?room|arcade|билярд|игрална|стая за игри', kids: 'kids?(?!\\p{L})|child|nursery|детск', lounge: 'lounge|(?:home )?bar(?!\\p{L})|лаундж|(?:домашен )?бар(?!\\p{L})', office: 'office|study(?!\\p{L})|workspace|кабинет|офис', gym: 'gym(?!\\p{L})|fitness|фитнес', library: 'library|библиотек', music: 'piano|music|studio|пиано|роял|музик|студио', dining: 'dining|трапезария|столова' };
const BEDS = 'bed ?rooms?|beds?(?!\\p{L})|спални|спалня';

const COLORS = { white: 0xf3f0ea, cream: 0xeadfc8, beige: 0xd9cbb2, sand: 0xd8c4a0, grey: 0x9b9a97, black: 0x26272a, navy: 0x27384f, blue: 0x50708f, turquoise: 0x5f9ea0, green: 0x5f7a63, olive: 0x77785a, red: 0xa2453a, orange: 0xc9743f, yellow: 0xe0bd62, pink: 0xdcb0aa, purple: 0x7d6a94, brown: 0x7d5b41, gold: 0xc59a4e, darkwood: 0x6b4c36, lightwood: 0xe6d3b3 };
const PAINT = { white: 0xe6e7e6, cream: 0xd8cdb4, beige: 0xa08a6a, sand: 0xa08a6a, grey: 0x3b4046, silver: 0x9a9da1, black: 0x0b0c0e, navy: 0x0b1c40, blue: 0x0d2f7a, turquoise: 0x0f6f78, green: 0x0d3b2a, olive: 0x3a3f20, red: 0xa30a0a, orange: 0xc44708, yellow: 0xd9a900, pink: 0xc2557e, purple: 0x3c1560, brown: 0x3e2617, gold: 0x9c7830 };
const CNAME = [['navy', 'navy|dark blue|тъмно ?син\\p{L}*'], ['white', 'white|бял\\p{L}*|бел\\p{L}'], ['cream', 'cream|крем\\p{L}*|екрю'], ['beige', 'beige|бежов\\p{L}*'], ['sand', 'sand(?:y|stone)?(?!\\p{L})|пясъчн\\p{L}*'], ['silver', 'silver|сребрист\\p{L}*|сребърн\\p{L}*'], ['grey', 'gr[ae]y|anthracite|сив\\p{L}*|антрацит\\p{L}*'], ['black', 'black|черн\\p{L}*|черен'], ['turquoise', 'turquoise|teal|тюркоаз\\p{L}*'], ['blue', 'blue|син\\p{L}{1,3}(?!\\p{L})|син(?!\\p{L})'], ['olive', 'olive|маслинен\\p{L}*'], ['green', 'green|зелен\\p{L}*'], ['red', 'red(?!\\p{L})|червен\\p{L}*'], ['orange', 'orange|оранжев\\p{L}*'], ['yellow', 'yellow|жълт\\p{L}*'], ['pink', 'pink|розов\\p{L}*'], ['purple', 'purple|violet|лилав\\p{L}*'], ['brown', 'brown|кафяв\\p{L}*'], ['gold', 'gold(?:en)?(?!\\p{L})|златн\\p{L}*|златист\\p{L}*']];
const THING = { roof: 'roof|покрив\\p{L}*', kitchen: 'kitchen|кухн\\p{L}*', fabric: 'sofas?|couch\\p{L}*|furniture|curtains?|диван\\p{L}*|мебели\\p{L}*|завес\\p{L}*|пердета\\p{L}*', floor: 'floor(?:ing)?(?!s)|parquet|под(?:ът|а)?(?!\\p{L})|паркет\\p{L}*', walls: '(?:inside|interior) walls|walls? (?:inside|indoors|in the rooms)|вътрешн\\p{L}* стени\\p{L}*|стени\\p{L}* (?:вътре|отвътре|в стаите)|interior|rooms|inside|стаи\\p{L}*|интериор\\p{L}*|отвътре|вътре', facade: 'house|villa|home|mansion|chalet|cabin|building|facade|outside(?: walls)?|exterior(?: walls)?|къща\\p{L}*|вила\\p{L}*|фасада\\p{L}*|отвън|имение\\p{L}*|шале|хижа\\p{L}*|дом(?:а|ът)?|сграда\\p{L}*', any: 'walls|стени\\p{L}*' };
const PARTS = Object.keys(THING).filter(k => k !== 'any');
const CAR = [['super', 'super ?cars?|sports? ?cars?|supers(?!\\p{L})|супер ?кол\\p{L}*|спортн\\p{L}* кол\\p{L}*'], ['super1', 'ferraris?|lambo\\p{L}*|bugattis?|mclarens?|koenigseggs?|paganis?|hyper ?cars?|ферари\\p{L}*|ламбо\\p{L}*|бугати\\p{L}*|макларън\\p{L}*|кьонигсег\\p{L}*|пагани'],
  ['gt', 'porsches?|aston ?martins?|bentleys?|maseratis?|mustangs?|corvettes?|coup[eé]s?|порше\\p{L}*|астън ?мартин|бентли|мазерати|мустанг\\p{L}*|корвет\\p{L}*|купе(?!\\p{L}*т)'], ['boxy', '4x4s?|off-?road\\p{L}*|g-?(?:class|wagon)s?|hummers?|defenders?|wranglers?|г-?клас\\p{L}*|хамър\\p{L}*|дефендър\\p{L}*'], ['suv', 'suvs?(?!\\p{L})|jeeps?|range rovers?|cayennes?|джип\\p{L}*|рейндж ровър\\p{L}*|ровър'],
  ['cabrio', 'cabrio\\p{L}*|convertibles?|roadsters?|open[- ]top cars?|кабрио\\p{L}*|роудстър\\p{L}*'], ['classic', '(?:classic|vintage|retro|old|antique) cars?|old-?timers?|beetles?|(?:класическ|ретро|стар|антични?)\\p{L}* (?:кол|автомобил)\\p{L}*|олдтаймър\\p{L}*|трабант\\p{L}*|москвич\\p{L}*'], ['sedan1', 'limo\\p{L}*|rolls(?:[- ]royces?)?|mercedes|bmws?(?!\\p{L})|audis?(?!\\p{L})|teslas?|лимузин\\p{L}*|ролс(?:[- ]ройс)?|мерцедес\\p{L}*|бмв|ауди|тесла'], ['sedan', 'sedans?|saloons?|седан\\p{L}*']];
/* the colour people picture when they name a make and no colour */
const MAKE = [['ferrari|ферари', 'red'], ['lambo|ламбо', 'yellow'], ['bugatti|бугати|bmw|бмв', 'blue'], ['mclaren|макларън', 'orange'], ['koenigsegg|кьонигсег|tesla|тесла', 'white'], ['mercedes|мерцедес|porsche|порше|aston|астън', 'silver'], ['bentley|бентли|rolls|ролс', 'black']];
const NUMS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, 'един': 1, 'една': 1, 'едно': 1, 'два': 2, 'две': 2, 'три': 3, 'четири': 4, 'пет': 5, 'шест': 6 };
const NUM = '(\\d{1,2}|' + Object.keys(NUMS).sort((a, b) => b.length - a.length).join('|') + ')', num = (v) => (/^\d+$/.test(v) ? +v : NUMS[v] || 0);

// "black house", "the roof is red", "кухнята да е зелена" -> which part gets which colour
function coloursOf(t) {
  const out = {}; const all = CNAME.map(c => '(' + c[1] + ')').join('|'), nC = CNAME.length, name = (m, at) => { for (let i = 0; i < nC; i++) if (m[at + i]) return CNAME[i][0]; };
  const tone = t.match(new RegExp(S + '(dark|light|pale|тъм\\p{L}*|свет\\p{L}*) (?:\\p{L}+ )?(?:' + THING.floor + ')', 'u')); if (tone) out.floor = /^(dark|тъм)/.test(tone[1]) ? 'darkwood' : 'lightwood';
  for (const k of ['roof', 'kitchen', 'fabric', 'floor', 'walls', 'facade', 'any']) {
    const before = new RegExp(S + '(?:' + all + ')(?:[- ](?:modern|big|large|wooden|stone|brick|marble|tiled|luxury|color(?:ed)?|colour(?:ed)?|small|голям\\p{L}*|малк\\p{L}*|модерн\\p{L}*|дървен\\p{L}*|луксозн\\p{L}*|3d)){0,2} (?:' + THING[k] + ')(?!\\p{L})', 'u'), m = t.match(before);
    if (m) { if (out[k] == null) out[k] = name(m, 1); t = t.replace(m[0], ' , '); continue; }
    const after = new RegExp(S + '(?:' + THING[k] + ')(?: (?:is|are|be|in|to be|must be|should be|painted|color(?:ed)?|colour(?:ed)?|' + (k === 'facade' ? '' : 'with|с|') + 'да|е|са|бъде|бъдат|в|във|цвят|боядисан\\p{L}*)){1,4} (?:' + all + ')', 'u'), q = t.match(after);
    if (q) { if (out[k] == null) out[k] = name(q, 1); t = t.replace(q[0], ' , '); }
  }
  /* "blue walls" without saying which: inside when the house has its own colour, else both */
  if (out.any) { if (out.walls == null) out.walls = out.any; if (out.facade == null) out.facade = out.any; } delete out.any;
  return out;
}
function carsOf(t, total) {
  const kinds = [], colors = []; const all = CNAME.map(c => '(' + c[1] + ')').join('|');
  for (const [k, words] of CAR) for (const m of t.matchAll(new RegExp(S + '(?:' + NUM + ' )?(?:(?:' + all + ') )?(?:' + words + ')(?!\\p{L})', 'gu'))) { const n = Math.min(7, num(m[1] || '') || (/s$|и$|ове$/.test(m[0]) && !/(?:rolls|mercedes|g-?class|ферари|бугати|пагани|бентли|мазерати)$/.test(m[0]) ? 2 : 1)); let c = null; for (let i = 0; i < CNAME.length; i++) if (m[2 + i]) c = CNAME[i][0]; if (!c) { const q = MAKE.find(x => has(m[0], x[0])); if (q) c = q[1]; } for (let i = 0; i < n && kinds.length < 7; i++) { kinds.push(k); colors.push(c ? PAINT[c] : null); } }
  const m = t.match(new RegExp(S + '(?:' + all + ') (?:cars?|кола|коли)(?!\\p{L})', 'u')); let c0 = null; if (m) for (let i = 0; i < CNAME.length; i++) if (m[1 + i]) c0 = PAINT[CNAME[i][0]];
  const q = t.match(new RegExp(S + NUM + '\\s(?:[\\p{L}-]+\\s){0,2}?(?:cars?|supercars?|vehicles|коли|автомобил\\p{L}*|возила|суперколи)(?!\\p{L})', 'u')); const n = Math.min(7, Math.max(total, kinds.length, q ? num(q[1]) : 0, c0 != null || has(t, 'car|кола(?!\\p{L})') && !/no cars?|без кола/.test(t) ? 1 : 0)); if (c0 != null) for (let i = 0; i < n; i++) if (colors[i] == null) colors[i] = c0;
  return { n, kinds, colors };
}
const clampSeed = (v) => (Math.floor(Math.abs(Number(v) || 0)) % 4294967295) >>> 0;
const seedOf = (text) => parseInt(crypto.createHash('sha1').update(String(text || 'house')).digest('hex').slice(0, 8), 16) || 1;
const newSeed = () => crypto.randomInt(1, 4000000000);
// Everything the description says about the house; what it does not say is chosen by the seed
function askOf(text, seed) {
  const t = tidy(text), h = houseSpec(text), grand = has(t, 'mansion|manor|palace|castle|estate(?!\\p{L})|имение|палат|дворец|замък'), noPool = /(no|without( an?)?) (swimming )?pool|без басейн/.test(t), a = { v: 1, seed: clampSeed(seed) || newSeed(), floors: h.asked ? h.floors : grand ? 3 : has(t, 'small|tiny|bungalow|cabin|apartment|penthouse|flat(?!\\p{L})|малк|бунгало|хижа|апартамент|пентхаус') ? 1 : 2, pool: !noPool && (h.pool || grand), sport: h.sport, want: [] };
  const style = STYLE.find(s => has(t, s[1])), site = SITE.find(s => has(t, s[1])); if (style) a.style = style[0]; if (site) a.site = site[0];
  const noWord = (w) => new RegExp('(?:no|without(?: an?)?|без)\\s(?:\\p{L}+\\s)?(?:' + w + ')', 'u').test(t);
  for (const k in WANT) if (has(t, WANT[k]) && !noWord(WANT[k])) a.want.push(k);
  a.bunker = a.want.includes('bunker');
  const flat = /apartment|penthouse|\bflat\b|апартамент|пентхаус/.test(t); if (flat) { a.flat = true; if (!a.site) a.site = 'city'; }
  const c = carsOf(t, h.cars); a.cars = flat || /(no|without( an?)?) garage|без гараж/.test(t) ? 0 : c.n; if (a.cars) { a.carKinds = c.kinds.slice(0, 7); if (c.colors.some(x => x != null)) a.carColors = c.colors; }
  const b = t.match(new RegExp(S + NUM + '[ -](?:\\p{L}+ )?(?:' + BEDS + ')', 'u')); if (b) a.beds = Math.min(8, num(b[1])); if (a.beds > 2 && a.floors < 2 && !h.asked && !flat) a.floors = 2;
  if (/flat roof|плос\p{L}* покрив|равен покрив/u.test(t)) a.roof = 'flat'; else if (/tiled roof|roof tiles|керемид/u.test(t)) a.roof = 'tile'; else if (/(pitched|gable|hip|sloped) roof|(скатен|двускатен|четирискатен)/u.test(t)) a.roof = 'hip';
  const col = coloursOf(t); a.colors = {}; for (const k in col) a.colors[k] = COLORS[col[k]];
  if (!a.style && col.facade === 'black') a.style = 'dark';
  return a;
}
const STYLES = STYLE.map(s => s[0]), SITES = SITE.map(s => s[0]);
// Gaps the AI may fill; what the customer wrote always wins and a bunker is built only when it was asked for
function fillGaps(ask, j) {
  const o = j && typeof j === 'object' ? j : {}, a = Object.assign({}, ask, { want: ask.want.slice(), colors: Object.assign({}, ask.colors) });
  if (!a.style && STYLES.includes(o.style)) a.style = o.style; if (!a.site && SITES.includes(o.place)) a.site = o.place;
  for (const k of Array.isArray(o.rooms) ? o.rooms.slice(0, 8) : []) if (k !== 'bunker' && WANT[k] && !a.want.includes(k)) a.want.push(k);
  for (const k of PARTS) if (a.colors[k] == null && o.colors && Object.prototype.hasOwnProperty.call(COLORS, o.colors[k])) a.colors[k] = COLORS[o.colors[k]];
  return a;
}
// A house saved before this version only knows floors, cars, pool and rooms
function askFromOld(villa, seedText) {
  const h = (villa && villa.house) || {}, seed = seedOf(seedText || (villa && villa.name));
  const map = { studio: 'music' }, want = (Array.isArray(h.rooms) ? h.rooms.flat() : []).map(k => map[k] || k).filter(k => WANT[k] && k !== 'bunker');
  return { v: 1, seed, floors: h.floors || 1, cars: h.cars || 0, pool: h.pool !== false, sport: !!h.sport, want: [...new Set(want)], colors: {} };
}
const VIEW = { en: { sea: 'the sea', forest: 'the forest', hills: 'the hills', mountain: 'the mountains', snow: 'the snowy peaks', city: 'the city', desert: 'the dunes' }, bg: { sea: 'морето', forest: 'гората', hills: 'хълмовете', mountain: 'планината', snow: 'снежните върхове', city: 'града', desert: 'дюните' } };
function textsOf(a, lang) {
  const bg = lang === 'bg', v = VIEW[bg ? 'bg' : 'en'][a.site] || (bg ? 'градината' : 'the garden');
  return bg ? {
    approach: ['Пристигане', 'Първо около цялата къща, после вътре.'], garage: ['Гаражът', a.cars > 1 ? `${a.cars} коли и пространство да обиколиш всяка от тях.` : 'Кола, инструменти и място да я обиколиш.'],
    entrance: ['Антре', 'Пейка до вратата, мек килим и пътят към цялата къща.'], living: ['Хол', 'Дълбоки дивани, мека светлина и стъклена стена към градината.'], kitchen: ['Кухня', 'Остров със столове, дълъг плот и всичко под ръка.'], dining: ['Трапезария', 'Голяма маса под стъклени лампи, с място за всички.'],
    bath: ['Баня', 'Стъклен душ, камък и огледало с мека светлина.'], master: ['Голямата спалня', 'Най-спокойната стая в къщата, със своя гледка.'], bedroom: ['Спалня', 'Широко легло, мека светлина и място за дрехите.'], stairs: ['Стълбището', a.floors > 1 ? `Стъпало по стъпало. Къщата е на ${a.floors} етажа.` : 'Стъпало по стъпало.'],
    office: ['Кабинет', 'Бюро до прозореца и стена с книги.'], library: ['Библиотека', 'Книги до тавана и четири удобни кресла.'], gym: ['Фитнес', 'Пътеки, колело, тежести и стойка за клек.'], games: ['Стая за игри', 'Билярдна маса под ниски лампи и три игрални автомата.'], cinema: ['Домашно кино', 'Два реда дивани и екран от стена до стена.'], kids: ['Детска стая', 'Легло къщичка, светещи лампички и много място за игра.'], music: ['Музикална стая', 'Роял, китари на стената и диван за слушатели.'], lounge: ['Бар и лаундж', 'Бар с високи столове и меки кресла около ниска маса.'],
    down: ['Надолу', 'По стълбите към долното ниво.'],
    bunker: ['Бункерът', 'Под земята: легла, запаси, вода и тежка стоманена врата.'], balcony: ['Горният балкон', `Гледка отвисоко към ${v}.`], terrace: ['Тераса и басейн', 'Дървена тераса, шезлонги и вода, която свети вечер.'], garden: ['Градината', 'Дървена тераса, меки дивани и широка поляна.'], finale: ['Цялата къща', 'Последен поглед отгоре.']
  } : {
    approach: ['Arrival', 'Once around the whole house, then inside.'], garage: ['The garage', a.cars > 1 ? `${a.cars} cars, and space to walk around each one.` : 'The car, the tools and space to walk around it.'],
    entrance: ['Entrance hall', 'A bench by the door, a soft runner and the way into the whole house.'], living: ['Living room', 'Deep sofas, soft light and a glass wall towards the garden.'], kitchen: ['Kitchen', 'An island with stools, a long worktop and everything within reach.'], dining: ['Dining room', 'One big table under glass lamps, with a seat for everyone.'],
    bath: ['Bathroom', 'A glass shower, stone and a softly lit mirror.'], master: ['Main bedroom', 'The calmest room in the house, with its own view.'], bedroom: ['Bedroom', 'A wide bed, soft light and room for every coat.'], stairs: ['The staircase', a.floors > 1 ? `Step by step. The house has ${a.floors} floors.` : 'Step by step.'],
    office: ['Home office', 'A desk by the window and a wall of books.'], library: ['Library', 'Books to the ceiling and four good armchairs.'], gym: ['Gym', 'Treadmills, a bike, weights and a squat rack.'], games: ['Games room', 'A billiard table under low lamps and three arcade machines.'], cinema: ['Home cinema', 'Two rows of sofas and a screen from wall to wall.'], kids: ['Children’s room', 'A little house for a bed, fairy lights and plenty of floor to play on.'], music: ['Music room', 'A grand piano, guitars on the wall and a sofa for listeners.'], lounge: ['Bar and lounge', 'A bar with high stools and soft chairs around a low table.'],
    down: ['Going down', 'The stairs to the level below.'],
    bunker: ['The bunker', 'Below ground: bunk beds, supplies, water and a heavy steel door.'], balcony: ['Top balcony', `A high view over ${v}.`], terrace: ['Terrace and pool', 'A wooden deck, sun loungers and water that glows after dark.'], garden: ['The garden', 'A wooden deck, soft sofas and a wide lawn.'], finale: ['The whole house', 'One last look from above.']
  };
}
const WORDS_BG = { floor: 'Етаж %a от %b', under: 'Под земята', outside: 'Навън', play: 'Пусни', pause: 'Пауза', map: 'Стаи', day: 'Ден', dusk: 'Вечер', night: 'Нощ', colors: 'Цветове', facade: 'Къщата отвън', walls: 'Стени', floorc: 'Под', fabric: 'Завеси и възглавници', reset: 'Първите цветове', sound: 'Звук', mute: 'Без звук', hint: 'Скролвай, за да вървиш. Плъзни настрани, за да се огледаш.', again: 'Обиколи пак', another: 'Друга къща', call: 'Обади се за оглед', close: 'Затвори', loading: 'Отваряме следващата стая', credits: 'Модели на мебели: Amazon.com (ABO dataset, CC BY 4.0), от M. Guillaumin, T. Dideriksen, K. Deng, H. Arora, J. Collins и J. Malik. Растения: LOLIPOP (CC BY 4.0).' };
// The places of the new tour, for the AI that writes the words
function tourPlaces(a) { const T = textsOf(a, 'en'), L = ['approach', ...(a.cars ? ['garage'] : []), 'entrance', 'living', 'kitchen', 'bath', ...(a.floors > 1 ? ['stairs', 'master', 'bedroom', 'balcony'] : ['master']), ...a.want, a.pool ? 'terrace' : 'garden', 'finale']; return [...new Set(L)].map(k => [k, T[k][1]]); }
function tagline(a, lang) { const bg = lang === 'bg', p = []; if (a.floors > 1) p.push(bg ? a.floors + ' етажа' : a.floors + ' floors'); if (a.cars) p.push(a.cars > 1 ? (bg ? 'гараж за ' + a.cars + ' коли' : 'garage for ' + a.cars + ' cars') : bg ? 'гараж' : 'garage'); if (a.pool) p.push(bg ? 'басейн' : 'pool'); if (a.bunker) p.push(bg ? 'бункер' : 'bunker'); return p.join(' · '); }
// What the page gets. `villa` is the saved text and house of this site.
function tourConfig(villa, { lang, seedText, seed, another, time } = {}) {
  const v = villa || {}, a = Object.assign({}, v.ask && v.ask.v ? v.ask : askFromOld(v, seedText)); if (seed) a.seed = clampSeed(seed) || a.seed;
  const texts = textsOf(a, lang), w = v.said || {}; for (const k in texts) if (Array.isArray(w[k])) texts[k] = [w[k][0] || texts[k][0], w[k][1] || texts[k][1]];
  return { name: v.name || '', tagline: v.tagline || tagline(a, lang), seed: a.seed, time: time || v.time || 'dusk', house: { floors: a.floors, cars: a.cars, carKinds: a.carKinds || [], carColors: a.carColors || [], want: a.want, beds: a.beds || 0, pool: a.pool, sport: a.sport, site: a.site, style: a.style, roof: a.roof, bunker: !!a.bunker, flat: !!a.flat }, colors: a.colors || {}, texts, words: lang === 'bg' ? WORDS_BG : {}, stats: (v.stats || []).filter(x => !(a.cars > 1 && /^cars$|^коли$/i.test(x.k))).slice(0, 4), another: !!another };
}

/* ---- files ---- */
let version = null;
const fileVersion = () => { if (!version) { const h = crypto.createHash('sha1'); for (const f of fs.readdirSync(DIR).filter(f => /\.(js|json)$/.test(f)).sort()) h.update(fs.readFileSync(path.join(DIR, f))); for (const d of ['rooms', 'tx']) try { for (const f of fs.readdirSync(path.join(DIR, d)).sort()) h.update(f + fs.statSync(path.join(DIR, d, f)).size); } catch (e) { /* not there yet */ } version = h.digest('hex').slice(0, 10); } return version; };
const TYPE = { js: 'text/javascript; charset=utf-8', json: 'application/json; charset=utf-8', webp: 'image/webp', bin: 'application/octet-stream' };
// /house/<version>/tour.js: the version is part of the address, so browsers may keep the files for good
function houseFiles(app, oldEngine) {
  app.get(/^\/house\/[0-9a-f]{6,16}\/((?:rooms\/|tx\/)?[a-zA-Z0-9_]{1,40}\.(js|json|webp|bin))$/, (req, res) => {
    const name = req.params[0], ext = req.params[1]; res.set({ 'Cache-Control': 'public, max-age=31536000, immutable', 'Content-Type': TYPE[ext], 'X-Content-Type-Options': 'nosniff' });
    if (name === 'old.js') return res.send(oldEngine);
    const gz = ext === 'bin', file = path.join(DIR, name + (gz ? '.gz' : '')); if (!fs.existsSync(file)) { res.set('Cache-Control', 'no-store'); return res.status(404).type('text/plain').send('Not found'); }
    if (gz) res.set('Content-Encoding', 'gzip'); res.sendFile(file, { headers: { 'Content-Type': TYPE[ext] }, cacheControl: false, acceptRanges: false });
  });
}
// Starts the tour; if this device cannot run it, the simpler house from before takes over
const starter = () => { const b = '/house/' + fileVersion() + '/'; return 'const c=JSON.parse(document.getElementById("go-villa-cfg").textContent);const old=()=>import("' + b + 'old.js");try{const ok=!!document.createElement("canvas").getContext("webgl2");if(!ok||!c.tour)throw 0;const m=await import("' + b + 'tour.js");await m.start(Object.assign({phone:c.phone,accent:c.accent},c.tour))}catch(e){if(e)console.warn("[house tour]",e&&e.message);if(!document.body.classList.contains("go-villa-on"))await old()}'; };
// The free preview: the same house engine without an account; `make` leads to the builder with this very house
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function housePage({ text, seed, bg, importmap, accent, time, title, index }) {
  const ask = askOf(text, seed), lang = bg ? 'bg' : 'en', d = String(text || '').replace(/\s+/g, ' ').trim(), name = title ? title : ask.flat ? (bg ? 'Апартаментът' : 'The apartment') : bg ? 'Къщата' : 'The house';
  const tour = tourConfig({ name, ask, time: ['day', 'dusk', 'night'].includes(time) ? time : require('./house-spec').timeOf(text) }, { lang, another: true }), q = bg ? '&lang=bg' : '', photos = '/tours/preview?photos=1&d=' + encodeURIComponent(d) + q;
  tour.make = { href: '/ai-sites?tour=' + encodeURIComponent(d) + '&house=' + ask.seed, label: bg ? 'Направи я мой сайт' : 'Make it my website' }; tour.back = { href: '/tours' + (bg ? '?lang=bg' : ''), label: bg ? 'Опиши друга' : 'Describe another' };
  const cfg = JSON.stringify({ name, accent: accent || '#e3b553', tour }).replace(/</g, '\\u003c'), v = '/house/' + fileVersion() + '/';
  return '<!doctype html><html lang="' + lang + '" class="gv-pre"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>' + esc(name + ': ' + tour.tagline) + ' | GoldOffer</title>' + (index ? '<meta name="description" content="' + esc((bg ? 'Обиколи къщата и мини през всички стаи със скрол: ' : 'Circle the house and walk through every room by scrolling: ') + tour.tagline) + '">' : '<meta name="robots" content="noindex">') + '<meta name="theme-color" content="#0b0b0d"><link rel="icon" href="/favicon.svg"><style>*{margin:0}html,body{background:#0b0b0d;color:#f6f3ec;font:16px/1.5 Inter,system-ui,-apple-system,"Segoe UI",sans-serif}.gv-load{position:fixed;inset:0;z-index:9;display:grid;place-content:center;justify-items:center;gap:18px;padding:24px;text-align:center;background:#0b0b0d;transition:opacity .6s}.gv-load p{max-width:34ch;color:#cfcac0}.gv-load b{font-weight:600;font-size:clamp(24px,5vw,38px);letter-spacing:-.03em;line-height:1.1}.gv-load i{width:160px;height:2px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden;display:block}.gv-load i:after{content:"";display:block;width:40%;height:100%;background:#e3b553;animation:l 1.3s ease-in-out infinite}@keyframes l{0%{transform:translateX(-110%)}100%{transform:translateX(270%)}}html:not(.gv-pre) .gv-load{opacity:0;pointer-events:none}@media(prefers-reduced-motion:reduce){.gv-load i:after{animation:none;width:100%}}</style><script type="importmap">' + importmap + '</script></head><body><div class="gv-load" role="status"><b>' + (bg ? 'Строим къщата' : 'Building the house') + '</b><p>' + esc(tour.tagline || d.slice(0, 120)) + '</p><i></i></div><noscript><p style="padding:40px">' + (bg ? 'За разходката е нужен JavaScript.' : 'The tour needs JavaScript.') + '</p></noscript><script type="application/json" id="go-villa-cfg">' + cfg + '</script><script type="module">const c=JSON.parse(document.getElementById("go-villa-cfg").textContent),off=()=>location.replace(' + JSON.stringify(photos) + ');try{if(!document.createElement("canvas").getContext("webgl2"))throw Error("no webgl2");const m=await import("' + v + 'tour.js");await m.start(Object.assign({accent:c.accent},c.tour))}catch(e){console.warn("[house tour]",e&&e.message);if(!document.body.classList.contains("go-villa-on"))off()}</script></body></html>';
}
module.exports = { housePage, askOf, fillGaps, tourConfig, tourPlaces, tagline, houseFiles, starter, fileVersion, newSeed, seedOf, STYLES, SITES, COLORS, WANT };
