'use strict';
// From the customer's words to the house that is built for the tour: style, place, rooms, cars and colours.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { houseSpec, tidy } = require('./house-spec');
const PL = require('./house-places');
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
const WANT = { bunker: 'bunker|panic room|safe room|(?:bomb|nuclear|underground) shelter|бункер|скривалищ|укрити', cinema: 'cinema|home theat(?:er|re)|movie room|кино', games: 'billiard|pool table|game ?s? ?room|arcade|билярд|игрална|стая за игри', kids: 'kids?(?!\\p{L})|child|nursery|детск', lounge: 'lounge|(?:home )?bar(?!\\p{L})|лаундж|(?:домашен )?бар(?!\\p{L})', office: 'office|study(?!\\p{L})|workspace|кабинет|офис', gym: 'gym(?!\\p{L})|fitness|фитнес', library: 'library|библиотек', music: 'piano|music|studio|пиано|роял|музик|студио', dining: 'dining|трапезария|столова', spa: 'spa(?!\\p{L})|saunas?(?!\\p{L})|hammam|спа(?!\\p{L})|сауна|хамам' };
// Rooms that only other places than houses get, with the name of the room that is built
const MORE = { rest1: 'restaurant|ресторант', meeting: 'meeting|conference|заседателн|конферентн', shop1: 'shops?(?!\\p{L})|boutique|магазин|бутик', salon: 'salon|barber|hair ?dress|фризьор|салон за красота', clinic: 'clinic|medical|laborator|labs?(?!\\p{L})|лаборатори|медицинск|лекарск', gallery: 'galler|галери|изложб', storage: 'storage|ware ?house|склад', class1: 'class ?room|training room|учебна зала|класна стая|обучени', desks: 'open[- ]space|work ?stations?|работни места|работна зала', showroom: 'showroom|шоу ?рум', works: 'production|workshop|производств|работилниц|цех' };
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
function carsOf(t, total, most = 7) {
  const kinds = [], colors = []; const all = CNAME.map(c => '(' + c[1] + ')').join('|');
  for (const [k, words] of CAR) for (const m of t.matchAll(new RegExp(S + '(?:' + NUM + ' )?(?:(?:' + all + ') )?(?:' + words + ')(?!\\p{L})', 'gu'))) { const n = Math.min(most, num(m[1] || '') || (/s$|и$|ове$/.test(m[0]) && !/(?:rolls|mercedes|g-?class|ферари|бугати|пагани|бентли|мазерати)$/.test(m[0]) ? 2 : 1)); let c = null; for (let i = 0; i < CNAME.length; i++) if (m[2 + i]) c = CNAME[i][0]; if (!c) { const q = MAKE.find(x => has(m[0], x[0])); if (q) c = q[1]; } for (let i = 0; i < n && kinds.length < most; i++) { kinds.push(k); colors.push(c ? PAINT[c] : null); } }
  const m = t.match(new RegExp(S + '(?:' + all + ') (?:cars?|кола|коли)(?!\\p{L})', 'u')); let c0 = null; if (m) for (let i = 0; i < CNAME.length; i++) if (m[1 + i]) c0 = PAINT[CNAME[i][0]];
  const q = t.match(new RegExp(S + NUM + '\\s(?:[\\p{L}-]+\\s){0,2}?(?:cars?|supercars?|vehicles|коли|автомобил\\p{L}*|возила|суперколи)(?!\\p{L})', 'u')); const n = Math.min(most, Math.max(total, kinds.length, q ? num(q[1]) : 0, c0 != null || has(t, 'car|кола(?!\\p{L})') && !/no cars?|без кола/.test(t) ? 1 : 0)); if (c0 != null) for (let i = 0; i < n; i++) if (colors[i] == null) colors[i] = c0;
  return { n, kinds, colors, count: Math.max(kinds.length, q ? num(q[1]) : 0, new RegExp(S + '(?:1|one|a single|една|единствена|само) (?:\\p{L}+ )?(?:car|кола|автомобил)(?!\\p{L})', 'u').test(t) ? 1 : 0), said: Math.max(kinds.length, q ? num(q[1]) : 0, c0 != null || /(?:garage|гараж)/.test(t) ? 1 : 0) };
}
const clampSeed = (v) => (Math.floor(Math.abs(Number(v) || 0)) % 4294967295) >>> 0;
const seedOf = (text) => parseInt(crypto.createHash('sha1').update(String(text || 'house')).digest('hex').slice(0, 8), 16) || 1;
const newSeed = () => crypto.randomInt(1, 4000000000);
// Everything the description says about the house; what it does not say is chosen by the seed
// `only` is the kind of place the customer picked from the list; without it the words decide
const MANY = 20; /* more cars than this would stutter on a phone */
function askOf(text, seed, only, old) { /* old: the ready examples keep the plans they were made with */
  const t = tidy(text), f = old ? null : PL.named(t), row = f && (!only || only === f.row.kind) ? f.row : null, q = row ? (' ' + t + ' ').slice(0, f.i) + ' ' + (' ' + t + ' ').slice(f.i + f.len) : t /* the words without the name: a music school is not a wish for a piano room */, h = houseSpec(text), grand = has(t, 'mansion|manor|palace|castle|estate(?!\\p{L})|имение|палат|дворец|замък'), noPool = /(no|without( an?)?) (swimming )?pool|без басейн/.test(t), a = { v: old ? 1 : 4, seed: clampSeed(seed) || newSeed(), floors: h.asked ? h.floors : grand ? 3 : has(t, 'small|tiny|bungalow|cabin|apartment|penthouse|flat(?!\\p{L})|малк|бунгало|хижа|апартамент|пентхаус') ? 1 : 2, pool: !noPool && (h.pool || grand), sport: h.sport, want: [] };
  const kind = row ? row.kind : only === 'home' || PL.INFO[only] ? only : PL.detect(t);
  const style = STYLE.find(s => has(t, s[1])), site = SITE.find(s => has(t, s[1])); if (style) a.style = style[0]; if (site) a.site = site[0];
  const noWord = (w) => new RegExp('(?:no|without(?: an?)?|без)\\s(?:\\p{L}+\\s)?(?:' + w + ')', 'u').test(t);
  for (const k in WANT) if (has(q, WANT[k]) && !noWord(WANT[k])) a.want.push(k);
  a.bunker = a.want.includes('bunker');
  const flat = kind === 'flat'; if (flat) { a.flat = true; if (!a.site) a.site = 'city'; }
  const c = carsOf(old ? t : t.replace(/(?<!\d)\d{3,6}(?= (?:[\p{L}-]+ ){0,2}?(?:cars?|коли|автомобил))/gu, '99'), h.cars, old ? 7 : MANY); /* a hundred cars: as many as we can */ a.cars = flat || /(no|without( an?)?) garage|без гараж/.test(t) ? 0 : old ? c.n : Math.min(16, c.n); if (a.cars) { a.carKinds = c.kinds.slice(0, MANY); if (c.colors.some(x => x != null)) a.carColors = c.colors; }
  const b = t.match(new RegExp(S + NUM + '[ -](?:\\p{L}+ )?(?:' + BEDS + ')', 'u')); if (b) a.beds = Math.min(8, num(b[1])); if (a.beds > 2 && a.floors < 2 && !h.asked && !flat) a.floors = 2;
  if (/flat roof|плос\p{L}* покрив|равен покрив/u.test(t)) a.roof = 'flat'; else if (/tiled roof|roof tiles|керемид/u.test(t)) a.roof = 'tile'; else if (/(pitched|gable|hip|sloped) roof|(скатен|двускатен|четирискатен)/u.test(t)) a.roof = 'hip';
  const col = coloursOf(t); a.colors = {}; for (const k in col) a.colors[k] = COLORS[col[k]];
  if (!a.style && col.facade === 'black') a.style = 'dark';
  const small = has(t, 'small|tiny|little|mini(?!\\p{L})|малк|мини(?!\\p{L})|миниатюр'); if (!kind) a.vague = true;
  if (has(t, 'huge|giant|enormous|massive|gigantic|very big|огромн?|гигантск|грамадн|мащабн|мега(?!\\p{L})')) a.wide = true; if (PL.isUnder(t) && kind !== 'submarine' && kind !== 'yacht' && kind !== 'station') { a.under = true; delete a.site; }
  if (kind !== 'home' && kind) toPlace(a, kind, { floors: h.asked, count: c.count, cars: /(no|without( an?)?) (garage|parking|cars)|без (гараж|паркинг|коли)/.test(t) ? 0 : c.n || null, pool: noPool ? false : /pool(?! table)|басейн/.test(t) ? true : null, small, own: PL.ownWord(t, kind), more: Object.keys(MORE).filter(k => has(q, MORE[k])) }), sizeOf(a, t); else if (a.under) a.pool = false; if (!a.place) sizeOf(a, t);
  if (row) byName(a, row, { floors: h.asked, cars: /(no|without( an?)?) (garage|parking|cars)|без (гараж|паркинг|коли)/.test(t) ? 0 : c.said });
  else if (a.v >= 2 && a.place === 'restaurant' && ['club', 'bar'].includes(PL.nounFor(a)[0]) && !a.want.includes('lounge')) a.want.push('lounge');
  if (a.v >= 4 && a.place && !a.hall && (small || has(t, 'малък') || a.place === 'clinic' && !a.fit && has(t, 'dent|vet(?!\\p{L})|veterinar|зъбо|стомат|ветеринар|кабинет|козмет|cosmetic|practice'))) a.hall = '-'; // a small one has no great hall
  return a;
}
// What stands in the garage of a fire station, a police station or an ambulance base: no racing cars
const FLEET = { fire: [['boxy', 'suv'], [PAINT.red]], police: [['suv', 'sedan'], [PAINT.white, PAINT.navy]], rescue: [['boxy', 'suv'], [PAINT.white, PAINT.orange]], cross: [['boxy', 'suv'], [PAINT.white]], crossg: [['boxy', 'suv'], [PAINT.white]] };
const BAYS = { fire: require('../house/rooms.json').hfire, service: require('../house/rooms.json').hserv };
// A building with a name of its own: its form outside, the rooms only it has, and cars only when the words ask for them
function byName(a, row, said) {
  const N = PL.NAMES, top = N.FLOORS[row.mark]; a.own = row.key; if (row.mark) a.mark = row.mark; if (row.hall) a.hall = row.hall; else if (a.v >= 4 && PL.HALL4[row.key]) a.hall = PL.HALL4[row.key]; /* its own main hall; '-': none */ if (a.v >= 4 && PL.GOODS[row.key]) a.goods = PL.GOODS[row.key];
  if (row.fit) { a.fit = row.fit; const X = PL.FITS[row.fit]; if (!X.pool) a.pool = false; if (!X.cars) { a.cars = a.place === 'garage' ? a.cars : said.cars || 0; if (!a.cars) { delete a.carKinds; delete a.carColors; } } }
  for (const k of row.want) if (!a.want.includes(k)) a.want.push(k);
  if (top) { a.floors = Math.min(a.floors, top); if (a.place && a.exact) a.exact = a.floors > 1; } if (N.WRAP.has(row.mark)) a.pool = false;
  /* since v 4 the engines of a fire station and the cars in a car service stand in its big hall; a garage besides only when the words name cars */ if (a.v >= 4 && a.place === 'garage' && BAYS[row.fit] && !said.cars) { a.cars = 0; delete a.count; delete a.carKinds; delete a.carColors; }
  const most = a.place === 'garage' && !row.fit ? 11 : 7; if (row.mark && a.cars > most) a.cars = most;
  if (!a.place) { a.cars = Math.min(row.mark ? 7 : 16, said.cars || 0); if (!said.floors) a.floors = ['tree', 'hang'].includes(row.mark) ? 1 : top || 1 + a.seed % 2; if (!a.cars) { delete a.carKinds; delete a.carColors; } }
  const F = FLEET[row.mark]; if (F && a.cars && !(a.carKinds || []).length) { a.carKinds = Array.from({ length: a.cars }, (_, i) => F[0][i % F[0].length]); a.carColors = Array.from({ length: a.cars }, (_, i) => F[1][i % F[1].length]); }
}
// How long a yacht or a submarine is, in metres, when the customer says it: "40 метрова яхта", "150m", "200 ft", "сто метра"
const TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, 'двадесет': 20, 'двайсет': 20, 'тридесет': 30, 'трийсет': 30, 'четиридесет': 40, 'четирийсет': 40, 'петдесет': 50, 'шестдесет': 60, 'шейсет': 60, 'седемдесет': 70, 'осемдесет': 80, 'деветдесет': 90, 'сто': 100, 'двеста': 200 };
function lengthOf(t) {
  for (const m of t.matchAll(new RegExp('(?:^|[^\\p{L}\\d.,])(\\d{2,4}|(?:a |one )?(?:' + Object.keys(TENS).join('|') + '))(?:[.,]\\d)?[ -]{0,2}(m|mt|mtr?s?|met(?:er|re)\\p{L}*|metr\\p{L}*|м|мет(?:р|ъ)\\p{L}*|ft|feet|foot|фут\\p{L}*)(?![\\p{L}²2])', 'gu'))) { const n = (/^\d/.test(m[1]) ? +m[1] : TENS[m[1].replace(/^(a|one) /, '')]) * (/^f|^фут/.test(m[2]) ? .3048 : 1); if (n >= 12 && n <= 600) return Math.round(n); }
  return 0;
}
// Extras a customer may want or may not want: true, false, or not there when nothing was said about them
const EXTRA = { heli: 'heli-?\\s?(?:pad|deck|port|copter)\\p{L}*|helicopter\\p{L}*|chopper|helikopter\\p{L}*|heliko\\p{L}*|хелик\\p{L}*|вертолет\\p{L}*', pool: '(?:swimming )?pool(?!s? table)\\p{L}*|basein\\p{L}*|басейн\\p{L}*', tub: 'hot ?tub\\p{L}*|jacuzzi\\p{L}*|whirlpool\\p{L}*|djakuzi|джакуз\\p{L}*', jets: 'jet ?-?skis?|jets?(?!\\p{L})|tenders?(?!\\p{L})|джет\\p{L}*|скутер\\p{L}*', slide: '(?:water ?)?slides?(?!\\p{L})|(?:водна )?пързалк\\p{L}*' };
const NOT = '(?:no|without|minus|no need for|(?:don.?t|do not|doesn.?t|does not) (?:want|need|have)|not|без|няма|нямам|не (?:искам|ща|желая|трябва|е нужн\\p{L}*)(?: да има)?|да няма|без да има|bez|ne iskam|nqma)';
function extrasOf(t) {
  const o = {}; for (const k in EXTRA) { if (!has(t, EXTRA[k])) continue; o[k] = !new RegExp(S + NOT + '(?:[\\s]+(?:an?|any|the|да|има|с|и|or|nor|или|нито|[\\p{L}]{3,}))?[\\s]+(?:' + EXTRA[k] + ')', 'u').test(t) && !new RegExp(S + NOT + '[^.,;]{0,40}(?: or | nor | and | и | или | нито )(?:an? )?(?:' + EXTRA[k] + ')', 'u').test(t); }
  if (o.heli && new RegExp(S + '(?:helicopters?(?! (?:pad|deck|landing))|chopper|хеликоптери?(?!\\p{L}))', 'u').test(t)) o.copter = true;
  return o;
}
// From "a house" to any other place: how many floors, cars and which rooms that kind has
const CAP = { flat: 2, submarine: 2, station: 2, bunker: 1, block: 60, hotel: 60, office: 120, mall: 6, clinic: 12 };
function sizeOf(a, t) {
  const long = a.place === 'yacht' || a.place === 'submarine', x = extrasOf(t), n = long ? lengthOf(t) : 0;
  if (n) a.len = Math.max(20, Math.min(190, n)); else if (long && a.wide) a.len = a.place === 'yacht' ? 140 : 95; else if (long && has(t, 'small|tiny|little|mini(?!\\p{L})|малк|мини(?!\\p{L})')) a.len = 36; else if (a.place === 'yacht' && has(t, 'super-? ?yacht|mega-? ?yacht|супер-? ?яхт|мега-? ?яхт|круиз|cruise|liner|лайнер')) a.len = /cruise|liner|круиз|лайнер/.test(t) ? 170 : 110;
  /* an Orthodox church has an icon wall and domes, a western one a pointed tower and pews; in Bulgaria most are Orthodox */
  if (a.place === 'church') { if (has(t, 'православ|orthodox|bulgarian|българск|russian|руск|greek|гръцк|serbian|сръбск|икон|icon|манастир|monaster|метох|храм')) a.orth = true; else if (has(t, 'католи|catholic|gothic|готич|протестант|protestant|lutheran|anglican|витраж|stained|cathedral|chapel|basilica|abbey|орган(?!\\p{L})|organ(?!\\p{L})')) a.orth = false; else a.orth = /[а-я]/i.test(t) ? a.seed % 4 !== 0 : a.seed % 3 === 0; }
  if (a.place === 'mosque') { const m = t.match(new RegExp('(?:^|[^\\p{L}\\d])' + '(\\d|one|two|three|four|five|six|един|едно|две|три|четири|пет|шест) (?:\\p{L}+ )?(?:minarets?|минарет\\p{L}*|минаре)', 'u')); if (m) a.minarets = Math.min(6, Math.max(1, +m[1] || { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, 'един': 1, 'едно': 1, 'две': 2, 'три': 3, 'четири': 4, 'пет': 5, 'шест': 6 }[m[1]])); }
  if (a.place !== 'yacht') { delete x.pool; delete x.tub; delete x.jets; delete x.slide; } if (Object.keys(x).length) a.extras = x;
}
function toPlace(a, kind, said) {
  const I = PL.INFO[kind], q = said || {}, ship = ['yacht', 'submarine', 'station'].includes(kind); a.place = kind; delete a.vague; if (typeof q.own === 'string' || q.own >= 0) a.own = q.own; if (a.v >= 3 && !a.hall && !a.fit && !ship) { const f = { airport: 'terminal', station: 'terminal', theatre: 'stage', 'opera house': 'stage', 'concert hall': 'stage' }[PL.nounFor(a)[0]], X = f && PL.FITS[f]; if (X) { a.fit = f; if (!X.pool) a.pool = false; if (!X.cars) { a.cars = q.cars || 0; if (!a.cars) { delete a.carKinds; delete a.carColors; } } } } if (kind === 'flat') a.flat = true; else delete a.flat;
  let n = q.floors || (q.small && I.floors > 1 ? I.floors - 1 : 0); if (kind === 'bunker' && n) { a.deep = Math.max(2, Math.min(3, n)); n = 0; } if (n) a.exact = true;
  a.floors = n ? Math.max(1, Math.min(CAP[kind] || 4, n)) : I.floors;
  a.cars = ship || kind === 'flat' || kind === 'showroom' ? 0 : q.cars != null ? Math.min(a.v >= 2 ? kind === 'garage' ? MANY : 16 : 4, q.cars) : I.cars || 0; if (a.v >= 2) { if (kind === 'garage' && q.count > 0) { a.cars = Math.min(MANY, q.count); a.count = true; } else if (kind === 'garage') a.cars = I.cars; } else if (kind === 'garage' && q.cars === 1 && !(a.carKinds || []).length) a.cars = I.cars;
  a.pool = !ship && kind !== 'flat' && !a.under && (q.pool != null ? q.pool : !!I.pool); if (ship) delete a.site;
  a.want = a.want.concat(q.more || []).filter(k => k !== 'bunker' || kind !== 'bunker'); a.bunker = a.want.includes('bunker');
  return a;
}
const STYLES = STYLE.map(s => s[0]), SITES = SITE.map(s => s[0]);
// Gaps the AI may fill; what the customer wrote always wins and a bunker is built only when it was asked for
function fillGaps(ask, j) {
  const o = j && typeof j === 'object' ? j : {}, a = Object.assign({}, ask, { want: ask.want.slice(), colors: Object.assign({}, ask.colors) });
  if (a.vague && PL.KINDLIST.includes(o.kind)) toPlace(a, o.kind); delete a.vague;
  if (!a.style && STYLES.includes(o.style)) a.style = o.style; if (!a.site && SITES.includes(o.place)) a.site = o.place;
  const fits = a.v >= 2 && a.place && !['flat', 'hotel', 'palace', 'castle', 'yacht'].includes(a.place) ? [] : Array.isArray(o.rooms) ? o.rooms.slice(0, 8) : []; /* a firm gets the rooms of a firm */
  for (const k of fits) if (k !== 'bunker' && !(a.v >= 2 && k === 'lounge') && WANT[k] && !a.want.includes(k)) a.want.push(k);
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
  const bg = lang === 'bg', T = houseTexts(a, bg); if (!a.pool) T.terrace = T.garden; if (!a.place) T.lookout = bg ? ['Кулата', 'Нагоре по стъпалата до площадката и гледката.'] : ['The tower', 'Up the steps to the platform and the view.']; return a.place ? Object.assign(T, PL.words(a, bg)) : T;
}
function houseTexts(a, bg) {
  const v = VIEW[bg ? 'bg' : 'en'][a.site] || (a.under ? (bg ? 'морското дъно' : 'the sea bed') : a.place ? (bg ? 'всичко наоколо' : 'everything around') : bg ? 'градината' : 'the garden');
  return bg ? {
    approach: ['Пристигане', 'Първо около цялата къща, после вътре.'], garage: ['Гаражът', a.cars > 1 ? `${a.cars} коли и пространство да обиколиш всяка от тях.` : 'Кола, инструменти и място да я обиколиш.'],
    entrance: ['Антре', 'Пейка до вратата, мек килим и пътят към цялата къща.'], living: ['Хол', 'Дълбоки дивани, мека светлина и стъклена стена към градината.'], kitchen: ['Кухня', 'Остров със столове, дълъг плот и всичко под ръка.'], dining: ['Трапезария', 'Голяма маса под стъклени лампи, с място за всички.'],
    bath: ['Баня', 'Стъклен душ, камък и огледало с мека светлина.'], master: ['Голямата спалня', 'Най-спокойната стая в къщата, със своя гледка.'], bedroom: ['Спалня', 'Широко легло, мека светлина и място за дрехите.'], stairs: ['Стълбището', a.floors > 1 ? `Стъпало по стъпало. Къщата е на ${a.floors} етажа.` : 'Стъпало по стъпало.'],
    office: ['Кабинет', 'Бюро до прозореца и стена с книги.'], library: ['Библиотека', 'Книги до тавана и четири удобни кресла.'], gym: ['Фитнес', 'Пътеки, колело, тежести и стойка за клек.'], games: ['Стая за игри', 'Билярдна маса под ниски лампи и три игрални автомата.'], cinema: ['Домашно кино', 'Два реда дивани и екран от стена до стена.'], kids: ['Детска стая', 'Легло къщичка, светещи лампички и много място за игра.'], music: ['Музикална стая', 'Роял, китари на стената и диван за слушатели.'], lounge: ['Бар и лаундж', 'Бар с високи столове и меки кресла около ниска маса.'],
    down: ['Надолу', 'По стълбите към долното ниво.'], spa: ['Спа зоната', 'Джакузи, сауна и легла за почивка.'],
    bunker: ['Бункерът', 'Под земята: легла, запаси, вода и тежка стоманена врата.'], balcony: ['Горният балкон', `Гледка отвисоко към ${v}.`], terrace: ['Тераса и басейн', 'Дървена тераса, шезлонги и вода, която свети вечер.'], garden: ['Градината', 'Дървена тераса, меки дивани и широка поляна.'], finale: ['Цялата къща', 'Последен поглед отгоре.']
  } : {
    approach: ['Arrival', 'Once around the whole house, then inside.'], garage: ['The garage', a.cars > 1 ? `${a.cars} cars, and space to walk around each one.` : 'The car, the tools and space to walk around it.'],
    entrance: ['Entrance hall', 'A bench by the door, a soft runner and the way into the whole house.'], living: ['Living room', 'Deep sofas, soft light and a glass wall towards the garden.'], kitchen: ['Kitchen', 'An island with stools, a long worktop and everything within reach.'], dining: ['Dining room', 'One big table under glass lamps, with a seat for everyone.'],
    bath: ['Bathroom', 'A glass shower, stone and a softly lit mirror.'], master: ['Main bedroom', 'The calmest room in the house, with its own view.'], bedroom: ['Bedroom', 'A wide bed, soft light and room for every coat.'], stairs: ['The staircase', a.floors > 1 ? `Step by step. The house has ${a.floors} floors.` : 'Step by step.'],
    office: ['Home office', 'A desk by the window and a wall of books.'], library: ['Library', 'Books to the ceiling and four good armchairs.'], gym: ['Gym', 'Treadmills, a bike, weights and a squat rack.'], games: ['Games room', 'A billiard table under low lamps and three arcade machines.'], cinema: ['Home cinema', 'Two rows of sofas and a screen from wall to wall.'], kids: ['Children’s room', 'A little house for a bed, fairy lights and plenty of floor to play on.'], music: ['Music room', 'A grand piano, guitars on the wall and a sofa for listeners.'], lounge: ['Bar and lounge', 'A bar with high stools and soft chairs around a low table.'],
    down: ['Going down', 'The stairs to the level below.'], spa: ['The spa', 'A hot tub, a sauna and beds to rest on.'],
    bunker: ['The bunker', 'Below ground: bunk beds, supplies, water and a heavy steel door.'], balcony: ['Top balcony', `A high view over ${v}.`], terrace: ['Terrace and pool', 'A wooden deck, sun loungers and water that glows after dark.'], garden: ['The garden', 'A wooden deck, soft sofas and a wide lawn.'], finale: ['The whole house', 'One last look from above.']
  };
}
const WORDS_BG = { floor: 'Етаж %a от %b', under: 'Под земята', outside: 'Навън', play: 'Пусни', pause: 'Пауза', map: 'Стаи', day: 'Ден', dusk: 'Вечер', night: 'Нощ', colors: 'Цветове', facade: 'Къщата отвън', walls: 'Стени', floorc: 'Под', fabric: 'Завеси и възглавници', reset: 'Първите цветове', sound: 'Звук', mute: 'Без звук', hint: 'Скролвай, за да вървиш. Плъзни настрани, за да се огледаш.', again: 'Обиколи пак', another: 'Друга къща', call: 'Обади се за оглед', close: 'Затвори', loading: 'Отваряме следващата стая', credits: 'Модели на мебели: Amazon.com (ABO dataset, CC BY 4.0), от M. Guillaumin, T. Dideriksen, K. Deng, H. Arora, J. Collins и J. Malik. Растения: LOLIPOP (CC BY 4.0).' };
// The places of the new tour, for the AI that writes the words
// since v 3 the list has the main hall in it: its own one when the name asks for that
// since v 4 a palm house is one great hall of glass, not rooms under a glass roof
// the same for a circus: one hall with a ring, and the big top over it
const PALMS = !!require('../house/rooms.json').hgreen, RING = !!require('../house/rooms.json').hcirc, formOf = (a) => a.v >= 4 && (PALMS && (a.fit === 'green' || a.own === 'winter-garden') || RING && a.own === 'circus') ? '' : a.mark;
function hallStops(a) { const s = PL.STOPS3[a.fit] || (PL.FITS[a.fit] && a.fit ? '' : PL.STOPS3[a.place]); if (a.hall === '-' || a.orth || PL.NAMES.WRAP.has(formOf(a))) return ''; return a.hall ? (s || PL.STOPS2[a.fit] || PL.STOPS2[a.place] || '').split(' ').filter(k => k[0] !== 'h' || k === 'hall').concat(a.hall).join(' ') : s; }
function tourPlaces(a) { const T = textsOf(a, 'en'), L = a.place ? ['approach', ...(a.cars && a.place !== 'garage' ? ['garage'] : []), ...(a.v >= 4 && !a.hall && PL.STOPS4[a.fit ? '~' + a.fit : a.place] || a.v >= 3 && hallStops(a) || a.v >= 2 && (PL.STOPS2[a.fit] || PL.STOPS2[a.place]) || PL.INFO[a.place].stops).split(' ').map(k => k === 'stairs' && PL.hasLift(a) ? 'lift' : k === 'rest' && a.goods === 'shopba' ? 'shop' : k).filter(k => a.floors > 1 || a.place === 'bunker' || !['stairs', 'lift', 'balcony'].includes(k)), ...a.want.map(k => k.replace(/\d$/, '')), ...(a.place === 'yacht' || a.place === 'submarine' || a.place === 'station' ? [] : [a.pool ? 'terrace' : 'garden']), 'finale'] : ['approach', ...(a.cars ? ['garage'] : []), 'entrance', 'living', 'kitchen', 'bath', ...(a.floors > 1 ? ['stairs', 'master', 'bedroom', 'balcony'] : ['master']), ...a.want, a.pool ? 'terrace' : 'garden', 'finale']; return [...new Set(L)].filter(k => T[k]).map(k => [k, T[k][1]]); }
function tagline(a, lang) { const bg = lang === 'bg', p = [], x = a.extras || {}; if (a.len) p.push(bg ? a.len + ' метра' : a.len + ' metres'); if (a.place ? a.exact && a.floors > 1 : a.floors > 1) p.push(bg ? a.floors + ' етажа' : a.floors + ' floors'); if (a.cars && a.place !== 'garage') p.push(a.cars > 4 && a.v >= 2 ? a.cars + (bg ? ' коли' : ' cars') : a.cars > 1 ? (bg ? 'гараж за ' + a.cars + ' коли' : 'garage for ' + a.cars + ' cars') : bg ? 'гараж' : 'garage'); if (a.pool) p.push(bg ? 'басейн' : 'pool'); if (a.bunker) p.push(bg ? 'бункер' : 'bunker'); if (x.heli) p.push(bg ? 'хеликоптерна площадка' : 'helipad'); if (x.pool) p.push(bg ? 'басейн' : 'pool'); if (x.tub) p.push(bg ? 'джакузи' : 'hot tub'); if (x.jets) p.push(bg ? 'джетове' : 'jet skis'); if (x.slide) p.push(bg ? 'водна пързалка' : 'water slide'); if (a.place && p.length < 4) p.push(a.own != null && (typeof a.own === 'string' || !PL.SAME.has(a.place)) ? (bg ? 'стая по стая' : 'room by room') : (a.v >= 2 && !a.want.includes('lounge') && PL.TAG2[a.place] || PL.TAG[a.place])[bg ? 1 : 0]); if (a.under) p.push(bg ? 'под водата' : 'under the sea'); if (!p.length) p.push(bg ? 'стая по стая' : 'room by room'); return p.join(' · '); }
// Names and small words: a hotel is not "a house"
const nounOf = PL.nounFor, the = (a, bg) => { const n = nounOf(a), u = a && a.under; return bg ? n[2] + (u ? ' под водата' : '') : 'the ' + (u ? 'underwater ' : '') + n[0]; };
const titleOf = (a, bg) => { const n = nounOf(a), u = a && a.under; return bg ? n[1] + (u ? ' под водата' : '') : 'The ' + (u ? 'underwater ' : '') + n[0]; }, ownName = (a, bg) => bg ? nounOf(a)[3] : 'My ' + nounOf(a)[0];
const TALL = new Set(['block', 'hotel', 'office', 'mall', 'clinic']);
function wordsOf(a, bg) {
  const W = bg ? Object.assign({}, WORDS_BG) : {}, p = a.place; if (!p && !a.under) { if (a.own != null) { W.another = bg ? 'Друг вариант' : 'Another one'; W.call = bg ? 'Обади се' : 'Call us'; } return W; }
  const set = (k, b, e) => { W[k] = bg ? b : e; }; set('another', 'Друг вариант', 'Another one'); set('call', 'Обади се', 'Call us'); if (p === 'yacht' || p === 'submarine') set('floor', 'Палуба %a от %b', 'Deck %a of %b'); else if (TALL.has(p)) set('floor', 'Етаж %a', 'Floor %a');
  set('facade', 'Отвън', 'Outside walls'); return W;
}
// What the page gets. `villa` is the saved text and house of this site.
function tourConfig(villa, { lang, seedText, seed, another, time } = {}) {
  const v = villa || {}, a = Object.assign({}, v.ask && v.ask.v ? v.ask : askFromOld(v, seedText)); if (seed) a.seed = clampSeed(seed) || a.seed;
  const texts = textsOf(a, lang), w = v.said || {}; for (const k in texts) if (Array.isArray(w[k])) texts[k] = [w[k][0] || texts[k][0], w[k][1] || texts[k][1]];
  return { name: v.name || '', tagline: v.tagline || tagline(a, lang), seed: a.seed, time: time || v.time || 'dusk', house: { ...(a.v >= 2 ? { v: a.v } : {}), ...(formOf(a) ? { mark: a.mark } : {}), ...(a.hall ? { hall: a.hall } : {}), ...(a.fit ? { fit: a.fit } : {}), ...(a.goods ? { goods: a.goods } : {}), ...(a.place ? { place: a.place, floors: a.exact ? a.floors : 0, wide: !!a.wide, deep: a.deep || 0, ...(a.len ? { len: a.len } : {}), ...(a.orth != null ? { orth: a.orth } : {}), ...(a.minarets ? { minarets: a.minarets } : {}) } : { floors: a.floors }), ...(a.under ? { under: true } : {}), ...(a.extras ? { extras: a.extras } : {}), cars: a.cars, ...(a.count ? { count: true } : {}), carKinds: a.carKinds || [], carColors: a.carColors || [], want: a.want, beds: a.beds || 0, pool: a.pool, sport: a.sport, site: a.site, style: a.style, roof: a.roof, bunker: !!a.bunker, flat: !!a.flat }, colors: a.colors || {}, texts, words: wordsOf(a, lang === 'bg'), stats: (v.stats || []).filter(x => !(a.cars > 1 && /^cars$|^коли$/i.test(x.k))).slice(0, 4), another: !!another };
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
const starter = () => { const b = '/house/' + fileVersion() + '/'; return 'const c=JSON.parse(document.getElementById("go-villa-cfg").textContent);const plain=()=>{document.documentElement.classList.remove("gv-pre")};const old=()=>c.tour&&c.tour.house&&c.tour.house.place?plain():import("' + b + 'old.js");try{const ok=!!document.createElement("canvas").getContext("webgl2");if(!ok||!c.tour)throw 0;const m=await import("' + b + 'tour.js");await m.start(Object.assign({phone:c.phone,accent:c.accent},c.tour))}catch(e){if(e)console.warn("[house tour]",e&&e.message);if(!document.body.classList.contains("go-villa-on"))await old()}'; };
// The free preview: the same house engine without an account; `make` leads to the builder with this very house
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* the words on the screen of a tour in English, for languages that are put in place of them */
const WORDS_EN = { floor: 'Floor %a of %b', under: 'Below ground', outside: 'Outside', play: 'Play', pause: 'Pause', map: 'Rooms', day: 'Day', dusk: 'Evening', night: 'Night', colors: 'Colours', facade: 'Outside walls', walls: 'Walls', floorc: 'Floor', fabric: 'Curtains and cushions', reset: 'Original colours', sound: 'Sound', mute: 'Sound off', hint: 'Scroll to walk. Slide sideways to look around.', again: 'Walk again', another: 'Another one', close: 'Close', loading: 'Opening the next room' };
/* lang and tr: another language than English and Bulgarian; tr gives the translation of an English text */
function housePage({ text, shown, seed, bg, importmap, accent, time, title, index, old, lang: other, tr }) {
  const ask = askOf(text, seed, '', old), lang = bg ? 'bg' : 'en', d = String(shown || text || '').replace(/\s+/g, ' ').trim(), name = title || (tr || String)(titleOf(ask, bg));
  const tour = tourConfig({ name, ask, time: ['day', 'dusk', 'night'].includes(time) ? time : require('./house-spec').timeOf(text) }, { lang, another: true }), q = bg ? '&lang=bg' : tr ? '&lang=' + other : '', photos = '/tours/preview?photos=1&d=' + encodeURIComponent(d) + q;
  tour.make = { href: '/ai-sites?tour=' + encodeURIComponent(d) + '&house=' + ask.seed, label: bg ? (ask.place ? 'Направи го мой сайт' : 'Направи я мой сайт') : 'Make it my website' }; tour.back = { href: '/tours' + (q ? '?' + q.slice(1) : ''), label: bg ? (ask.place ? 'Опиши друго' : 'Опиши друга') : 'Describe another' };
  if (tr) { tour.words = Object.fromEntries(Object.entries({ ...WORDS_EN, ...tour.words }).map(([k, v]) => [k, tr(v)])); for (const k in tour.texts) tour.texts[k] = tour.texts[k].map(tr); tour.tagline = tour.tagline.split(' · ').map(p => [p, tr(p)]).filter(p => p[0] !== p[1]).map(p => p[1]).join(' · ') /* a part without a translation stays away: no English line under a German name */; tour.make.label = tr(tour.make.label); tour.back.label = tr(tour.back.label); }
  const cfg = JSON.stringify({ name, accent: accent || '#e3b553', tour }).replace(/</g, '\\u003c'), v = '/house/' + fileVersion() + '/';
  return '<!doctype html><html lang="' + (tr ? other : lang) + '" class="gv-pre"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>' + esc(name + (tour.tagline ? ': ' + tour.tagline : '')) + ' | GoldOffer</title>' + (index ? '<meta name="description" content="' + esc((bg ? 'Обиколи ' + the(ask, bg) + ' и мини през всички стаи със скрол: ' : 'Circle ' + the(ask, bg) + ' and walk through every room by scrolling: ') + tour.tagline) + '">' : '<meta name="robots" content="noindex">') + '<meta name="theme-color" content="#0b0b0d"><link rel="icon" href="/favicon.svg"><style>*{margin:0}html,body{background:#0b0b0d;color:#f6f3ec;font:16px/1.5 Inter,system-ui,-apple-system,"Segoe UI",sans-serif}.gv-load{position:fixed;inset:0;z-index:9;display:grid;place-content:center;justify-items:center;gap:18px;padding:24px;text-align:center;background:#0b0b0d;transition:opacity .6s}.gv-load p{max-width:34ch;color:#cfcac0}.gv-load b{font-weight:600;font-size:clamp(24px,5vw,38px);letter-spacing:-.03em;line-height:1.1}.gv-load i{width:160px;height:2px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden;display:block}.gv-load i:after{content:"";display:block;width:40%;height:100%;background:#e3b553;animation:l 1.3s ease-in-out infinite}@keyframes l{0%{transform:translateX(-110%)}100%{transform:translateX(270%)}}html:not(.gv-pre) .gv-load{opacity:0;pointer-events:none}@media(prefers-reduced-motion:reduce){.gv-load i:after{animation:none;width:100%}}</style><script type="importmap">' + importmap + '</script></head><body><div class="gv-load" role="status"><b>' + (tr ? esc(name) : esc((bg ? 'Строим ' : 'Building ') + the(ask, bg))) + '</b><p>' + esc(tour.tagline || d.slice(0, 120)) + '</p><i></i></div><noscript><p style="padding:40px">' + (bg ? 'За разходката е нужен JavaScript.' : 'The tour needs JavaScript.') + '</p></noscript><script type="application/json" id="go-villa-cfg">' + cfg + '</script><script type="module">const c=JSON.parse(document.getElementById("go-villa-cfg").textContent),off=()=>location.replace(' + JSON.stringify(photos) + ');try{if(!document.createElement("canvas").getContext("webgl2"))throw Error("no webgl2");const m=await import("' + v + 'tour.js");await m.start(Object.assign({accent:c.accent},c.tour))}catch(e){console.warn("[house tour]",e&&e.message);if(!document.body.classList.contains("go-villa-on"))off()}</script></body></html>';
}
module.exports = { the, titleOf, ownName, textsOf, PLACES: PL.KINDLIST, placeOf: (t) => { const f = PL.named(t); return f ? f.row.kind : PL.detect(t); }, housePage, askOf, fillGaps, tourConfig, tourPlaces, tagline, houseFiles, starter, fileVersion, newSeed, seedOf, STYLES, SITES, COLORS, WANT };
