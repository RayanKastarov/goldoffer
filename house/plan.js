/* Draws up a house from what the customer described. No drawing here, only numbers: which rooms, where they stand,
   and the walk through all of them. The same seed always gives the same house; another seed gives another one. */
import { PLACES, FIT, PROG, REAL, WAYS } from './places.js';
import { FORM } from './formdata.js';
export const D = 6.2, HALL = 1.3, T = .16, OUT = .28, FLOOR = 3.3, EYE = 1.56;
export const ZR = HALL + T, ZOUT = ZR + D + OUT;
export function rng(seed) { let a = (seed >>> 0) || 1; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.pick = (l) => l[Math.floor(f() * l.length) % l.length]; f.mix = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; f.range = (a, b) => a + (b - a) * f(); return f; }
export function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const KINDS = { bed: ['bed1', 'bed2', 'bed3', 'bed4'], living: ['living1', 'living2', 'living3'], kitchen: ['kitchen1', 'kitchen2', 'kitchen3'], bath: ['bath1', 'bath2'], nave: ['nave1', 'nave2'], prayer: ['prayer1'] };
/* which furniture sets suit which kind of house best (they are tried first) */
const LIKE = { modern: ['living1', 'kitchen1', 'bed1'], dark: ['living3', 'kitchen3', 'bed4'], classic: ['living2', 'kitchen2', 'bed2'], med: ['living2', 'kitchen2', 'bed3'], chalet: ['living2', 'kitchen1', 'bed3'], farm: ['living1', 'kitchen2', 'bed3'], loft: ['living3', 'kitchen3', 'bed4'] };
const LOOKS = { modern: ['modern', 'warm', 'scandi'], dark: ['dark', 'loft'], classic: ['classic', 'warm'], med: ['med'], chalet: ['chalet'], farm: ['scandi', 'warm'], loft: ['loft', 'dark'] };
export const STYLES = Object.keys(LOOKS);

