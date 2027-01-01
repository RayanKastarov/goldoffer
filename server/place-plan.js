'use strict';
// Plans the scenes of a realistic tour from the customer's own words, for any kind of place. No AI needed.
// The picture models read English, so Bulgarian words are turned into English ones first.
const { houseSpec } = require('./house-spec');
const KIND = [ // the first match is the main place
  ['clinic', /dent(al|ist)|clinic|doctor|medical|surgery|physio|vet\b|зъболекар|стоматолог|клиник|лекар|доктор|медицин|ветеринар/i],
  ['salon', /salon|barber|beauty|hair|nails?\b|\bspa\b|фризьор|салон|бръснар|козмети|маникюр|спа център/i],
  ['hotel', /hotel|resort|guest ?house|hostel|хотел|курорт|къща за гости/i],
  ['food', /restaurant|cafe|café|coffee|bistro|\bbar\b|pub\b|pizzeria|bakery|ресторант|кафе|(?<!\p{L})бар(?!\p{L})|пицари|механа|пекарн|сладкарн/iu],
  ['home', /villa|vila|\bhouses?\b|\bhome\b|chalet|cabin|mansion|bungalow|вила|къщ[аи]|имение|хижа|шале|дворец|бунгало|(?<!\p{L})дом(?!\p{L})/iu],
  ['flat', /apartment|penthouse|\bflat\b|loft|апартамент|мезонет|пентхаус/i],
  ['garage', /garage|car ?(wash|service|showroom|dealer)|showroom|workshop|supercar|sports ?cars?|\bcars\b|гараж|автосервиз|автокъща|автомивка|автосалон|коли/i],
  ['gym', /gym|fitness|crossfit|фитнес|спортна зала/i],
  ['shop', /shop|store|boutique|магазин|бутик/i],
  ['office', /office|cowork|cabinet|law firm|agency|studio|офис|кабинет|кантора|студио|агенция/i]
];
// key: [English title, Bulgarian title, English line, Bulgarian line, picture, search words, outside?]
const S = {
  home0: ['Arrival', 'Пристигане', 'The path leads straight to the front door.', 'Пътеката води право към входната врата.', 'exterior of the whole house seen from the driveway, front door in the centre, lights on inside', 'modern house exterior', 1],
  garage: ['The garage', 'Гаражът', 'Polished floor, soft light and room to walk around.', 'Лъскав под, мека светлина и място да обиколиш.', 'inside a private garage, {cars} parked on a polished floor, linear LED ceiling lights, view down the middle', 'sports car garage', 1],
  hall: ['Entrance hall', 'Входното антре', 'The first view goes straight through the house.', 'Първият поглед минава през цялата къща.', 'entrance hallway seen from the open front door, long view down the corridor, stone floor, warm hidden lights', 'modern hallway interior'],
  living: ['Living room', 'Холът', 'Deep sofas and glass from floor to ceiling.', 'Дълбоки дивани и стъкло от пода до тавана.', 'living room, large sofa on both sides, floor-to-ceiling windows on the far wall', 'luxury living room'],
  kitchen: ['Kitchen and dining', 'Кухня и трапезария', 'One island for cooking, one long table for everyone.', 'Остров за готвене и дълга маса за всички.', 'open kitchen with a stone island in the centre and a dining table behind it, pendant lights', 'modern kitchen island'],
  stairs: ['The staircase', 'Стълбите', 'Wooden steps and glass rails lead up.', 'Дървени стъпала и стъклен парапет водят нагоре.', 'wooden staircase with glass railing going up straight ahead, LED light under every step', 'modern staircase wood glass'],
  bedroom: ['Bedroom', 'Спалнята', 'A calm room with a wide bed.', 'Спокойна стая с широко легло.', 'bedroom with a wide bed seen from its foot, soft lamps, large window', 'luxury bedroom'],
  bath: ['Bathroom', 'Банята', 'A deep tub and soft light.', 'Дълбока вана и мека светлина.', 'bathroom with a freestanding bathtub in the centre, stone walls', 'luxury bathroom'],
  pool: ['The pool', 'Басейнът', 'Still water and warm light at the end of the day.', 'Тиха вода и топла светлина в края на деня.', 'long swimming pool seen from its end, the building behind it, sun loungers', 'swimming pool villa', 1],
  terrace: ['Terrace', 'Терасата', 'The best seat is outside.', 'Най-хубавото място е навън.', 'terrace with lounge furniture and an open view ahead', 'terrace view sunset', 1],
  gym: ['The gym', 'Фитнесът', 'Everything for a full training.', 'Всичко за пълна тренировка.', 'gym room with treadmills and weights on both sides and a mirror wall', 'gym interior'],
  cinema: ['Cinema', 'Киното', 'Soft seats in front of a big screen.', 'Меки седалки пред голям екран.', 'private cinema room, rows of seats and a large glowing screen on the far wall', 'home cinema'],
  spa: ['Spa', 'Спа зоната', 'Warm water, wood and quiet.', 'Топла вода, дърво и тишина.', 'indoor spa with a warm pool, wooden sauna and candles', 'spa interior'],
  study: ['The office', 'Кабинетът', 'A wide desk and a door that closes.', 'Широко бюро и врата, която се затваря.', 'private office with a wooden desk in the centre, bookshelves on both sides', 'home office interior'],
  garden: ['The garden', 'Градината', 'Green on every side.', 'Зеленина от всички страни.', 'garden path between trees leading to the building', 'garden house', 1],
  hotel0: ['Arrival', 'Пристигане', 'The lights are on and the doors are open.', 'Светлините светят и вратите са отворени.', 'hotel facade and main entrance seen from the front, cars at the door, lit windows', 'hotel exterior', 1],
  lobby: ['The lobby', 'Лобито', 'A calm welcome under high ceilings.', 'Спокойно посрещане под високи тавани.', 'grand hotel lobby with reception desk on the far wall, marble floor, high ceiling, armchairs on both sides', 'hotel lobby'],
  corridor: ['The corridor', 'Коридорът', 'Soft carpet and quiet doors.', 'Мек килим и тихи врати.', 'long corridor with doors on both sides, carpet, warm wall lights', 'corridor interior'],
  room: ['The room', 'Стаята', 'A wide bed and a window with a view.', 'Широко легло и прозорец с гледка.', 'hotel suite with a wide bed, large window with a view on the far wall', 'hotel room'],
  dining: ['The restaurant', 'Ресторантът', 'Tables set and candles lit.', 'Масите са готови и свещите светят.', 'elegant restaurant hall, set tables on both sides, candle light, an aisle down the middle', 'restaurant interior'],
  food0: ['Arrival', 'Пристигане', 'Warm windows from the street.', 'Топли прозорци откъм улицата.', 'restaurant facade from the street, glowing windows, entrance door in the centre', 'restaurant exterior', 1],
  bar: ['The bar', 'Барът', 'Bottles, glass and low light.', 'Бутилки, стъкло и приглушена светлина.', 'bar counter with stools and a backlit wall of bottles', 'bar interior'],
  chef: ['The kitchen', 'Кухнята', 'Where everything starts.', 'Тук започва всичко.', 'professional open restaurant kitchen, steel counters on both sides, flames on the stove', 'restaurant kitchen'],
  dish: ['On the table', 'На масата', 'Made to be shared.', 'Направено за споделяне.', 'beautifully plated dish on a wooden table, restaurant lights blurred behind', 'fine dining dish', 1],
  gar0: ['Arrival', 'Пристигане', 'The door is already open.', 'Вратата вече е отворена.', 'modern garage building from the outside at the open door, {cars} visible inside, wet asphalt reflections', 'modern garage exterior', 1],
  car1: ['Up close', 'Отблизо', 'Every line catches the light.', 'Всяка линия хваща светлината.', '{car} seen from the front three-quarter, glossy paint, studio light strips, dark background', 'sports car studio', 1],
  tools: ['The workshop', 'Работилницата', 'Every tool in its place.', 'Всеки инструмент е на мястото си.', 'clean car workshop, tool wall, a car on a lift in the centre', 'car workshop'],
  lounge: ['The lounge', 'Зоната за почивка', 'Leather, coffee and a view of the cars.', 'Кожа, кафе и гледка към колите.', 'leather lounge behind a glass wall with cars behind it', 'lounge interior'],
  cockpit: ['Behind the wheel', 'Зад волана', 'The best place in the building.', 'Най-хубавото място в сградата.', 'interior of {car} from the back seat towards the steering wheel, ambient light', 'sports car interior'],
  off0: ['Arrival', 'Пристигане', 'Glass, light and a clear entrance.', 'Стъкло, светлина и ясен вход.', 'modern office building entrance from the street, glass doors in the centre', 'office building exterior', 1],
  recep: ['Reception', 'Рецепцията', 'Someone is always glad to see you.', 'Винаги има кой да те посрещне.', 'reception area with a desk on the far wall, plants, soft light, seating on both sides', 'office reception'],
  open: ['The workspace', 'Работното място', 'Daylight on every desk.', 'Дневна светлина на всяко бюро.', 'open office with desks on both sides, an aisle down the middle, large windows', 'modern office interior'],
  meet: ['Meeting room', 'Заседателната зала', 'One table where decisions are made.', 'Една маса, на която се вземат решения.', 'meeting room with a long table in the centre and a glass wall', 'meeting room'],
  shop0: ['Arrival', 'Пристигане', 'The window says it all.', 'Витрината казва всичко.', 'shop front from the street, lit display windows, door in the centre', 'boutique storefront', 1],
  shelves: ['Inside', 'Вътре', 'Everything has space to be seen.', 'Всичко има място да се види.', 'shop interior, displays on both sides, an aisle down the middle, warm spotlights', 'boutique interior'],
  detail: ['The details', 'Детайлите', 'Made to be touched.', 'Направено да се докосне.', 'close view of the products on a wooden display table', 'boutique display', 1],
  till: ['The counter', 'Щандът', 'Wrapped with care.', 'Опаковано с грижа.', 'shop counter with a stone top and shelves behind it', 'shop counter'],
  gym0: ['Arrival', 'Пристигане', 'The lights are already on.', 'Светлините вече светят.', 'fitness club entrance from outside, big glass front, machines visible inside', 'gym exterior', 1],
  weights: ['Free weights', 'Свободни тежести', 'Rows of iron, ready.', 'Редици желязо, готови за работа.', 'rows of dumbbells on both sides, mirror wall, dramatic light strips', 'dumbbells gym'],
  classr: ['The studio', 'Залата', 'Space to move.', 'Място за движение.', 'group training studio with wooden floor and LED light strips', 'fitness studio'],
  chair: ['Your place', 'Твоето място', 'Sit back, the rest is ours.', 'Отпусни се, останалото е наша работа.', 'salon chairs in a row in front of large round mirrors with light rings', 'hair salon interior'],
  wash: ['The treatment room', 'Процедурната', 'Quiet and warm.', 'Тихо и топло.', 'treatment room with a massage bed, candles and stone wall', 'beauty treatment room'],
  exam: ['The treatment room', 'Лекарският кабинет', 'Bright, clean and calm.', 'Светло, чисто и спокойно.', 'bright modern treatment room with a patient chair in the centre, clean white surfaces, soft light', 'dental clinic interior'],
  any0: ['Arrival', 'Пристигане', 'This is where it begins.', 'Оттук започва всичко.', 'wide view of the whole place from its entrance', 'modern building exterior', 1],
  any1: ['Inside', 'Вътре', 'The main space opens ahead.', 'Главното пространство се отваря напред.', 'the main space, long view down the middle', 'modern interior'],
  any2: ['The heart of it', 'Сърцето на мястото', 'What people come for.', 'Това, за което идват хората.', 'the most important part of the place in the centre', 'interior design'],
  any3: ['The details', 'Детайлите', 'Good materials, up close.', 'Хубави материали, отблизо.', 'close view of the materials and details', 'interior details', 1],
  any4: ['A quiet corner', 'Тихо кътче', 'A place to stay a little longer.', 'Място да останеш още малко.', 'comfortable seating corner with warm lamps', 'lounge interior'],
  any5: ['Last look', 'Последен поглед', 'Come and see it.', 'Ела да го видиш.', 'the place at the end of the day, warm lights on, wide view', 'building dusk', 1]
};
const ROUTE = { // the walk for each place; words from the description add their own stops
  home: ['home0', 'hall', 'living', 'kitchen', 'bedroom', 'bath', 'terrace'], flat: ['living', 'kitchen', 'bedroom', 'bath', 'study', 'terrace'], hotel: ['hotel0', 'lobby', 'dining', 'corridor', 'room', 'pool', 'terrace'],
  food: ['food0', 'dining', 'bar', 'chef', 'dish', 'terrace'], garage: ['gar0', 'garage', 'car1', 'tools', 'lounge', 'cockpit'], office: ['off0', 'recep', 'open', 'meet', 'study', 'any4', 'any5'], shop: ['shop0', 'shelves', 'detail', 'any4', 'till', 'any5'],
  gym: ['gym0', 'gym', 'weights', 'classr', 'spa', 'any5'], salon: ['shop0', 'recep', 'chair', 'wash', 'any3', 'any5'], clinic: ['off0', 'recep', 'corridor', 'exam', 'any4', 'any5'], any: ['any0', 'any1', 'any2', 'any3', 'any4', 'any5']
};
const NOUN = { home: 'private house', flat: 'apartment', hotel: 'hotel', food: 'restaurant', garage: 'private car garage', office: 'office', shop: 'shop', gym: 'fitness club', salon: 'beauty salon', clinic: 'clinic', any: 'place' };
const ASK = [['garage', /garage|supercar|sports ?cars?|гараж|спортн[аи] кол/i], ['stairs', /stair|floors|flors|storey|стълб|етаж/i], ['pool', /pool|басейн/i], ['spa', /\bspa\b|sauna|jacuzzi|спа(?!\p{L})|сауна|джакузи/iu], ['gym', /gym|fitness|фитнес/i], ['cinema', /cinema|theat|кино/i], ['bar', /\bbar\b|(?<!\p{L})бар(?!\p{L})/iu], ['study', /office|study|library|кабинет|офис|библиотек/i], ['garden', /garden|градина|двор/i], ['chef', /open kitchen|chef|отворена кухня|готвач/i], ['bath', /bathroom|баня/i], ['terrace', /terrace|rooftop|balcony|sea|mountain|view|тераса|балкон|море|планин|гледка/i]];
const FIXED = { home: 1, flat: 1, hotel: 2, food: 2, garage: 3, office: 2, shop: 2, gym: 2, salon: 3, clinic: 4, any: 2 }; // stops that always stay
const BG = [ // word -> English, for the look of the pictures
  [/модерн|модерен/i, 'modern'], [/луксоз/i, 'luxury'], [/минималист/i, 'minimalist'], [/класическ/i, 'classic'], [/рустик|селск/i, 'rustic'], [/старинн|възрожден/i, 'traditional old Bulgarian style'], [/индустриал/i, 'industrial style'], [/уютн/i, 'cosy'], [/италианск/i, 'Italian'], [/японск|суши/i, 'Japanese'], [/българск|механа/i, 'Bulgarian'], [/детск/i, 'for children'],
  [/черн/i, 'black'], [/(?<!\p{L})бял|(?<!\p{L})бели(?!\p{L})/iu, 'white'], [/червен/i, 'red'], [/зелен/i, 'green'], [/син[ияьо]?(?!\p{L})/iu, 'blue'], [/златн|злато/i, 'gold'], [/сив/i, 'grey'], [/бежов/i, 'beige'], [/розов/i, 'pink'], [/жълт/i, 'yellow'], [/оранжев/i, 'orange'], [/лилав/i, 'purple'], [/кафяв/i, 'brown'],
  [/мрамор/i, 'marble'], [/дърв|дървен/i, 'wood'], [/камък|камен/i, 'stone'], [/стъкл/i, 'glass'], [/тухл/i, 'brick'], [/бетон/i, 'concrete'], [/кож(а|ен)/i, 'leather'], [/метал|стоман/i, 'metal'], [/неон/i, 'neon lights'], [/лед|led/i, 'LED light strips'], [/камина/i, 'fireplace'], [/растени|цветя/i, 'plants'],
  [/голям|огром/i, 'large'], [/малк|малъ?к/i, 'small'], [/висок/i, 'tall'], [/море|плаж/i, 'by the sea'], [/планин/i, 'in the mountains'], [/езеро/i, 'by a lake'], [/(?<!\p{L})гор(а|ата)(?!\p{L})/iu, 'in a forest'], [/град(а|ск)?(?!\p{L}|ин)/iu, 'in the city'], [/сняг|зим/i, 'in winter snow'], [/пиц/i, 'pizza oven'], [/вино|винен/i, 'wine wall'], [/мотор|мотоцикл/i, 'motorcycles']
];
const NUMS = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
const MAKES = /ferrari|lamborghini|porsche|bmw|mercedes|audi|tesla|mustang|ферари|ламборджини|порше|бмв|мерцедес|ауди|тесла|мустанг/i;
function kindOf(text) { const t = String(text || ''); let best = 'any', at = 1e9; for (const [k, re] of KIND) { const m = t.match(re); if (!m) continue; const pos = m.index + (k === 'garage' || k === 'office' || k === 'gym' ? 1000 : 0); if (pos < at) { at = pos; best = k; } } return best; }
function english(text) {
  const t = String(text || '').replace(/\s+/g, ' ').trim(); if (!/[^\u0000-\u024f\s\p{P}\p{S}]/u.test(t)) return t.slice(0, 420);
  const latin = (t.match(/[A-Za-z][A-Za-z0-9 -]{2,}/g) || []).join(', '); return [...new Set(BG.filter(([re]) => re.test(t)).map(x => x[1]))].concat(latin || []).join(', ').slice(0, 420);
}
// The customer's words for one picture, without what belongs to another room: no cars in the living room
function wordsFor(text, key) {
  const parts = english(text).replace(/\b(please|i (want|need|would like)|make( me)?|build( me)?|create|show( me)?|an? (scroll |video )?tou?r (of|through|with)?|tuor)\b/gi, ' ').split(/[,.;\n]+|\s(?:and|with|plus)\s/i).map(x => x.replace(/\s+/g, ' ').trim());
  return parts.filter(x => x.length > 2 && !ASK.some(([k, re]) => k !== key && k !== 'terrace' && re.test(x)) && !(/\bcars?\b|\b\d+ ?fl|floors/i.test(x) || MAKES.test(x))).join(', ').slice(0, 260);
}
const AROUND = { forest: 'a dense green forest with tall trees all around it', city: 'a city street with trees and neighbouring buildings around it, city skyline behind', sea: 'palm trees and the sea around it', mountain: 'pine trees and high mountains around it' };
function plan(o) {
  const own = String(o.description || '').split(/\n(?:Time of day|Surroundings)/)[0], text = own.trim().length > 14 ? own : (o.name || '') + ' ' + own, count = Math.min(8, Math.max(3, o.shots || 7)), h = houseSpec(text), bg = o.languageName === 'Bulgarian';
  let kind = kindOf((o.name || '') + '. ' + own); if (kind === 'garage' && h.floors > 1) kind = 'home';
  const time = /bright daylight|през деня|дневна светлина/i.test(o.description) ? 'bright daylight, blue sky' : /night with|нощ|\bnight\b/i.test(o.description) ? 'at night, warm lights on' : /golden hour|sunset|залез/i.test(o.description) ? 'golden hour sunset light' : 'at dusk, warm interior lights on';
  // a colour belongs to the car only when it is written right before or right after it
  const make = MAKES.test(text), COL = 'red|black|white|blue|yellow|orange|green|silver|grey|gold|червен|черн|бял|бел|син|жълт|оранжев|зелен|сребърн|сив|златн', CAR = '(?:super ?|sports? ?)?cars?\\b|' + MAKES.source + '|(?:спортн[аи] |супер)?кол[аи](?!\\p{L})|мотор';
  const cm = text.match(new RegExp('(' + COL + ')\\p{L}{0,3} (?:\\p{L}+ )?(?:' + CAR + ')', 'iu')), color = cm ? ({ 'червен': 'red', 'черн': 'black', 'бял': 'white', 'бел': 'white', 'син': 'blue', 'жълт': 'yellow', 'оранжев': 'orange', 'зелен': 'green', 'сребърн': 'silver', 'сив': 'grey', 'златн': 'gold' }[cm[1].toLowerCase()] || cm[1].toLowerCase()) : '';
  const sport = make || h.sport || (kind === 'garage' && !/family|ordinary|repair|service|wash|семейн|сервиз|автомивка/i.test(text));
  const car = 'a ' + (color ? color + ' ' : '') + (sport ? 'sports car' : 'car'), many = text.match(new RegExp('(?<![\\p{L}\\d])(\\d|two|three|four|five|six|два|две|три|четири|пет|шест) (?:\\p{L}+ ){0,2}?(?:' + CAR + ')', 'iu')), count2 = many ? +many[1] || { two: 2, three: 3, four: 4, five: 5, six: 6, 'два': 2, 'две': 2, 'три': 3, 'четири': 4, 'пет': 5, 'шест': 6 }[many[1].toLowerCase()] : 0, n = Math.min(6, count2 || Math.max(h.cars, kind === 'garage' ? 2 : 1)), cars = n > 1 ? NUMS[n] + ' ' + (color ? color + ' ' : '') + (sport ? 'sports cars' : 'cars') : car;
  const keys = ROUTE[kind].slice(0, FIXED[kind]);
  for (const [k, re] of ASK) if (re.test(text) && !keys.includes(k) && !(k === 'stairs' && (h.floors < 2 || !['home', 'flat'].includes(kind))) && !(k === 'study' && ['clinic', 'office'].includes(kind)) && !(k === 'gym' && kind === 'gym') && !(k === 'bar' && kind !== 'food' && kind !== 'hotel') && keys.length < count) keys.push(k);
  for (const k of ROUTE[kind]) if (!keys.includes(k) && keys.length < count) keys.push(k);
  const last = [...ROUTE[kind], 'pool', 'terrace', 'any5'], rank = (k) => (k === 'terrace' || k === 'pool' || k === 'any5' ? 90 : k === 'garage' && kind !== 'garage' ? .5 : k === 'stairs' ? 3.4 : k === 'garden' ? 80 : ROUTE[kind].includes(k) ? last.indexOf(k) : 3.5);
  keys.sort((a, b) => rank(a) - rank(b));
  const src = own.trim() || o.name || '', words = wordsFor(src, ''), what = (kind === 'home' && h.floors > 1 ? NUMS[h.floors] + '-storey house' : NOUN[kind]);
  const style = 'Same ' + what + ' in every picture: ' + (words ? words + ', ' : '') + time + ', warm natural materials.';
  // what stands around the building in the open-air pictures; the customer's own setting comes first
  const wish = (String(o.description).match(/\nSurroundings: (\w+)/) || [])[1];
  const own2 = /by the sea|beach|\bsea\b|ocean/i.test(words) ? 'sea' : /mountain|snow|\blake\b/i.test(words) ? 'mountain' : /forest|woods/i.test(words) ? 'forest' : /city|centre|center|downtown/i.test(words) ? 'city' : '';
  // nothing said: a home or a hotel gets one of three settings, always the same one for the same words
  const pick = [...String(src)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7) % 3;
  const near = AROUND[wish] || AROUND[own2] || (['home', 'hotel'].includes(kind) ? [AROUND.forest, AROUND.city, 'tall trees, a green garden and a few neighbouring houses in the distance'][pick] : AROUND.city);
  const sky = /daylight/.test(time) ? 'real blue sky with soft clouds' : /night/.test(time) ? 'deep night sky with stars' : 'dramatic real sunset sky with clouds';
  const OPEN = ['home0', 'hotel0', 'food0', 'gar0', 'off0', 'shop0', 'gym0', 'pool', 'terrace', 'garden', 'any0', 'any5'];
  const shots = keys.map((k) => { const s = S[k]; return { title: bg ? s[1] : s[0], caption: bg ? s[3] : s[2], outside: !!s[6], photo_query: s[5], motion_prompt: 'The camera glides slowly and smoothly straight forward into the scene, steady, no cuts.',
    image_prompt: 'Photorealistic photo, ' + s[4].replace('{cars}', cars).replace('{car}', car) + (OPEN.includes(k) ? ', ' + near + ', ' + sky : '') + ', in ' + (/^[aeiou]/.test(what) ? 'an ' : 'a ') + what + ', ' + (wordsFor(src, k) ? wordsFor(src, k) + ', ' : '') + time + ', eye level, one-point perspective, symmetrical, wide angle 24mm architectural photography, realistic materials, sharp, no people, no text' }; });
  return { name: o.name || '', tagline: '', style, shots, kind };
}
module.exports = { AROUND, plan, kindOf, english };
