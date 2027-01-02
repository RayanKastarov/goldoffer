/* Every kind of place: which rooms it has on each floor, how many floors, what it looks like outside and what lies around it.
   g: ground floor [street side, garden side, maybe one more], u: the floors above, end: the room at the head of the corridor,
   tall: storeys above ours that are only seen from outside, shell: a hull instead of a house, world: what is around it. */
export const PLACES = {
  home: null,
  flat: { n: 1, g: ['hall bath2', 'living kitchen bed', 'bed'], high: 1, style: ['modern', 'dark', 'loft', 'classic'], pool: 0 },
  block: { n: 3, g: ['lobby bath2', 'living kitchen'], u: [['bath1', 'living kitchen bed'], ['bath1 kids', 'bed living'], ['bath1 office', 'bed kitchen']], tall: [3, 7], style: ['modern', 'loft', 'classic'] },
  hotel: { n: 3, g: ['lobby bath2', 'rest1 lounge', 'spa'], u: [['bath1', 'bed bed bed'], ['bath1 gym', 'bed bed'], ['bath1 meeting', 'bed bed bed']], tall: [2, 7], sign: 1, pool: 1, style: ['modern', 'dark', 'classic', 'med'] },
  restaurant: { n: 1, g: ['hall bath2', 'rest1 kitchen3', 'lounge'], u: [['bath1', 'lounge dining'], ['bath1 office', 'rest1']], sign: 1, tables: 1, style: ['modern', 'loft', 'med', 'dark'] },
  office: { n: 2, g: ['lobby bath2', 'desks lounge', 'meeting'], u: [['bath2 office', 'desks meeting'], ['bath2', 'desks library'], ['bath2 meeting', 'office desks lounge']], tall: [3, 9], sign: 1, glassy: 1, style: ['modern', 'dark', 'loft'] },
  shop: { n: 1, g: ['hall bath2', 'shop1 lounge', 'office'], u: [['bath2', 'shop1 meeting'], ['bath2 office', 'shop1']], sign: 1, awning: 1, style: ['modern', 'loft', 'classic'] },
  mall: { n: 3, g: ['lobby bath2', 'shop1 rest1', 'lounge'], u: [['bath2 games', 'shop1 salon'], ['bath2 cinema', 'gym lounge'], ['bath2', 'shop1 rest1']], tall: [0, 1], sign: 1, glassy: 1, style: ['modern', 'dark'] },
  gym: { n: 1, g: ['lobby bath2', 'gym spa', 'lounge'], u: [['bath1', 'gym lounge'], ['bath1 office', 'spa gym']], sign: 1, style: ['loft', 'modern', 'dark'] },
  salon: { n: 1, g: ['lobby bath2', 'salon spa', 'lounge'], u: [['bath1', 'salon lounge'], ['bath1 office', 'spa']], sign: 1, awning: 1, style: ['modern', 'classic', 'dark'] },
  clinic: { n: 2, g: ['lobby bath2', 'clinic clinic', 'lounge'], u: [['bath2 office', 'clinic meeting'], ['bath2', 'bed3 clinic bed3'], ['bath2 meeting', 'clinic lounge']], tall: [0, 2], sign: 1, cross: 1, style: ['modern'] },
  showroom: { n: 1, g: ['lobby bath2', 'showroom lounge', 'office'], u: [['bath2 office', 'meeting lounge']], sign: 1, glassy: 1, cars: 4, style: ['modern', 'dark'] },
  spa: { n: 1, g: ['lobby bath2', 'spa lounge', 'gym'], u: [['bath1', 'bed2 spa'], ['bath1 library', 'lounge']], sign: 1, pool: 1, style: ['modern', 'med', 'dark'] },
  school: { n: 2, g: ['lobby bath2', 'class1 library', 'gym'], u: [['bath2 office', 'class1 music'], ['bath2 meeting', 'class1 games'], ['bath2', 'class1 library desks']], sign: 1, flag: 1, style: ['classic', 'loft', 'modern'] },
  museum: { n: 2, g: ['lobby bath2', 'gallery library', 'lounge'], u: [['bath2', 'gallery music'], ['bath2 office', 'gallery lounge']], sign: 1, columns: 1, style: ['classic', 'modern'] },
  library: { n: 2, g: ['lobby bath2', 'library desks', 'lounge'], u: [['bath2 office', 'library class1 lounge'], ['bath2', 'library meeting']], sign: 1, columns: 1, style: ['classic', 'loft', 'modern'] },
  church: { n: 1, g: ['hall bath2 office library', 'nave lounge'], nave: 1, mark: 'church', style: ['classic', 'med'] },
  mosque: { n: 1, g: ['hall bath2 library class1', 'prayer lounge'], nave: 1, mark: 'mosque', style: ['classic', 'med'] },
  cinema: { n: 1, g: ['lobby bath2 cinema cinema', 'lounge games', 'rest1'], u: [['bath2 cinema', 'lounge games']], sign: 1, style: ['dark', 'modern', 'classic'] },
  factory: { n: 1, g: ['lobby bath2', 'works storage', 'office'], u: [['bath2 meeting', 'desks office'], ['bath2', 'desks lounge']], sign: 1, chimney: 1, style: ['loft'] },
  storage: { n: 1, g: ['lobby bath2', 'storage storage', 'office'], u: [['bath2 meeting', 'desks office']], sign: 1, style: ['loft'] },
  stadium: { n: 2, g: ['lobby bath2', 'gym lounge', 'spa'], u: [['bath2 office', 'lounge meeting rest1'], ['bath2', 'lounge gym']], sign: 1, pitch: 1, style: ['modern', 'dark'] },
  garage: { n: 1, g: ['hall bath2', 'showroom lounge', 'office'], u: [['bath2', 'lounge games office']], sign: 0, cars: 8, garage: 4, style: ['dark', 'loft', 'modern'] },
  palace: { n: 3, g: ['hall bath2 library', 'throne dining living', 'kitchen'], u: [['bath1 office lounge', 'bed bed music'], ['bath1 library', 'bed bed bed'], ['bath1 games', 'bed bed lounge']], dome: 1, columns: 1, fountain: 1, pool: 1, garage: 3, cars: 3, style: ['classic'] },
  castle: { n: 3, g: ['hall bath2 library', 'throne dining living', 'kitchen'], u: [['bath1 office', 'bed bed music'], ['bath1 library', 'bed bed bed'], ['bath1 games', 'bed bed lounge']], towers: 1, pool: 0, style: ['classic'] },
  bunker: { n: 1, g: ['hall', 'lounge bath2'], down: [['bath2 library', 'living kitchen dining'], ['bath1 cinema', 'bunker bed bed', 'control'], ['bath2 games', 'gym bunker storage']], garage: 2, cars: 2, heavy: 1, pool: 0, style: ['loft'] },
  yacht: { n: 3, g: ['bath2 games', 'living dining kitchen'], u: [['bath1 gym', 'bed bed bed'], ['bath1 library', 'bed bed bed'], ['bath1 spa', 'bed bed']], last: ['bath2', 'lounge bed'], end: 'bridge', endTop: 1, shell: 'yacht',
    /* a yacht of 40 metres is not one of 150: [up to this length, what is different] */
    sizes: [[46, { n: 2, g: ['bath2', 'living kitchen'], u: [['bath1', 'bed bed']], last: ['bath2', 'bed bed'] }], [78, {}], [112, { n: 3, g: ['bath2 games', 'living dining kitchen lounge'], u: [['bath1 gym', 'bed bed bed'], ['bath1 library cinema', 'bed bed bed'], ['bath1 office', 'spa bed bed']] }], [999, { n: 4, g: ['bath2 cinema', 'rest1 living kitchen'], u: [['bath1 gym', 'bed bed bed'], ['bath1 library', 'bed spa bed'], ['bath1 games', 'bed bed bed']], last: ['bath2', 'lounge bed living'] }]], world: 'sea', style: ['modern', 'dark', 'modern'] },
  submarine: { n: 2, g: ['bath2 games', 'living kitchen'], u: [['bath1 library', 'bed lounge bed'], ['bath1 gym', 'bed bed lounge']], end: 'control', shell: 'sub', world: 'under', style: ['dark', 'modern', 'loft'] },
  station: { n: 1, g: ['clinic bath2 gym', 'living kitchen bed'], u: [['bath1 desks', 'bed lounge bed']], end: 'control', shell: 'station', world: 'space', style: ['modern', 'modern', 'dark'] }
};
export const KIND_LIST = Object.keys(PLACES);
/* Which rooms a building gets since v 2: only what it is there for. No bar in an office, a school or a mosque. exit: the room with a glass wall for the way out; alt: what stands in the place of a room that the building already has */
export const FIT = {
  block: { alt: 'kids office', exit: 'bed1' }, hotel: { exit: 'bed1' },
  restaurant: { alt: 'office storage library', g: ['hall bath2', 'rest1 kitchen3', 'dining'], u: [['bath1', 'rest1 dining'], ['bath1 office', 'rest1']], exit: 'rest1' },
  office: { alt: 'library class1 rest1 storage', g: ['lobby bath2', 'desks meeting', 'office'], u: [['bath2 office', 'desks meeting'], ['bath2', 'desks library'], ['bath2 meeting', 'office desks']] },
  shop: { alt: 'storage office meeting', g: ['hall bath2', 'shop1 office', 'storage'], u: [['bath2', 'shop1 office'], ['bath2 office', 'shop1']] },
  mall: { alt: 'kids games gym spa cinema', g: ['lobby bath2', 'shop1 rest1', 'salon'], u: [['bath2 games', 'shop1 salon'], ['bath2 cinema', 'gym shop1'], ['bath2', 'shop1 rest1']], exit: 'shop1' },
  gym: { alt: 'office salon meeting', g: ['lobby bath2', 'gym spa', 'office'], u: [['bath1', 'gym spa'], ['bath1 office', 'gym']], exit: 'gym' },
  salon: { alt: 'office meeting', g: ['lobby bath2', 'salon spa', 'office'], u: [['bath1', 'salon office'], ['bath1 office', 'spa']], exit: 'salon' },
  clinic: { alt: 'library desks kids meeting rest1', g: ['lobby bath2', 'clinic clinic', 'office'], u: [['bath2 office', 'clinic meeting'], ['bath2', 'bed3 clinic bed3'], ['bath2 meeting', 'clinic office']], exit: 'clinic' },
  showroom: { alt: 'office meeting', g: ['lobby bath2', 'showroom office', 'meeting'], u: [['bath2 office', 'meeting desks']] },
  spa: { alt: 'salon rest1 library', g: ['lobby bath2', 'spa gym', 'salon'], u: [['bath1', 'bed2 spa'], ['bath1 library', 'spa']], exit: 'spa' },
  school: { alt: 'desks music office rest1 storage', u: [['bath2 office', 'class1 music'], ['bath2 meeting', 'class1 desks'], ['bath2', 'class1 library desks']], exit: 'library' },
  museum: { main: 'hexpo', gm: ['lobby bath2', 'gallery library'], alt: 'class1 meeting desks storage', g: ['lobby bath2', 'gallery library', 'meeting'], u: [['bath2', 'gallery library'], ['bath2 office', 'gallery']], exit: 'gallery' },
  library: { alt: 'gallery office class1 storage desks', g: ['lobby bath2', 'library desks', 'meeting'], u: [['bath2 office', 'class1 meeting'], ['bath2', 'gallery class1']], exit: 'library' },
  church: { g: ['hall bath2 office', 'nave library'], gm: ['hall bath2 office', 'library'], exit: 'library', main: 'hnave' }, mosque: { g: ['hall bath2 class1', 'prayer library'], gm: ['hall bath2', 'class1 library'], exit: 'library', main: 'hprayer' },
  cinema: { alt: 'games kids meeting office', g: ['lobby bath2 cinema cinema', 'rest1 office'], u: [['bath2 cinema', 'office meeting']] },
  factory: { main: 'hworks', gm: ['lobby bath2', 'storage office', 'meeting'], alt: 'meeting rest1 storage', u: [['bath2 meeting', 'desks office'], ['bath2', 'desks meeting']] }, storage: { main: 'hstore', gm: ['lobby bath2', 'desks office', 'meeting'], alt: 'desks meeting', u: [['bath2 meeting', 'desks office']] },
  stadium: { alt: 'class1 clinic office rest1', g: ['lobby bath2', 'gym spa', 'meeting'], u: [['bath2 office', 'meeting rest1'], ['bath2', 'gym meeting']] },
  garage: { alt: 'office meeting storage', g: ['hall bath2', 'showroom office'], u: [['bath2', 'office desks']] },
  palace: { alt: 'gym kids office spa', u: [['bath1 office', 'bed bed music'], ['bath1 library', 'bed bed bed'], ['bath1 games', 'bed bed living']], exit: 'bed1' }, castle: { alt: 'gym kids office', u: [['bath1 office', 'bed bed music'], ['bath1 library', 'bed bed bed'], ['bath1 games', 'bed bed living']], exit: 'bed1' },
  bunker: { g: ['hall', 'office bath2'] },
  submarine: { u: [['bath1 library', 'bed music bed'], ['bath1 gym', 'bed bed desks']], exit: 'bed1' }, station: { u: [['bath1 desks', 'bed library bed']], exit: 'bed1' }
};
/* Names that look like one kind and are used for something else: the second word after the kind in server/house-names.txt. "only": nothing of the kind's own stays (cars, pool) */
/* main: a big hall of its own across the end of the ground floor (halls.js), gm: the rooms beside it */
export const PROG = {
  state: { alt: 'gallery storage', g: ['hall bath2', 'meeting library', 'office'], u: [['bath2 office', 'desks gallery'], ['bath2', 'desks class1']], exit: 'office', pool: 0 },
  wedding: { alt: 'meeting office', g: ['hall bath2', 'throne gallery', 'dining'], u: [['bath2 office', 'library meeting'], ['bath2', 'meeting library']], exit: 'library', pool: 0 },
  prison: { alt: 'storage meeting desks', g: ['hall bath2 bunker', 'rest1 office', 'library'], u: [['bath2 storage', 'gym class1'], ['bath2', 'desks meeting']], exit: 'office', pool: 0 },
  dungeon: { alt: 'office storage', g: ['hall bath2 bunker', 'library office', 'storage'], u: [['bath2', 'gallery meeting'], ['bath2', 'class1 office']], exit: 'library', pool: 0 },
  barracks: { alt: 'storage meeting games', g: ['lobby bath2 bunker', 'rest1 gym', 'office'], u: [['bath1 storage', 'class1 office'], ['bath1', 'desks class1']], exit: 'office' },
  dorm: { alt: 'games office', g: ['lobby bath2', 'rest1 library', 'games'], u: [['bath1', 'bed bed kitchen'], ['bath1', 'bed bed gym'], ['bath1', 'bed bed bed']], exit: 'bed1' },
  care: { alt: 'office games', g: ['lobby bath2', 'rest1 living', 'library'], u: [['bath1', 'bed bed clinic'], ['bath1', 'bed bed living']], exit: 'bed1' },
  inn: { alt: 'office library', g: ['lobby bath2', 'rest1 kitchen3', 'living'], u: [['bath1', 'bed bed bed'], ['bath1 office', 'bed bed']], exit: 'bed1', pool: 0 },
  guest: { alt: 'office library', g: ['hall bath2', 'living kitchen dining'], u: [['bath1', 'bed bed bed'], ['bath1', 'bed bed library']], exit: 'bed1' },
  bath: { alt: 'office', g: ['lobby bath2', 'spa salon'], u: [['bath1', 'spa living']], exit: 'spa', pool: 0 },
  lab: { main: 'hlab', gm: ['lobby bath2 control', 'desks office', 'meeting'], alt: 'storage class1 library', g: ['lobby bath2 control', 'desks office', 'meeting'], u: [['bath2 storage', 'library meeting'], ['bath2', 'class1 desks']], exit: 'office' },
  base: { alt: 'storage gym', g: ['hall bath2 control', 'desks kitchen', 'bed1'], u: [['bath1', 'bed bed library'], ['bath1 storage', 'living bed']], exit: 'bed1' },
  rescue: { alt: 'storage meeting', g: ['hall bath2 control', 'clinic rest1', 'office'], u: [['bath1 storage', 'bed bed gym'], ['bath1', 'class1 living']], exit: 'office' },
  lift: { alt: 'office storage', g: ['lobby bath2 control', 'rest1 office'], u: [['bath2', 'rest1 meeting'], ['bath2 storage', 'office']], exit: 'rest1' },
  green: { alt: 'office storage class1', g: ['hall bath2', 'library office', 'storage'], u: [['bath2', 'class1 office']], exit: 'library' },
  rest: { alt: 'office library', g: ['lobby bath2', 'library meeting', 'office'], u: [['bath2', 'office meeting']], exit: 'library' },
  keeper: { alt: 'storage office', g: ['hall bath2', 'living kitchen', 'bed1'], u: [['bath1 control', 'bed library'], ['bath1', 'bed office']], exit: 'bed1' },
  watch: { alt: 'storage library', g: ['hall bath2 control', 'office meeting'], u: [['bath2', 'desks library'], ['bath2 storage', 'office']], exit: 'office' },
  stars: { alt: 'office desks', g: ['lobby bath2 control', 'library class1', 'desks'], u: [['bath2 office', 'desks meeting'], ['bath2', 'meeting library']], exit: 'library' },
  mill: { alt: 'office library', g: ['hall bath2', 'storage kitchen3', 'living'], u: [['bath1', 'bed bed library']], exit: 'living1' },
  plant: { main: 'hplant', gm: ['lobby bath2 control', 'storage office', 'desks'], alt: 'storage class1 rest1', g: ['lobby bath2 control', 'storage desks', 'office'], u: [['bath2 office', 'meeting rest1'], ['bath2', 'desks meeting']], exit: 'office' },
  craft: { alt: 'library meeting', g: ['hall bath2', 'storage office'], u: [['bath2', 'meeting library'], ['bath2', 'office meeting']], exit: 'office' },
  farm: { alt: 'library office', g: ['hall bath2', 'kitchen storage', 'living'], u: [['bath1', 'bed bed office'], ['bath1', 'bed bed']], exit: 'living1' },
  fire: { alt: 'storage meeting', g: ['hall bath2 bunker', 'rest1 office', 'gym'], u: [['bath1 storage', 'class1 meeting']], exit: 'office' },
  service: { alt: 'meeting library', g: ['hall bath2', 'storage office'], u: [['bath2', 'desks meeting']], exit: 'office' },
  crypt: { alt: 'office', g: ['hall', 'office bath2'], down: [['storage', 'gallery'], ['bath2', 'library']], garage: 0, cars: 0 },
  casemate: { alt: 'office', g: ['hall', 'office bath2'], down: [['bath2 control', 'bunker storage'], ['bath1', 'library rest1']], garage: 0, cars: 0 },
  metro: { alt: 'office', g: ['lobby bath2', 'rest1'], down: [['bath2 control', 'desks office'], ['storage', 'meeting']], garage: 0, cars: 0 },
  terminal: { main: 'hterm', gm: ['lobby bath2 control', 'rest1 office', 'desks'], alt: 'desks storage meeting', g: ['lobby bath2 control', 'rest1 shop1', 'office'], u: [['bath2 office', 'rest1 desks'], ['bath2', 'meeting desks'], ['bath2 storage', 'desks office']], exit: 'rest1' },
  market: { main: 'hshop', gm: ['lobby bath2', 'rest1 office', 'storage'], alt: 'office storage meeting', g: ['lobby bath2', 'shop1 rest1', 'storage'], u: [['bath2 office', 'desks meeting'], ['bath2', 'desks office']], exit: 'office' },
  monastery: { alt: 'office', g: ['hall bath2 office', 'nave library'], gm: ['hall bath2 office', 'library'], exit: 'library', main: 'hnave' },
  sport: { alt: 'office meeting', g: ['lobby bath2', 'gym spa', 'office'], gm: ['lobby bath2', 'gym office', 'spa'], u: [['bath1 office', 'meeting gym']], exit: 'gym', main: 'hsport' },
  stage: { alt: 'meeting library', g: ['lobby bath2 cinema', 'rest1 office'], gm: ['lobby bath2', 'salon office', 'rest1'], u: [['bath2 office', 'meeting library']], exit: 'office', main: 'hstage' }
};
/* Since v 4 a public building looks inside like the real ones. REAL: what is different in its plan (by kind, or by what it is used for with ~ in front).
   WAYS: its corridors. f: floors to pick from, w: wall, c: colours of its own, b: where the coloured band runs (top, low, foot), l: lines on the floor that show the way, k: lockers, n: notice boards, r: a rail along the wall, a: pictures stay, s: stairs stay (no lift), g: long lamps. A name after # is a colour. */
