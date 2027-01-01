/* Walls, roofs, porches and squares for the named buildings, so two of them never look like the same house painted over. Only numbers: no drawing here. */
const S = (hex, k = 'stucco', s = 3) => [k, hex, s], W = 0xf4f1ea, G = { white: 0xe7e6e1, gravel: 0xa09b90, green: -1, dark: 0x55575a, clay: 0xb98a6c, sand: 0xcdbf9f, blue: 0x8fa3b3 };
/* main wall, second wall, edge of the floors, window frames, roof finishes that suit it (flat: name of a finish) */
const IND = [
  [S(0xffffff, 'brick', 1.9), S(0xffffff, 'concrete'), 0x3a3b3d, 0x141415], [S(0xe6c79a, 'brickw', 1.9), S(0x6a5a48, 'stucco'), 0x4a4038, 0x2c2622], [S(0x4f7a94, 'greytile', 2.4), S(0xdfe3e4), 0xe9ecec, 0xf1f1ee],
  [S(0xd9dcda, 'greytile', 2.4), S(0xe08a2e), 0x3b4146, 0x23282c], [S(0xffffff, 'concrete'), S(0xd8b02a), 0x4a4c4e, 0x1d1f21], [S(0x5f8a68, 'greytile', 2.4), S(0xf1eee4), 0xf1eee4, 0xf1eee4], [S(0xc9745a, 'brickw', 1.9), S(0xf1ede2), 0xefe9dc, 0xefe9dc], [S(0x8b3b34, 'greytile', 2.4), S(0xdad7cf), 0x2f3133, 0x1b1c1e], [S(0xb9c2c6, 'greytile', 2.4), S(0x2f5f8a), 0x2f5f8a, 0xf1f1ee]];
const PUB = [
  [S(0xe8d3a6), S(0xffffff, 'rock', 2.6), 0xf3ead6, 0x5a4630], [S(0xffffff, 'brickw', 1.9), S(0xffffff, 'oakpale', 1.7), 0xf1ede4, 0x2a2a2c], [S(0xd59a78), S(W), 0xf5efe4, 0xf5efe4], [S(0xa9bda4), S(0xffffff, 'woodgrain', 1.5), 0xf0efe6, 0x2f3b33], [S(0x9dbacb), S(W), 0xf4f5f4, 0xf4f5f4],
  [S(0xe6ded0, 'slabs', 2), S(0xffffff, 'darktile', 1.8), 0x3a3938, 0x1d1d1f], [S(0xf3ead9, 'marbletile', 2.2), S(0xffffff, 'walnut', 1.7), 0xe7dcc6, 0x3b2c20], [S(0xc27355, 'brickw', 1.9), S(W), 0xf3efe6, 0xf3efe6], [S(0x46525b), S(0xffffff, 'oakpale', 1.7), 0x2a3036, 0x16191c], [S(0xe9e6df), S(0xe0b23e), 0xffffff, 0x2a2a2c],
  [S(0xf0eee8), S(0x2f7f78), 0xf7f6f2, 0x25302f], [S(0xd9c9ae, 'sandtile', 2.6), S(0xb5623f), 0xefe5d0, 0x4a3524], [S(0xffffff, 'terrazzo', 2), S(0x7d3f4b), 0xf2ece6, 0x3a2529], [S(0xffffff, 'concrete'), S(0xffffff, 'woodgrain', 1.5), 0xd5d3ce, 0x202022]];
const CARE = [[S(W), S(0x9ed3c6), 0xffffff, 0xf4f4f2], [S(W), S(0x8fc1de), 0xffffff, 0x5c7f95], [S(0xf3ece0), S(0xf0a28a), 0xfffaf2, 0xfaf5ec], [S(0xe9f0ea), S(0xffffff, 'oakpale', 1.7), 0xf7faf6, 0x2f3b36], [S(0xf6efe0), S(0xe9c35a), 0xffffff, 0x4b4536], [S(0xffffff, 'slabs', 2), S(0x6f9fb5), 0xf3f5f5, 0x2b3a42]];
const WARM = [[S(0xe3b779), S(W), 0xf7efdf, 0x5b3d28, 1], [S(0xd9a096), S(W), 0xf8f0ea, 0xf8f0ea, 1], [S(0xf0e2c2), S(0xffffff, 'rock', 2.6), 0xf5ecd8, 0x4a3b2c, 1], [S(0xb7bd94), S(W), 0xf4f1e4, 0xf4f1e4, 1], [S(0xffffff, 'brick', 1.9), S(W), 0xefe9de, 0xefe9de, 1], [S(0xf2efe8), S(0xffffff, 'woodgrain', 1.5), 0x6b4a30, 0x3a281b, 0], [S(0xc8d3d8), S(0xffffff, 'walgrain', 1.5), 0xf5f6f6, 0x22282c, 0]];
const OF = { factory: IND, storage: IND, garage: IND, clinic: CARE, spa: CARE, salon: CARE, hotel: WARM, block: WARM, flat: WARM, restaurant: WARM, palace: null, castle: null, church: null, mosque: null, bunker: null };
const PLAZA = [['paving', 0xcdc8bf, 2.4], ['slabs', 0xe9e4da, 2.2], ['herring', 0xd8c2a4, 1.8], ['sandtile', 0xffffff, 2.4], ['greytile', 0xd5d8d8, 2.4], ['brickw', 0xc98a6c, 1.6], ['concrete', 0xd2d0c9, 3.4], ['terracotta', 0xe2c4ae, 2]];
/* the look of this one: taken by the name of the building and by its number, so the same name comes out different the next time too */
export function skin(P, r) {
  const L = OF[P.place] === undefined ? PUB : OF[P.place], o = { plaza: r.pick(PLAZA), porch: r.pick(['slab', 'arch', 'portal', 'pergola', 'glass', 'awning']), pots: r.pick(['ball', 'cone', 'trough', 'bench', 'bed', 'ball']), finish: 'dark', roof: null };
  if (!L) return o; const q = r.pick(L), ind = L === IND; o.F = { main: q[0], acc: q[1], slab: q[2], frame: q[3], trim: q[4] || 0, ground: 0 }; const fin = r.pick(ind ? ['gravel', 'dark', 'white', 'blue'] : ['white', 'gravel', 'green', 'clay', 'sand', 'dark']); o.finish = fin;
  const any = ind ? ['flat', 'saw', 'barrel', 'gable', 'shed'] : L === WARM ? ['hip', 'gable', 'flat', 'hip'] : L === CARE ? ['flat', 'hip', 'barrel', 'shed'] : ['flat', 'hip', 'barrel', 'shed', 'gable', 'flat'];
  o.roof = P.tall || P.form && (P.form.flat || P.form.w) ? 'flat' : r.pick(any); o.tiles = r.pick(ind ? ['slate', 'steel'] : ['slate', 'rooftile', 'slate']); return o;
}
export const FINISH = (k) => k === 'green' ? ['grass', 0xd6dcc4, 3.2, 1, .3] : ['concrete', G[k] || G.dark, 4, .95, .4];