export function makePlan(spec, seed, R, down) {
  const r = rng(seed), h = Object.assign({ floors: 2, cars: 1, pool: true, want: [] }, spec || {});
  /* v 2: every building gets only the rooms it needs, and a name of its own brings its own form (formdata.js, forms.js). Tours made before keep the plan they were made with. */
  const v2 = h.v >= 2, v4 = h.v >= 4, form = v2 && !h.under && FORM[h.mark] || null, wrap = form && form.w, pk = PLACES[h.place] || null, pl0 = pk && v2 ? Object.assign({}, pk, FIT[h.place], v4 && REAL[h.place], PROG[h.fit], v4 && REAL['~' + h.fit], form && { columns: /^(columns|skylight|obelisk|arch)$/.test(h.mark) ? pk.columns : 0, cross: /^(helipad|balcony)$/.test(h.mark) ? pk.cross : 0 }, form && form.pl, form && form.hide ? { chimney: 0 } : null, h.place === 'garage' && h.count && h.cars <= 4 && !h.fit ? { g: ['hall bath2', 'storage office'] } : null) : pk, own = rng(seed ^ 0x3c6ef372), ships = pl0 && (pl0.shell === 'yacht' || pl0.shell === 'sub'), len = ships ? Math.max(20, Math.min(190, +h.len || (pl0.shell === 'sub' ? 46 + own() * 34 : [34 + own() * 12, 50 + own() * 26, 82 + own() * 28, 118 + own() * 34][own.pick([0, 0, 1, 1, 1, 2, 2, 3])]))) : 0;
  /* since v 3 a building has a main hall of its own: the one that belongs to its name (hall), or to its kind */
  const v3 = h.v >= 3, hallOf = () => { const k = h.hall || (PROG[h.fit] && !(v4 && REAL['~' + h.fit]) ? PROG[h.fit].main : pl0.main); return !v3 || wrap || !k || !R[k] || h.under || (k === 'hnave' && h.orth) || (form && form.pl && form.pl.g && !h.hall) ? null : k; };
  if (pl0 && v3) { pl0.main = hallOf(); if (pl0.main && pl0.gm) pl0.g = pl0.gm; } else if (pl0 && v2) { delete pl0.main; delete pl0.gm; }
  const way = v4 && pk && (h.fit ? WAYS['~' + h.fit] : WAYS[h.place]) || null, hoist = way && !way.s && !pk.shell && !(pl0.down);
  const pl = pl0 && pl0.sizes ? Object.assign({}, pl0, pl0.sizes.find(q => len <= q[0])[1]) : pl0, asked = Math.max(0, (spec && spec.floors) | 0), style = STYLES.includes(h.style) && !(pl && (pl.towers || pl.dome)) ? h.style : r.pick(pl ? pl.style : ['modern', 'modern', 'dark', 'classic', 'med', 'farm', 'loft']);
  const cap = form && form.n ? (wrap && wrap[0] === 'sq' ? 4 : form.n) : 9, N = Math.min(cap, pl ? Math.min(pl.nave ? 1 : pl.shell === 'station' || pl.shell === 'sub' ? 2 : pl.high || pl.down ? Math.min(2, asked || 1) : pl.tall ? Math.max(pl.n, 2) : 4, Math.max(1, asked || (form && form.n) || pl.n)) : Math.min(6, Math.max(1, h.floors | 0))), exactly = v2 && h.place === 'garage' && h.count ? Math.max(1, h.cars | 0) : 0 /* a garage for as many cars as the words say */, cars = wrap || h.flat || (pl && pl.shell) ? 0 : exactly ? Math.min(4, exactly) : pl ? Math.min(4, Math.max(0, spec && spec.cars != null ? spec.cars | 0 : pl.garage ? Math.min(pl.garage, pl.cars || 0) : 0, h.place === 'garage' && !(v4 && h.cars === 0 && (h.fit === 'fire' || h.fit === 'service')) /* there the big hall is the garage */ ? 4 : 0)) : Math.min(4, Math.max(0, h.cars | 0));
  const tall = pl && pl.tall && !h.under ? asked ? Math.max(0, Math.min(30, asked - N)) : Math.round(r.range(...(form && form.tall || pl.tall))) * (form && !form.tall ? 0 : 1) : 0;
  const ware = v4 && R[h.goods] ? h.goods : null /* what this shop sells: its own room instead of the clothes; a bakery has one instead of tables; a shop is light: the goods are what you look at */
  const light = /^shop(bk|jw|ba|fu)$/.test(ware) ? ['modern', 'warm', 'scandi', 'warm'] : ['modern', 'scandi'], look0 = r.pick(LOOKS[style]), look = ware ? light[(seed >>> 4) % light.length] : look0, used = new Set(), flip = r() < .5;
  const sold = (k) => ware && k === (ware === 'shopba' ? 'rest1' : 'shop1') ? ware : k;
  const take = (kind) => { const L = KINDS[kind]; if (!L) return sold(kind); if (kind === 'nave' && h.orth != null) return h.orth ? 'nave2' : 'nave1'; const first = (LIKE[style] || []).find(k => L.includes(k) && !used.has(k)); let k = first && r() < .62 ? first : null; if (!k) { const free = L.filter(x => !used.has(x)); k = r.pick(free.length ? free : L); } used.add(k); return k; };
  const have = (k) => R[k];
  /* what goes where */
  const want = [...new Set((h.want || []).map(sold))].filter(have), levels = [], all = want.filter(k => k !== 'bunker' && k !== 'dining'), low = new Set(down || []);
  all.slice(N > 1 ? (N - 1) * 2 + 1 : 9).forEach(k => low.add(k)); const rest = all.filter(k => !low.has(k));
  const base = (h.bunker || want.includes('bunker')) && !(pl && (pl.shell || pl.high)) || !!(pl && pl.down);
  if (pl) levelsOf(); else {
  const g = { back: [take('living'), take('kitchen')], front: [], n: 0 };
  if (want.includes('dining') || (N > 1 && r() < .4)) g.back.push('dining');
  for (const k of low) g.back.push(k);
  if (r() < .5) g.back = r.mix(g.back);
  if (cars) g.front.push('garage' + cars);
  g.front.push('hall'); if (N > 1 || base) g.front.push('stairs'); g.front.push('bath2');
  if (N === 1) { /* one floor: bedrooms live here too */ (cars ? g.back : g.front).push(take('bed')); if (rest.length) g.front.push(rest.shift()); if (rest.length) g.back.push(rest.shift()); }
  levels.push(g);
  const extra = r.mix(['office', 'library', 'gym', 'games', 'cinema', 'kids', 'music', 'lounge'].filter(k => have(k) && !rest.includes(k) && !(v2 && k === 'lounge'))); /* since v 2 a bar is built only when it is asked for */
  const line = rest.concat(extra), beds = Math.max(0, h.beds | 0);
  let bedsIn = N === 1 ? 1 : 0;
  for (let f = 1; f < N; f++) {
    const l = { back: [], front: ['stairs'], n: f };
    const needBed = bedsIn < 4 && (f === 1 || beds > bedsIn || r() < .6);
    l.back.push(needBed ? (bedsIn++, take('bed')) : line.shift() || take('bed'));
    if (bedsIn < 4 && (beds > bedsIn || (f === 1 && r() < .55))) { bedsIn++; l.back.push(take('bed')); } else l.back.push(line.shift() || take('bed'));
    l.front.push(f % 2 ? 'bath1' : (line.length && r() < .6 ? line.shift() : 'bath1'));
    if (line.length && (rest.length > 0 || r() < .35) && line[0] !== 'games') l.front.push(line.shift());
    /* rooms without windows do not belong to the garden side */
    const b = l.back.indexOf('cinema'), q = l.front.findIndex(k => k !== 'stairs' && k !== 'bath1'); if (b >= 0) { if (q >= 0) { [l.back[b], l.front[q]] = [l.front[q], l.back[b]]; } else { l.front.push('cinema'); l.back.splice(b, 1); } }
    if (r() < .5) l.back.reverse();
    levels.push(l);
  }
  }
  /* the rooms of any other place */
  function levelsOf() {
    const L = (s) => String(s || '').split(' ').filter(Boolean).map(take).filter(have), ups = r.mix(pl.u || []), all = new Set();
    const level = (n, q, more) => { const l = { front: L(q[0]), back: L(q[1]), n }; if (more && (r() < .6 || h.wide)) { const k = L(more)[0]; if (k) l.back.push(k); } if (q[2] && have(q[2])) l.end = q[2]; if (r() < .5) l.back = r.mix(l.back); [...l.front, ...l.back].forEach(k => all.add(k)); return l; };
    const g = level(0, pl.g.slice(0, 2), pl.g[2]); if (cars) g.front.unshift('garage' + cars); if (N > 1 || base) g.front.splice(Math.min(g.front.length, cars ? 2 : 1), 0, 'stairs'); if (pl.end && !pl.endTop && have(pl.end)) g.end = pl.end; levels.push(g);
    for (let f = 1; f < N; f++) { const q = f === N - 1 && pl.last ? pl.last : ups[(f - 1) % Math.max(1, ups.length)] || ['bath1', 'bed bed'], l = level(f, q); l.front.unshift('stairs'); if (pl.endTop && f === N - 1 && have(pl.end)) l.end = pl.end; levels.push(l); }
    if (base) (pl.down || [['bath2', 'bunker']]).slice(0, pl.down ? Math.max(2, Math.min(3, h.deep || 3)) : 1).forEach((q, i) => { const l = level(-1 - i, q); l.front.unshift('stairs'); levels.push(l); });
    /* since v 2 no room is built twice on different floors: another one that fits stands in its place */
    if (v2 && N > 1) { const seen = new Set(), free = (k) => /^(bed|bath|stairs|hall|garage)/.test(k), alt = r.mix(String(pl.alt || '').split(' ').filter(have)).filter(k => !all.has(k)); for (const l of levels) { const here = new Set(); for (const row of ['back', 'front']) { const o = []; l[row].forEach((k, i) => { if (free(k) || !seen.has(k)) { o.push(k); here.add(k); return; } const j = alt.findIndex(a => row === 'front' || !R[a].dark), a = j < 0 ? null : alt.splice(j, 1)[0]; if (a) { o.push(a); here.add(a); all.add(a); } else if (row === 'back' && !o.length && i === l.back.length - 1) o.push(k); }); l[row] = o; } here.forEach(k => seen.add(k)); } }
    /* as many bedrooms as were asked for */
    if (h.beds > 0 && !pl.sign) { const isB = (k) => /^bed/.test(k), all2 = () => levels.reduce((n, l) => n + l.front.concat(l.back).filter(isB).length, 0), up = levels.filter(l => l.n > 0 || N === 1), wd = (l) => l.back.reduce((n, k) => n + R[k].W, 0); for (let i = 0; i < 12 && all2() > h.beds; i++) { const l = levels.slice().sort((a, b) => b.back.filter(isB).length - a.back.filter(isB).length)[0], j = l.back.map(isB).lastIndexOf(true); if (j < 0 || l.back.length < 2) break; l.back.splice(j, 1); } for (let i = 0; i < 8 && all2() < h.beds; i++) up.sort((a, b) => wd(a) - wd(b))[0].back.push(take('bed')); }
    /* rooms that were asked for and are not in the plan of this place: upstairs, in a bunker below; the ground floor is for what does not fit there */
    const lowL = levels.filter(l => l.n < 0), lostL = new Set(down || []); rest.concat([...low]).filter(k => !all.has(k) && k !== 'bunker').forEach((k, i) => { const l = pl.down && lowL.length ? lowL[i % lowL.length] : lostL.has(k) ? levels[0] : levels[N > 1 ? 1 + i % (N - 1) : 0]; (R[k].dark ? l.front : l.back).push(k); });
  }
  /* the walk leaves through a glass wall on the top floor: there must be one */
  const last = levels.find(l => l.n === N - 1), glassy = (k) => R[k].w.some(w => w[2] < .05 && !w[5]);
  if (!last.back.some(glassy) && pl) last.back.push(v2 ? [sold(pl.exit), ...String(pl.alt || '').split(' '), 'office', 'library', 'desks'].find(k => k && have(k) && glassy(k) && !levels.some(l => l.back.includes(k) || l.front.includes(k))) || sold(pl.exit) || 'office' : have('lounge') ? 'lounge' : 'bed1'); else if (!last.back.some(glassy)) { const k = ['bed1', 'bed2', 'bed4'].find(x => !used.has(x)) || 'bed1', i = last.back.findIndex(x => /^bed/.test(x)); if (i >= 0) last.back[i] = k; else last.back.push(k); }
  if (base && !pl) { const b = { back: ['bunker'], front: ['stairs'], n: -1 }; if (want.includes('cinema') && !levels.some(l => l.n > 0 && (l.back.includes('cinema') || l.front.includes('cinema')))) b.back.push('cinema'); levels.push(b); }
  /* a hall as high as a church stands at the far end, away from the door: the altar looks out over nothing */
  if (pl && pl.nave) for (const l of levels) { const i = l.back.findIndex(k => R[k].H > FLOOR + .3); if (i >= 0) { const k = l.back.splice(i, 1)[0]; flip ? l.back.unshift(k) : l.back.push(k); } }
  /* placing: the staircase keeps one x on every floor */
  const rooms = [], floors = []; let sx = null; const W = (k) => R[k === 'stairs' ? 'stairs0' : k].W;
  const top = N - 1, lowest = Math.min(...levels.map(l => l.n));
  for (const l of levels) {
    let front = l.front.slice(), back = l.back.slice(); const WF = front.reduce((a, k) => a + W(k) + .28, 0), WB = back.reduce((a, k) => a + W(k) + .28, 0);
    if (flip) { front.reverse(); }
    let fx, bx;
    if (l.n === 0) { fx = 0; bx = flip ? WF - WB : 0; const sl = (WF - WB) * r.range(.0, .35); bx += flip ? -sl : sl; }
    else {
      const g0 = floors[0];
      if (l.n > 0) { /* stand on the floor below: fill the wider side of the stairs first */
        let A = sx - .28 - g0.f0, B = g0.f1 - sx - W('stairs') - .28; const L = [], Q = [], left = []; for (const k of front.filter(k => k !== 'stairs').sort((a, b) => W(b) - W(a))) { const w = W(k) + .28, fitA = A + 1.5 >= w, fitB = B + 1.5 >= w; if (fitA && (A >= B || !fitB)) { L.unshift(k); A -= w; } else if (fitB) { Q.push(k); B -= w; } else left.push(k); }
        for (const k of left) { const wb = back.reduce((a, q) => a + W(q) + .28, 0); if (wb + W(k) < g0.b1 - g0.b0 + 1.2 && !R[k].dark) back.push(k); }
        front = [...L, 'stairs', ...Q];
      }
      const before = front.slice(0, front.indexOf('stairs')).reduce((a, k) => a + W(k) + .28, 0), wb = back.reduce((a, k) => a + W(k) + .28, 0); fx = sx - before; bx = sx + W('stairs') / 2 - wb / 2; const lo = g0.b0 - .6, hi = g0.b1 + .6 - wb; bx = hi < lo ? (lo + hi) / 2 : Math.min(Math.max(bx, lo), hi);
    }
    const put = (k, x, row) => { let m = k; if (k === 'stairs') { m = hoist && R.lift1 && lowest === 0 ? 'lift1' : l.n === top ? 'stairs2' : l.n === lowest ? 'stairs0' : 'stairs1'; if (sx === null) sx = x; } const o = { id: rooms.length, m, kind: R[m].kind, f: l.n, row, x, W: R[m].W }; rooms.push(o); return x + o.W + .28; };
    const f0 = fx, b0 = bx; for (const k of front) fx = put(k, fx, 1); for (const k of back) bx = put(k, bx, -1);
    const F = { n: l.n, y: l.n * FLOOR, f0, f1: fx - .28, b0, b1: bx - .28, x0: Math.min(f0, b0), x1: Math.max(fx, bx) - .28 }; floors.push(F);
    /* a bridge or a control room stands across the head of the corridor and looks ahead */
    if (l.end) { const o = { id: rooms.length, m: l.end, kind: R[l.end].kind, f: l.n, row: 2, end: 1, x: F.x1 + T, W: R[l.end].W }; rooms.push(o); F.e1 = o.x + D + OUT; }
  }
  /* the main hall of the building stands across the end of the ground floor: deeper, wider and as high as it needs to be; the corridors above it stop at its wall */
  const mh = pl && pl.main ? R[pl.main] : null; if (mh) { const F = floors[0], top2 = mh.H + .55, by = floors.filter(f => f.n >= 0 && f.n * FLOOR < top2 - .4), o = { id: rooms.length, m: pl.main, kind: mh.kind, f: 0, row: 2, end: 1, big: 1, D: mh.D, W: mh.W, x: Math.max(...by.map(f => f.x1)) + OUT + .16 }; rooms.push(o); for (const f of by) { f.x1 = o.x - OUT - .16; if (f.n) f.shut = 1; } F.e1 = o.x + o.D + OUT; F.big = o.id; }
  const lost = want.filter(k => !rooms.some(o => o.m === k)); if (lost.length && !(down || []).some(k => lost.includes(k))) return makePlan(spec, seed, R, [...(down || []), ...lost]);
  /* centre the house on x = 0 */
  const g0 = floors[0], cx = (Math.min(g0.f0, g0.b0) + Math.max(g0.f1, g0.b1, g0.big != null ? g0.e1 : -1e9)) / 2; for (const o of rooms) o.x -= cx; for (const f of floors) for (const k of ['f0', 'f1', 'b0', 'b1', 'x0', 'x1', 'e1']) if (f[k] != null) f[k] -= cx;
  const turn = rng(seed ^ 0x51ed270b); for (const o of rooms) if (o.kind !== 'stairs' && o.kind !== 'lift' && o.kind !== 'hall' && !o.end && turn() < .5) o.flip = 1;
  let altar = null, lift = 0; if (pl && pl.nave) for (const o of rooms) if (R[o.m].H > FLOOR + .3) { const s = o.big ? 1 : flip ? -1 : 1; altar = { s, id: o.id }; if (o.big) ; else if (s > 0) o.flip = 1; else delete o.flip; lift = R[o.m].H + .55 - FLOOR; }
  const world = h.under ? 'under' : pl && pl.world ? pl.world : pl && pl.high ? 'high' : 'land', P = { seed, style, look, floors, rooms, N, base: !!base, cars, pool: world === 'under' || (pl && pl.shell) ? false : pl ? (spec.pool === true || (spec.pool == null && !!pl.pool)) : h.pool !== false, sport: !!h.sport, site: h.site || r.pick(pl && (pl.tall || pl.sign || pl.nave) ? ['city', 'city', 'sea', 'hills'] : ['sea', 'forest', 'hills']), flat: !!h.flat, r, R, place: pl ? h.place : 'home', pl: pl || {}, shell: pl && pl.shell || '', len, extras: Object.assign({}, h.extras), world, tall, lift, altar, v: v4 ? 4 : v2 ? 2 : 1, form, mark: form ? h.mark : '', minarets: h.minarets | 0, ht: Math.max((N + tall) * FLOOR + lift, mh ? mh.H + .55 : 0) };
  if (way && way.f) { const q = rng(seed ^ 0x1f83d9ab); P.walk = Object.assign({}, way, { f: q.pick(way.f), c: q.pick(way.c), k: way.k && q.pick(way.k), wide: 1 }); }
  if (form) { /* where the yard of this building is, and how far its own form reaches */
    if (wrap || form.pool === 0) P.pool = false; if (!h.site && form.site) P.site = form.site; if (form.heli && P.extras.heli == null) P.extras.heli = true;
    const hw = P.half = Math.max(...floors.filter(f => f.n >= 0).flatMap(f => [-f.x0, f.x1, f.e1 || 0])) + OUT, top = N * FLOOR + .7, gar = rooms.find(o => o.kind === 'garage'), deepB = ZOUT + (N > 1 ? 2.1 : .5); P.side = gar ? (gar.x + gar.W / 2 > 0 ? -1 : 1) : rng(seed ^ 0x2545f491)() < .5 ? 1 : -1;
    if (wrap) { const k = wrap[1], B = Math.max(hw, deepB) + top / k + .4; P.wrap = wrap[0] === 'sq' ? { bx: B, bz: B, h: B * k } : wrap[0] === 'round' ? { bx: (hw + .3) * 1.42 / k, bz: deepB * 1.42 / k, h: wrap[2] } : { bx: hw + k, bz: Math.max(deepB + .3, ZOUT + k), h: wrap[2] }; }
    P.road = Math.max(ZOUT + 19, P.wrap ? P.wrap.bz + 12 : 0);
  }
  const gar1 = rooms.find(o => o.kind === 'garage'); if (v2 && (gar1 || wrap)) { /* four cars stand inside, three on the drive, up to four in the hall of a garage; the rest get a car park of their own beside the house */
    const all = exactly || Math.max(0, h.cars | 0), hall = exactly ? rooms.filter(o => o.kind === 'showroom').length * Math.min(4, Math.max(0, all - 4)) : null; if (hall != null) P.hallCars = hall; const left = all - (hall || 0); P.own = gar1 ? Math.min(7, Math.max(left, cars)) : 0;
    const more = Math.min(wrap ? 6 : 9, left - P.own); if (more > 0 && !(form && form.y) && P.world === 'land') { P.lot = { n: more, w: wrap ? 0 : 9.6 }; if (!form) { P.half = Math.max(...floors.filter(f => f.n >= 0).flatMap(f => [-f.x0, f.x1, f.e1 || 0])) + OUT; P.side = gar1.x + gar1.W / 2 > 0 ? -1 : 1; } }
  }
  if (world === 'land' && !(h.site) && !(form && form.site) && (P.tall || ['restaurant', 'shop', 'gym', 'salon', 'clinic', 'showroom', 'spa', 'school', 'museum', 'library', 'cinema', 'factory', 'storage', 'mall'].includes(h.place)) && rng(seed ^ 0x77a1)() < .6) P.site = 'city';
  if (world === 'high') { P.site = 'city'; P.drop = Math.round(r.range(44, 74)); }
  route(P); return P;
}
/* room numbers -> house numbers. Rooms on the street side are turned round. */
/* how the length of a yacht is shared: open stern, the house, a closed part in front of it on the big ones, the bow */
function shipOf(P, xs, xe) {
  const q = P.extras, rem = Math.max(13, P.len - 3.4 - (xe - xs)), o = rng(P.seed ^ 0x1b873593), pad = q.heli != null ? !!q.heli : P.len > 60 && o() < .8; let bow = Math.max(8.5, Math.min(44, rem * .6)); if (pad) bow = Math.max(18.5, bow); if (q.pool && rem - bow < 15) bow = Math.max(pad ? 18.5 : 8.5, rem - 15);
  const stern = Math.max(q.pool ? 14.5 : q.tub ? 9 : 5.2, Math.min(30, rem - bow)), fwd = Math.max(0, Math.min(66, rem - bow - stern)), pool = q.pool != null ? !!q.pool : stern > 17 && o() < .8, tub = q.tub != null ? !!q.tub : !pool || o() < .5, jets = q.jets != null ? !!q.jets : P.len > 48 && o() < .6;
  P.extras = { heli: pad, copter: q.copter || (pad && o() < .78), pool, tub, jets, slide: !!q.slide }; return { s: xs - stern, e: xe + fwd + bow, stern, bow, fwd };
}
/* the front of the lower decks of a yacht is closed: no window from the corridor there */
export const blind = (P, n, front) => P.shell === 'yacht' && front && n < P.N - 1;
export function place(o, x, y, z = 0) { const Y = o.f * FLOOR + z; if (o.end) return [o.x + y, Y, x - o.W / 2]; if (o.flip) x = o.W - x; return o.row < 0 ? [o.x + x, Y, -ZR - y] : [o.x + o.W - x, Y, ZR + y]; }