export const REAL = {
  mall: { n: 1, tall: [2, 3], main: 'hmall', gm: ['lobby bath2 games', 'gym salon'], exit: 'gym' },
  school: { main: 'hschool' }, clinic: { main: 'hclinic' }, office: { main: 'hoffice' }, hotel: { main: 'hhotel' }, museum: { main: 'hmus' }, library: { main: 'hlib' },
  gym: { main: 'hgym' }, cinema: { main: 'hcine' }, restaurant: { main: 'hrest' }, '~green': { main: 'hgreen', gm: ['hall bath2', 'library storage'] }, '~state': { main: 'hbank' }, '~bath': { main: 'hham' }, '~fire': { main: 'hfire' }, '~service': { main: 'hserv' }, '~prison': { main: 'hcell' }
};
const TILE = ['nfloor', 'nfloor#e9ebec', 'tile2', 'nfloor#d9d2c6'], VINYL = ['epoxy#c9d3d1', 'epoxy#cfd2d6', 'epoxy#d8cfbf', 'epoxy#b9c9d6'], RAW = ['concd', 'epoxy#9fa3a6', 'concd#c9ccd0'], RUG = ['carpetd', 'carpetd#8a5a52', 'carpetd#4f6a66', 'carpetd#6a6f8c'];
export const WAYS = {
  mall: { f: TILE, c: ['coral', 'teal', 'yellow', 'violet', 'blue2'], b: 'top', g: 1 }, shop: { f: TILE, c: ['coral', 'teal', 'violet'], b: 'top', g: 1 }, '~market': { f: TILE, c: ['red', 'green2', 'orange'], b: 'top', g: 1 }, cinema: { f: RUG, c: ['redc', 'violet', 'nightb'], b: 'low', a: 1 },
  clinic: { f: VINYL, c: ['sky', 'teal', 'lime#a9cfa0'], b: 'low', l: ['blue2', 'coral', 'green2'], r: 1, g: 1 }, '~rescue': { f: VINYL, c: ['red', 'orange'], b: 'low', l: ['red'], r: 1, g: 1 }, '~care': { f: VINYL, c: ['teal', 'lime#a9cfa0'], b: 'low', r: 1, a: 1 },
  school: { f: VINYL, c: ['yellow', 'sky', 'lime', 'orange'], b: 'foot', k: ['blue2', 'teal', 'coral', 'yellow'], n: 1, g: 1 }, '~dorm': { f: VINYL, c: ['orange', 'teal'], b: 'foot', n: 1, g: 1 }, library: { f: RUG, c: ['teal', 'navy', 'green2'], b: 'foot', n: 1, g: 1 },
  office: { f: ['nfloor#e3e5e6', 'carpetd', 'carpetd#5d6b7a', 'tile2'], c: ['blue2', 'teal', 'dark2', 'green2'], b: 'foot', g: 1 }, '~state': { f: ['nfloor', 'stepm'], c: ['navy', 'redc', 'green2'], b: 'foot', n: 1, g: 1 }, '~watch': { f: VINYL, c: ['blue2'], b: 'low', g: 1 },
  gym: { f: ['rubber2', 'rubber2#55606a'], c: ['orange', 'lime', 'coral', 'yellow'], b: 'low', g: 1 }, '~sport': { f: ['rubber2', 'epoxy#7f9aa6'], c: ['orange', 'blue2', 'green2', 'red'], b: 'low', k: ['dark2', 'blue2'], g: 1 }, stadium: { f: RAW, c: ['green2', 'blue2', 'red'], b: 'low', k: ['dark2', 'blue2'], g: 1 }, '~bath': { f: TILE, c: ['tealt', 'bluet'], b: 'foot' }, spa: { f: ['tile2', 'nfloor'], c: ['tealt', 'turbg'], b: 'foot' },
  factory: { f: RAW, c: ['yellow', 'orange'], b: 'low', l: ['yellow'], g: 1 }, storage: { f: RAW, c: ['yellow', 'blue2'], b: 'low', l: ['yellow'], g: 1 }, '~plant': { f: RAW, c: ['turb', 'yellow'], b: 'low', l: ['yellow'], g: 1 }, '~lab': { f: VINYL, c: ['sky', 'teal', 'violet'], b: 'foot', g: 1 }, '~base': { f: RAW, c: ['orange'], b: 'low', g: 1 }, '~fire': { f: RAW, c: ['red'], b: 'low', k: ['red', 'dark2'], g: 1 }, '~barracks': { f: RAW, c: ['olive'], b: 'low', k: ['olive'], g: 1 }, '~service': { f: RAW, c: ['blue2', 'orange'], b: 'low', g: 1 }, '~craft': { f: RAW, c: ['coral', 'green2'], b: 'foot', g: 1 }, garage: { f: RAW, c: ['yellow', 'red'], b: 'low', l: ['yellow'], g: 1 }, showroom: { f: ['nfloor#e9ebec', 'epoxy'], c: ['dark2', 'red'], b: 'foot', g: 1 },
  '~prison': { f: RAW, w: 'concw', c: ['steelp'], b: 'low', g: 1 }, '~dungeon': { f: RAW, w: 'concw', c: ['steelp'], b: 'foot', s: 1 },
  '~terminal': { f: TILE, c: ['blue2', 'yellow'], b: 'top', l: ['yellow'], g: 1 }, '~metro': { f: TILE, c: ['blue2', 'red', 'green2'], b: 'top', s: 1, g: 1 }, '~lift': { f: RAW, c: ['red', 'blue2'], b: 'top', g: 1 },
  museum: { f: ['nfloor', 'stepm', 'tile2'], c: ['redw', 'navy', 'forestg'], b: 'foot', a: 1 }, '~stage': { f: ['carpetr', 'carpetr#5a2030'], c: ['redc', 'navy'], b: 'foot', a: 1 }, '~stars': { f: RUG, c: ['nightb'], b: 'foot', g: 1 }, '~wedding': { f: ['stepm', 'carpetr'], c: ['goldd'], b: 'foot', a: 1 },
  hotel: { f: ['carpetr', 'carpetd#4f6a66', 'carpetd#8a5a52', 'carpetd#46507a'], c: ['goldd', 'dark2'], b: 'foot', a: 1 }, '~inn': { s: 1 }, '~guest': { s: 1 }, block: { f: TILE, c: ['dark2', 'green2', 'blue2'], b: 'foot', g: 1 }, restaurant: null, salon: { f: TILE, c: ['pinkl', 'teal'], b: 'foot' }, church: { f: ['nfloor'], c: ['sand2'], b: 'foot' }, mosque: { f: ['nfloor'], c: ['tealt', 'bluet'], b: 'foot' }
};
