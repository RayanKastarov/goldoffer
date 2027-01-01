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