/* the floor a room covers: [x0, x1, z0, z1] */
export const area = (o) => o.end ? [o.x, o.x + (o.D || D), -o.W / 2, o.W / 2] : [o.x, o.x + o.W, o.row < 0 ? -ZR - D : ZR, o.row < 0 ? -ZR : ZR + D];

export const WELL = { R: 1.65, P: 3.0, turns: 2.75, eye: 1.62, rc: .98 };
/* The walk up inside a tower and round its balcony (climb.js draws the stair). C: { k, x, z, e: [dx, dz] where the door looks, half: from the middle to the door, top: { y, r, from, to, down } } */
export function climbRoute(C, add, stop) {
  const A0 = -.55, yOf = (f) => Math.max(0, f) / (2 * Math.PI) * WELL.P, [ex, ez] = C.e, X = C.x, Z = C.z, end = WELL.turns * 2 * Math.PI, sx = -ez, sz = ex;
  stop(C.k, {}); const d1 = C.half + 7.5, d2 = C.half + 3.4, d3 = C.half + 1.5, T = C.top;
  add([X + ex * d1 + sx * 2.4, 1.9, Z + ez * d1 + sz * 2.4], [X, T.y * .62, Z], { out: 1, close: 1, cut: 1, slow: 1 }); add([X + ex * d2 + sx * .7, 1.65, Z + ez * d2 + sz * .7], [X, 2.3, Z], { out: 1, close: 1, slow: 2.6 }); add([X + ex * (d3 + .5), 1.6, Z + ez * (d3 + .5)], [X, 1.6, Z], { out: 1, close: 1, slow: 2 });
  const at = (f, r, y) => [X + Math.cos(f) * r, y, Z + Math.sin(f) * r], R = WELL.rc, step = Math.PI / 4, go = (f, o) => { const y = yOf(f) + WELL.eye, g = f + 1.12; add(at(f, R, y), at(g, R * .96, y - .30), Object.assign({ out: 1, well: 1, slow: .72 }, o)); };
  go(A0, { cut: 1 }); for (let f = 0; f <= end + .01; f += step) go(f); { const y = yOf(end) + WELL.eye, f = end + .95; add(at(end + .5, R * .95, y), at(f, R * 2, y + .05), { out: 1, well: 1, slow: .8 }); add(at(f - .08, R * 1.15, y), at(f, R * 2.4, y), { out: 1, well: 1, slow: 1.2 }); }
  const y = T.y + WELL.eye; T.at.forEach(([a, l, dn], i) => { for (const k of [-1, 1]) { const q = l == null ? a + k * .16 : l, p = a + k * (l == null ? .16 : .06); add(at(p, T.r, y), [at(p, T.r, 0)[0] + Math.cos(q) * 9, y - dn - (k > 0 ? .5 : 0), at(p, T.r, 0)[2] + Math.sin(q) * 9], { out: 1, close: 1, slow: k < 0 ? 1.1 : 1.6, hold: k > 0 ? 2.2 : 0, ...(i || k > 0 ? {} : { cut: 1 }) }); } });
}
/* which tower of a holy place can be climbed; s: the side of the garden the visitor comes from */
function climbOf(P, hallX) {
  if (P.form && P.form.climb) { const c = P.form.climb, x = P.side * (P.half + 1.8 + P.form.y / 2), z = 2, side = P.side; return () => ({ k: 'lookout', x, z, e: [0, 1], half: c.half, wall: 'concrete', top: { y: c.h, r: c.r, at: [[Math.PI / 2, null, .9], [side > 0 ? Math.PI - .5 : .5, null, 2], [side > 0 ? Math.PI + Math.atan2(z, x) : -Math.atan2(z, -x), null, 3.4]] } }); }
  const f = P.floors.find(q => q.n === 0), A = P.altar && P.rooms[P.altar.id]; if (!A) return null; const n = place(A, A.W / 2, (A.D || D) / 2), to = (x, z) => Math.atan2(n[2] - z, n[0] - x);
  if (P.place === 'mosque') return (s) => { const e = P.minarets === 1 ? -1 : -s, x = e < 0 ? f.x0 - OUT - 1.9 : (f.big != null ? f.e1 : f.x1 + OUT) + 1.9, z = 2.2, mh = rng(P.seed ^ 0x3d21)() * 4 + 18; let a = to(x, z); if (e > 0 && a < 0) a += 2 * Math.PI; return { k: 'minaret', x, z, e: [e, 0], half: 1.15, mh, wall: 'brickw', top: { y: mh - 2.2, r: .87, at: [[e > 0 ? .35 : Math.PI - .35, null, .7], [Math.PI / 2, null, 1.2], [a, null, 3.6]] } }; };
  if (P.place === 'church') return () => { const orth = A.m === 'nave2', x = hallX, z = ZOUT + 2.2; const a = to(x, z), g = a < -Math.PI / 2 ? 1 : -1, T = Math.PI; /* front, one side, and the roof of the church from the back arch */ return { k: 'tower', x, z, e: [0, 1], half: 2.25, wall: orth ? 'brickw' : 'concrete', top: { y: orth ? 11.6 : 15.2, r: 1.25, at: [[T / 2, null, .8], [g > 0 ? T : 0, null, 1], [g > 0 ? T * 1.5 : -T / 2, g > 0 ? a + 2 * T : a, 2.2]] } }; };
  return null;
}
function route(P) {
  const R = P.R, W = [], S = [], rooms = P.rooms; let lastX = 0, lastF = 0;
  const add = (p, l, o) => W.push(Object.assign({ p, l }, o || {})), stop = (k, o) => S.push(Object.assign({ k, at: W.length }, o || {}));
  const g = P.floors[0], top = P.floors.filter(f => f.n === P.N - 1)[0], wid = P.wrap ? 2 * P.wrap.bx : Math.max(g.f1, g.b1, g.big != null ? g.e1 : -1e9) - Math.min(g.f0, g.b0), ht = P.wrap ? P.wrap.h : P.N * FLOOR + P.lift, HT = P.ht, FZ = P.wrap ? P.wrap.bz : ZOUT;
  const byKind = (k, f) => rooms.filter(o => o.kind === k && (f == null || o.f === f));
  /* 1. once around the whole house, coming down */
  const xs = Math.min(...P.floors.map(f => f.x0)), xe = Math.max(...P.floors.map(f => f.e1 || f.x1)), hull = P.hull = P.shell ? { yacht: P.shell === 'yacht' ? shipOf(P, xs, xe) : 0, sub: { s: xs - Math.max(12, Math.min(44, P.len - (xe - xs) - 4.6)), e: xe + 4.6 }, station: { s: xs - 24, e: xe + 1.5 } }[P.shell] : null, cx = hull ? hull.cx = (hull.s + hull.e) / 2 : 0, grand = P.pl && (P.pl.dome ? 6 : P.pl.towers ? 9 : P.pl.nave ? 17 : P.pl.chimney || P.pl.pitch ? 3 : 0) + (P.form && P.form.g || 0) + (P.wrap ? P.wrap.h * .45 : 0) || 0, big = P.tall * 3.1 + grand + (P.world === 'high' ? 11 : 0), yd = P.form && !P.wrap && P.form.y || (P.lot ? P.lot.w : 0), sg = P.form || P.lot ? -P.side : 1, lawn = P.form && !yd && !P.wrap ? 1 : 0 /* something big stands in front of the house: step back and look at it too */, a = (hull ? (hull.e - hull.s) / 2 + 15 : wid / 2 + 11.5 + P.N + big + Math.max(0, yd - 7)), b = FZ + 12.5 + P.N + big + Math.max(0, Math.min(9, (wid + yd) / 1.5 - 17)) * (P.form || P.lot ? 1 : 0) + (P.form && P.form.over ? 7 : 0) + lawn * 4.5 + (hull ? { yacht: 25 * Math.max(.66, Math.min(1.9, (hull.e - hull.s) / 66)), sub: 13 * Math.max(1, Math.min(1.7, (hull.e - hull.s) / 52)), station: 17 }[P.shell] : 0), n = 11, mid = [-sg * (yd * .36 + lawn * 2.6), ht * .42, lawn * 4];
  const nose = P.shell === 'sub' || P.shell === 'station' ? rooms.find(o => o.end && o.f === 0) : null, inRoom = P.cars ? byKind('garage', 0)[0] : nose || byKind('hall', 0)[0] || byKind('lobby', 0)[0] || rooms[0], ro = R[inRoom.m], lob = inRoom.kind === 'lobby', dIn = lob ? 5.8 : 2.3, slot = ro.slots ? ro.slots[Math.min(ro.slots.length - 1, 0)] : null;
  const gate = P.cars ? place(inRoom, ro.p[0][0], D) : P.shell ? [0, 0, 0] : place(inRoom, dIn, D), gx = gate[0]; if (P.wrap) P.gateX = gx;
  const doors = P.v >= 4 && !P.cars && g.big != null && R[rooms[g.big].m].pin ? rooms[g.big] : null, xD = doors ? doors.x + doors.D + OUT : 0; if (doors) P.far = xD;
  const a0 = .62, turn = 2 * Math.PI - .62 + Math.atan2(gx, b) * -0; stop('approach');
  if (P.v >= 4 && !P.shell && P.world !== 'high') arrive(); else if (P.shell || P.tall || P.world === 'high') { /* ships come to their stern or nose; towers are circled lower, so their height is felt */
    const A0 = P.shell === 'yacht' ? .9 : nose ? 2.3 : .62, A1 = P.shell === 'yacht' ? 4.712 : nose ? 7.854 : 2 * Math.PI, hi = P.shell ? HT + 7 : P.world === 'high' ? 11 : HT * .62 + 4, endY = P.shell === 'yacht' ? 4.2 : 2.4, mY = P.world === 'high' ? -1 : HT * .45, m = P.shell ? 14 : n, K = P.shell ? .86 : 1;
    for (let i = 0; i < m; i++) { const t = i / (m - 1), an = A0 + (A1 - A0) * t, e = Math.pow(t, 1.6), up = P.world === 'high' ? -9 * Math.pow(1 - t, 3) * 2 : 0, k = (1 - .08 * Math.sin(Math.PI * t)) * K, zz = Math.cos(an) * b * k; add([cx * (hull ? 1 : 0) + Math.sin(an) * a * k + gx * .6 * e, (hi + up) * (1 - e) + endY * e, zz], [(hull ? cx * (1 - e * .8) + Math.sin(an) * a * .25 * (1 - e) : 0) + gx * .7 * e, mY * (1 - e) + 1.9 * e, 0], { out: 1, slow: P.shell ? .5 : .6 }); }
  } else for (let i = 0; i < n; i++) { const t = i / (n - 1), an = a0 + turn * t, e = Math.pow(t, 1.5), y = (P.form ? Math.max(ht * .72 + 3.2 + grand * .55, P.wrap ? 0 : ht + 2.7) : grand ? ht * .72 + 3.2 : ht + (P.pl.g ? 2.7 : 5.2)) * (1 - e) + 2.4 * e, k = 1 - .10 * Math.sin(Math.PI * t); add([sg * Math.sin(an) * a * k + gx * .6 * e, y, Math.cos(an) * b * k], [mid[0] * (1 - e) + gx * .7 * e, (mid[1] + grand * .28) * (1 - e) + 1.9 * e, mid[2] * (1 - e)], { out: 1, slow: .62 }); }
  if (doors) {
    const o = doors, L = R[o.m].pin; stop('entrance', { room: o.id }); add([xD + 8, 1.9, .5], [xD, 3.4, 0], { out: 1, slow: .9, room: o.id }); add([xD + 2, 1.66, 0], [xD - 12, 3.4, 0], { out: 1, slow: 1.1, room: o.id });
    stop(o.kind, { room: o.id }); for (const w of L) add(place(o, w[0], w[1], w[5] || EYE), place(o, w[2], w[3], w[4]), { room: o.id, slow: 1.15 }); lastX = o.x - .5;
  } else if (P.cars) {
    stop('garage', { room: inRoom.id }); add([gx, 1.75, ZOUT + 5.5], [gx, 1.35, 0], { out: 1, open: 'garage' });
    /* the cars are shown whole: first from the drive, one after the other, then from the back of the garage */
    const s = ro.slots, car = (i, h) => { const c = place(inRoom, s[i][0], s[i][1]); return [c[0], h == null ? .72 : h, c[2]]; }, many = s.length > 1, dirX = many ? Math.sign(car(1)[0] - car(0)[0]) : 1, q = (ro.o[0][0] + ro.o[0][1]) / 2;
    if (many) { add([gx + dirX * .5, 1.72, ZOUT + 2.5], car(0), { out: 1, slow: 1.25 }); add([gx - dirX * .5, 1.70, ZOUT + 1.9], car(1), { out: 1, slow: 1.25 }); } else add([gx + .9, 1.72, ZOUT + 2.6], car(0), { out: 1, slow: 1.25 });
    const mid = many ? (s[0][0] + s[1][0]) / 2 : s[0][0] > 2 ? .95 : s[0][0] + 1.5 < ro.W - .7 ? s[0][0] + 1.5 : .95; add(place(inRoom, mid, D - .4, 1.62), place(inRoom, many && s[2] ? s[2][0] : mid, many && s[2] ? 2.6 : 0, 1.0), { room: inRoom.id });
    add(place(inRoom, mid, 3.0, EYE), place(inRoom, many && s[2] ? s[2][0] : q, many && s[2] ? 1.4 : 0, 1.05), { room: inRoom.id }); add(place(inRoom, mid, .85, 1.64), s[2] ? car(s.length - 1, .5) : place(inRoom, q, .2, 1.2), { room: inRoom.id, slow: 1.2 }); add(place(inRoom, q, .75, EYE), place(inRoom, q, -3, 1.45), { room: inRoom.id }); lastX = place(inRoom, q, 0)[0];
  } else if (P.shell === 'yacht') {
    /* over the stern deck and in through the glass doors at the end of the corridor */
    const x = g.x0; stop('deck', {}); add([x - Math.max(10, P.hull.stern - 1.5), 3.1, 2.6], [x - 5, .9, -1.5], { out: 1, slow: .9 }); add([x - 9, 1.9, 2.4], [x, 1.2, -1.2], { out: 1, slow: 1.1 }); add([x - 2.6, 1.66, .25], [x + 5, 1.45, 0], { out: 1, slow: 1.1 }); add([x + .9, EYE, 0], [x + 8, 1.45, 0], { hall: 0 }); lastX = x + .9; P.stern = 1;
  } else if (nose) {
    /* in through the big window at the head, over the desks, a look ahead, then down the corridor */
    const o = nose, c = o.W / 2, q = (x, y, z = EYE) => place(o, x, y, z); stop(o.kind, { room: o.id }); add([o.x + D + 7.5, 2.1, .4], [o.x, 1.4, 0], { out: 1, slow: .8 }); add([o.x + D + 1.3, 1.86, .1], [o.x, 1.4, 0], { out: 1, slow: 1.1, room: o.id });
    add(q(c, D - 1.2, 1.78), q(c - .4, 0, 1.3), { room: o.id, slow: 1.1 }); add(q(c + 1.3, 3.0), q(c - 5.6, 2.2, 1.15), { room: o.id, slow: 1.2 }); add(q(c + .9, 1.8), q(c - 3.5, D + 3, 1.3), { room: o.id, slow: 1.2 }); add(q(c, 1.2), q(c + 1.2, D + 6, 1.45), { room: o.id, slow: 1.3 }); add(q(c - .5, 1.3), q(c + 5.5, 3.2, 1.2), { room: o.id, slow: 1.2 }); add(q(c, .9), q(c, -4, 1.45), { room: o.id }); lastX = o.x - .5; P.nose = o.id;
  } else if (lob) {
    const o = inRoom, q = (x, y, z = EYE) => place(o, x, y, z), w = R[o.m].w[0], n2 = w[4], pw = (w[1] - w[0]) / n2, i = Math.floor((dIn - w[0]) / pw); o.exit = { i, x: w[0] + pw * (i + .5), pw, n: n2 };
    stop('entrance', { room: o.id }); add([gx, 1.72, ZOUT + 4.6], [gx, 1.6, 0], { out: 1, slow: .9 }); stop('lobby', { room: o.id }); add(q(5.84, D + .1), q(7.0, 2.6, 1.3), { room: o.id }); add(q(5.55, 4.5), q(8.7, 3.0, 1.45), { room: o.id, slow: 1.2 }); add(q(4.75, 2.75), q(8.7, 3.2, 1.4), { room: o.id, slow: 1.1 }); add(q(4.5, 2.3), q(1.6, 4.5, .8), { room: o.id, slow: 1.2 }); add(q(3.0, 1.5), q(2.5, -3, 1.45), { room: o.id }); add(q(2.5, .6), q(2.5, -3, 1.45), { room: o.id }); lastX = q(2.5, 0)[0];
  } else {
    stop('entrance', { room: inRoom.id }); add([gx, 1.72, ZOUT + 4.2], [gx, 1.5, 0], { out: 1, open: 'door' }); add(place(inRoom, 2.3, D + .1, EYE), place(inRoom, 2.3, -3, 1.45), { room: inRoom.id }); add(place(inRoom, 2.3, 3.0, EYE), place(inRoom, 2.5, -3, 1.45), { room: inRoom.id }); add(place(inRoom, 2.3, .6, EYE), place(inRoom, 2.3, -3, 1.45), { room: inRoom.id }); lastX = place(inRoom, 2.3, 0)[0];
  }
  /* along the hall from x0 to x1 */
  const hall = (x1, f, next) => { const y = f * FLOOR + EYE, d = x1 - lastX, s = Math.sign(d) || 1; if (Math.abs(d) > 2.3) { add([lastX + s * Math.min(.75, Math.abs(d) * .3), y, 0], [lastX + s * 6, y - .1, 0], { hall: f }); if (Math.abs(d) > 5) add([(lastX + x1) / 2, y, 0], [x1 + s * 2.5, y - .12, 0], { hall: f }); add([x1 - s * .75, y, 0], [x1 + s * .8, y - .12, next * 2.2], { hall: f }); } else add([(lastX + x1) / 2, y, 0], [x1, y - .12, next * 4], { hall: f }); lastX = x1; };
  const visit = (o, key) => { const q = R[o.m], p = q.p; if (!p.length) return; const e = place(o, p[0][0], 0); hall(o.end ? e[0] - .5 : e[0], o.f, o.end ? 0 : o.row); stop(key, { room: o.id }); p.forEach((w, i) => { if (i === 0) { add(place(o, w[0], -.35, EYE), place(o, w[2], w[3], w[4]), { room: o.id }); return; } const end = i === p.length - 1, low = (o.kind === 'bath' && i > 0 && !end) ? 1.45 : EYE; add(place(o, w[0], w[1], w[5] || low), place(o, w[2], w[3], w[4]), { room: o.id, slow: end ? 1 : 1.15 }); }); lastX = place(o, p[p.length - 1][0], 0)[0] - (o.end ? .5 : 0); };
  const climb = (f, dir) => { const A = rooms.find(o => o.kind === 'lift' && o.f === (dir > 0 ? f : f + 1)), B = A && rooms.find(o => o.kind === 'lift' && o.f === (dir > 0 ? f + 1 : f)); if (A && B) { hall(place(A, 2.5, 0)[0], A.f, A.row); stop('lift', { room: A.id, f }); const q = (o, x, y, l, e) => add(place(o, x, y, EYE), place(o, ...l), Object.assign({ room: o.id, slow: 1.2 }, e)); q(A, 2.5, .2, [2.3, 3.6, 1.45]); q(A, 2.4, 1.3, [.6, 2.0, 1.45]); q(A, 1.35, 1.72, [-.8, 1.72, 1.5]); q(A, .92, 1.72, [3.4, 1.8, 1.5]); q(B, .92, 1.72, [3.4, 1.8, 1.5], { cut: 1 }); q(B, 2.35, 1.5, [3.0, -1.5, 1.45]); q(B, 2.5, .25, [2.5, -4, 1.45]); lastX = place(B, 2.5, 0)[0]; return; } const s = rooms.filter(o => o.kind === 'stairs' && o.f === f)[0]; /* the flight between f and f+1 */ const pts = [[.74, .25, 0, [.8, 4.6, 1.5]], [.74, 1.2, .02, [.8, 5.2, 2.2]], [.74, 3.4, 1.18, [1.1, 6.0, 2.9]], [.95, 4.85, 1.65, [2.4, 5.6, 3.1]], [2.45, 4.9, 1.65, [2.7, 2.0, 3.3]], [2.66, 3.3, 2.13, [2.7, 0, 4.3]], [2.66, 1.25, 3.28, [2.7, -2.5, 4.75]], [2.66, .25, 3.3, [2.5, -4, 4.8]]];
    const down = [[2.66, .25, 3.3, [2.6, 4.2, 3.9]], [2.66, 1.25, 3.28, [2.6, 4.6, 2.9]], [2.66, 3.3, 2.13, [2.5, 6.0, 2.5]], [2.45, 4.85, 1.65, [1.2, 5.4, 2.6]], [.95, 4.9, 1.65, [.7, 2.0, 1.7]], [.74, 3.4, 1.18, [.7, 0, 1.3]], [.74, 1.25, .05, [.8, -2.5, 1.4]], [.74, .25, 0, [1, -4, 1.45]]];
    const Q = dir > 0 ? pts : down, e = place(s, Q[0][0], 0); hall(e[0], dir > 0 ? f : f + 1, s.row); stop(dir > 0 ? 'stairs' : 'down', { room: s.id, f }); for (const q of Q) add(place(s, q[0], q[1], q[2] + EYE), place(s, ...q[3]), { room: s.id, slow: 1.25 }); lastX = place(s, Q[Q.length - 1][0], 0)[0]; };
  /* 2. every room, floor by floor, nearest next */
  const key = (o, c) => o.kind === 'bed' ? (c.bed++ === 0 ? 'master' : 'bedroom') : o.kind; const count = { bed: 0 };
  let out = null; const seenRooms = new Set([inRoom.m]);
  const tour = (f, lastOut) => { let L = rooms.filter(o => o.f === f && !['stairs', 'lift', 'garage', 'hall'].includes(o.kind) && o !== inRoom && o !== doors && !(doors && o.kind === 'lobby')); const order = []; /* one look at every room is enough: the second bathroom is passed by */ const once = (o) => { const k = P.v >= 2 ? o.kind === 'bath' ? 'bath' : o.m : o.id + '!'; if (seenRooms.has(k)) return false; seenRooms.add(k); return true; }; if (lastOut) { const c = L.filter(o => o.row < 0 && R[o.m].w.some(w => w[2] < .05 && !w[5])); out = c.sort((a, b) => (a.kind === 'living' || a.kind === 'bed' ? 0 : 1) - (b.kind === 'living' || b.kind === 'bed' ? 0 : 1) || (P.v >= 2 ? seenRooms.has(a.m) - seenRooms.has(b.m) : 0))[0]; L = L.filter(o => o !== out); once(out); } L = L.filter(once); let x = lastX; if (f === 0 && P.N > 1) { const i = L.findIndex(o => o.kind === 'living'); if (i >= 0 && !P.pl.g) { order.push(L[i]); x = L[i].x + L[i].W / 2; L.splice(i, 1); } } const mx = (o) => o.end ? o.x + 1 : o.x + o.W / 2; while (L.length) { L.sort((a, b) => Math.abs(mx(a) - x) - Math.abs(mx(b) - x)); const o = L.shift(); order.push(o); x = mx(o); } for (const o of order) visit(o, key(o, count)); };
  if (P.cars && !P.pl.g) { /* a look at the entrance on the way */ const o = byKind('hall', 0)[0], x = place(o, 2.3, 0)[0]; hall(x, 0, 1); stop('entrance', { room: o.id }); add([x, EYE, -.35], place(o, 2.3, 5, 1.35), { hall: 0, slow: 1.2 }); add([x + (x > 0 ? -.5 : .5), EYE, 0], [x + (x > 0 ? -5 : 5), EYE, 0], { hall: 0 }); lastX = x; }
  tour(0, P.N === 1);
  const deep = -Math.min(...P.floors.map(f => f.n)); for (let d = 1; d <= deep; d++) { climb(-d, -1); tour(-d); } for (let d = deep; d > 0; d--) climb(-d, 1);
  for (let f = 1; f < P.N; f++) { climb(f - 1, 1); tour(f, f === P.N - 1); }
  /* 3. out through the glass, over the garden and up */
  const q = R[out.m], w = q.w.filter(w => w[2] < .05 && !w[5])[0], nP = w[4] || Math.max(1, Math.round((w[1] - w[0]) / 1.5)), pw = (w[1] - w[0]) / nP; visitOut();
  function visitOut() {
    const p = q.p, e = place(out, p[0][0], 0); hall(e[0], out.f, -1); stop(key(out, count), { room: out.id }); let best = 0, bd = 9; const inner = p.slice(1, -1), lp = inner[inner.length - 1]; for (let i = 0; i < nP; i++) { const c = w[0] + pw * (i + .5), d = Math.abs(c - lp[0]) + (clear(out.m, c) ? 0 : 3); if (d < bd) { bd = d; best = i; } }
    const c = w[0] + pw * (best + .5); out.exit = { i: best, x: c, pw, n: nP }; P.exit = { room: out.id, x: place(out, c, D)[0], f: out.f };
    inner.forEach((v, i) => add(i ? place(out, v[0], v[1], EYE) : place(out, v[0], v[1], EYE), place(out, v[2], v[3], v[4]), { room: out.id, slow: 1.15 })); W.splice(W.length - inner.length, 0, { p: place(out, p[0][0], -.35, EYE), l: place(out, p[0][2], p[0][3], p[0][4]), room: out.id }); S[S.length - 1].at = W.length - inner.length - 1;
    add(place(out, c, D - .75, EYE), place(out, c, D + 9, 1.3), { room: out.id }); stop(out.f ? 'balcony' : 'terrace', {}); const X = place(out, c, 0)[0], y = out.f * FLOOR; add([X, y + EYE, -ZOUT - .85], [X * .6, y + .6, -ZOUT - 16], { out: 1, room: out.id, slow: 1.2 });
    if (P.shell) { /* away from the ship: along its side, then up */
      const d = X > 0 ? -1 : 1, mx = cx; stop({ yacht: 'sea', sub: 'deep', station: 'space' }[P.shell], {}); add([X + d * 4, y + 2.4, -ZOUT - 9], [X - d * 3, y + .6, -ZOUT * .6], { out: 1, slow: .8 }); add([mx * .5 + X * .4 + d * a * .42, HT * .8, -b * .96], [mx * .4 - d * 4, HT * .4, 0], { out: 1, slow: .7 });
      stop('finale', {}); add([mx + d * a * .80, HT + 3.5, -b * 1.02], [mx, HT * .3, 0], { out: 1, slow: .6 }); add([mx + d * a * .98, HT + 10, -b * .66], [mx, 0, 0], { out: 1, slow: .6 }); P.poolX = 0; return;
    }
    const px = P.poolX = P.pool ? Math.max(g.b0 + 5, Math.min(g.b1 - 5, (g.b0 + g.b1) / 2)) : (g.b0 + g.b1) / 2; const s = X > px ? 1 : -1;
    if (out.f) { add([X + s * 1.2, y + 3.0, -ZOUT - 6], [px, .2, -ZOUT - 10], { out: 1, slow: .8 }); stop(P.pool ? 'terrace' : 'garden', {}); }
    if (P.wrap) { add([px + s * 9.5, 2.6, -FZ - 9], [px - s * 2, 2.4, -FZ + 3], { out: 1, slow: .8, cut: 1 }); add([px + s * 1, 2.4, -FZ - 15], [px, ht * .3, 0], { out: 1, slow: .8 }); } else { add([px + s * 9.5, 2.5, -ZOUT - 13], [px - s * 2, .8, -ZOUT - 3], { out: 1, slow: .8 }); add([px + s * 1, 2.2, -ZOUT - 17.5], [px, 2.0, 0], { out: 1, slow: .8 }); }
    if (P.pl.pitch) { const Zc = -ZOUT - 42; stop('pitch', {}); add([6, 3.4, Zc + 24], [-6, 1.6, Zc - 20], { out: 1, slow: .75 }); add([-10, 4.6, Zc + 8], [22, 3, Zc - 20], { out: 1, slow: .8 }); stop('finale', {}); add([-25, 12, Zc + 20], [4, 0, Zc - 4], { out: 1, slow: .6 }); add([22, 21, Zc + 33], [0, 0, Zc], { out: 1, slow: .6 }); return; }
    const hr = byKind('hall', 0)[0], lr = byKind('lobby', 0)[0], way = climbOf(P, hr ? place(hr, 2.3, 0)[0] : lr ? place(lr, 4.4, 0)[0] : 0); if (way) climbRoute(P.climb = way(s), add, stop); const cut = P.climb ? { cut: 1 } : {}; stop('finale', {}); if (P.tall) { add([-s * a * .66, HT * .45 + 3, -b * 1.05], [0, HT * .42, 0], { out: 1, slow: .6 }); add([-s * a * .42, HT * .86 + 4, -b * 1.42], [0, HT * .46, 0], { out: 1, slow: .6 }); return; } const fa = P.pl.nave ? .8 : 1; add([-s * a * .62 * fa, ht * .6 + 3.5, -b * 1.02 * fa], [0, ht * .4, 0], { out: 1, slow: .62, ...cut }); add([-s * a * .35, ht + 8, -b * 1.38 * fa], [0, ht * (P.pl.nave ? .8 : .35), 0], { out: 1, slow: .62 });
  }
  /* since v 4: how the visitor comes. Every seed has its own beginning: round the house, down from the sky, along the street, up the front wall, or past the whole front */
  function arrive() {
    const q = rng(P.seed ^ 0x6b8b4567), how = q.pick(['round', 'sky', 'street', 'wall', 'past']), s = P.form || P.lot ? sg : q() < .5 ? 1 : -1, th = doors ? Math.PI / 2 : 0, top3 = Math.max(ht, P.tall ? HT : 0) + grand * .6, mY = top3 * .42, tx = doors ? xD : gx * .7, ex = doors ? 0 : gx * .6, TAU = 2 * Math.PI; P.how = how;
    const put = (an, k, y, e, l, slow) => { const t = th + s * an; add([Math.sin(t) * a * k + ex * e, y, Math.cos(t) * b * k], l || [mid[0] * (1 - e) + tx * e, mY * (1 - e) + 2 * e, mid[2] * (1 - e)], { out: 1, slow: slow || .62 }); };
    if (how === 'round') for (let i = 0; i < 11; i++) { const t = i / 10, e = Math.pow(t, 1.5); put(.62 + (TAU - .62) * t, 1 - .10 * Math.sin(Math.PI * t), (top3 * .8 + 4.5) * (1 - e) + 2.4 * e, e); }
    else if (how === 'sky') for (let i = 0; i < 8; i++) { const t = i / 7, e = Math.pow(t, 1.4); put(3.0 * (1 - t), 1.06 - .06 * t, (top3 * 1.15 + 15) * (1 - e) + 2.4 * e, e * e); }
    else if (how === 'street') { put(-.5, 1.06, 1.8, .1, [mid[0], top3 * .5, 0], .8); put(-.16, 1.0, 2.4, .3, [tx * .5, top3 * .55, 0], .8); for (const [an, k, y] of [[.7, 1.0, .55], [1.8, .95, 1], [3.1, .93, 1.05], [4.4, .95, .7], [5.5, 1.0, .35]]) put(an, k, top3 * y + 3.5, Math.max(0, (an - 4) / 3)); put(TAU, 1, 2.4, 1); }
    else if (how === 'wall') { put(-.14, .84, 1.5, .8, [tx, top3 * .92, 0], .9); put(-.12, .90, top3 * .55 + 1, .5, [tx * .6, top3 * .7, 0], .8); put(-.05, 1.0, top3 + 9, .2); for (const [an, k, y] of [[.9, 1.0, 1], [1.9, .97, .72], [2.7, .96, .5]]) put(an, k, top3 * y + 5, 0); put(1.3, 1.02, top3 * .35 + 3, .3); put(.35, 1.0, 3, .8); put(0, 1, 2.4, 1); }
    else { const [nx, nz] = doors ? [1, 0] : [0, 1], A = doors ? b : a, N2 = (doors ? a : b) * .97; for (const [u, y] of [[-1.05, .32], [-.45, .42], [.2, .5], [.85, .6]]) { const v = u * s * A; add([nx * N2 + (nz ? v : 0), top3 * y + 2.2, nz * N2 + (nx ? -v : 0)], [nz ? v * .55 : 0, mY, nx ? -v * .55 : 0], { out: 1, slow: .7 }); } for (const [an, k, y] of [[1.55, 1.0, .8], [2.7, .94, 1], [3.9, .94, .9], [5.1, .98, .5]]) put(an, k, top3 * y + 4, Math.max(0, (an - 4) / 3)); put(TAU, 1, 2.4, 1); }
  }
  function clear(m, x) { const B = { rest1: [[0, 4.3], [5.2, 11]], desks: [[0, 5.2], [9, 11]], gallery: [[0, 4.6], [5.8, 11]], throne: [[0, 4.7], [5.8, 7.2], [8.4, 13]], living1: [[1, 4.6]], living2: [[0, 1.5]], living3: [[4.4, 7]], bed1: [[3.4, 7]], bed3: [[0, 9]], kitchen1: [[4.9, 7]], bed2: [[0, 1.6], [4.3, 6]], bed4: [[0, 1.6], [4.8, 6]] }[m] || []; return !B.some(b => x > b[0] && x < b[1]); }
  /* how long each step takes: by distance, calmer where there is something to see */
  let t = 0; W.forEach((q, i) => { if (q.cut) t += 1.3; else if (q.hold) t += q.hold; else if (i) { const p = W[i - 1], d = Math.hypot(q.p[0] - p.p[0], q.p[1] - p.p[1], q.p[2] - p.p[2]), y0 = Math.atan2(p.l[0] - p.p[0], p.l[2] - p.p[2]), y1 = Math.atan2(q.l[0] - q.p[0], q.l[2] - q.p[2]); let dy = Math.abs(y1 - y0); if (dy > Math.PI) dy = 2 * Math.PI - dy; t += Math.max(d / (q.out && p.out ? 5.2 : 1.55), dy / 1.05, .25) * ((q.slow || 1) + (p.slow || 1)) / 2; } q.t = t; });
  P.way = W; P.stops = S; P.total = t;
}
