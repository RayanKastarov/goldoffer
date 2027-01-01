/* Draws up a house from what the customer described. No drawing here, only numbers: which rooms, where they stand,
   and the walk through all of them. The same seed always gives the same house; another seed gives another one. */
export const D = 6.2, HALL = 1.3, T = .16, OUT = .28, FLOOR = 3.3, EYE = 1.56;
export const ZR = HALL + T, ZOUT = ZR + D + OUT;
export function rng(seed) { let a = (seed >>> 0) || 1; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.pick = (l) => l[Math.floor(f() * l.length) % l.length]; f.mix = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; f.range = (a, b) => a + (b - a) * f(); return f; }
export function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const KINDS = { bed: ['bed1', 'bed2', 'bed3', 'bed4'], living: ['living1', 'living2', 'living3'], kitchen: ['kitchen1', 'kitchen2', 'kitchen3'], bath: ['bath1', 'bath2'] };
/* which furniture sets suit which kind of house best (they are tried first) */
const LIKE = { modern: ['living1', 'kitchen1', 'bed1'], dark: ['living3', 'kitchen3', 'bed4'], classic: ['living2', 'kitchen2', 'bed2'], med: ['living2', 'kitchen2', 'bed3'], chalet: ['living2', 'kitchen1', 'bed3'], farm: ['living1', 'kitchen2', 'bed3'], loft: ['living3', 'kitchen3', 'bed4'] };
const LOOKS = { modern: ['modern', 'warm', 'scandi'], dark: ['dark', 'loft'], classic: ['classic', 'warm'], med: ['med'], chalet: ['chalet'], farm: ['scandi', 'warm'], loft: ['loft', 'dark'] };
export const STYLES = Object.keys(LOOKS);

export function makePlan(spec, seed, R, down) {
  const r = rng(seed), h = Object.assign({ floors: 2, cars: 1, pool: true, want: [] }, spec || {});
  const style = STYLES.includes(h.style) ? h.style : r.pick(['modern', 'modern', 'dark', 'classic', 'med', 'farm', 'loft']);
  const N = Math.min(6, Math.max(1, h.floors | 0)), cars = h.flat ? 0 : Math.min(4, Math.max(0, h.cars | 0));
  const look = r.pick(LOOKS[style]), used = new Set(), flip = r() < .5;
  const take = (kind) => { const L = KINDS[kind]; if (!L) return kind; const first = (LIKE[style] || []).find(k => L.includes(k) && !used.has(k)); let k = first && r() < .62 ? first : null; if (!k) { const free = L.filter(x => !used.has(x)); k = r.pick(free.length ? free : L); } used.add(k); return k; };
  const have = (k) => R[k];
  /* what goes where */
  const want = [...new Set(h.want || [])].filter(have), levels = [], all = want.filter(k => k !== 'bunker' && k !== 'dining'), low = new Set(down || []);
  all.slice(N > 1 ? (N - 1) * 2 + 1 : 9).forEach(k => low.add(k)); const rest = all.filter(k => !low.has(k));
  const base = h.bunker || want.includes('bunker');
  const g = { back: [take('living'), take('kitchen')], front: [], n: 0 };
  if (want.includes('dining') || (N > 1 && r() < .4)) g.back.push('dining');
  for (const k of low) g.back.push(k);
  if (r() < .5) g.back = r.mix(g.back);
  if (cars) g.front.push('garage' + cars);
  g.front.push('hall'); if (N > 1 || base) g.front.push('stairs'); g.front.push('bath2');
  if (N === 1) { /* one floor: bedrooms live here too */ (cars ? g.back : g.front).push(take('bed')); if (rest.length) g.front.push(rest.shift()); if (rest.length) g.back.push(rest.shift()); }
  levels.push(g);
  const extra = r.mix(['office', 'library', 'gym', 'games', 'cinema', 'kids', 'music', 'lounge'].filter(k => have(k) && !rest.includes(k)));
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
  /* the walk leaves through a glass wall on the top floor: there must be one */
  const last = levels[levels.length - 1], glassy = (k) => R[k].w.some(w => w[2] < .05 && !w[5]);
  if (!last.back.some(glassy)) { const k = ['bed1', 'bed2', 'bed4'].find(x => !used.has(x)) || 'bed1', i = last.back.findIndex(x => /^bed/.test(x)); if (i >= 0) last.back[i] = k; else last.back.push(k); }
  if (base) { const b = { back: ['bunker'], front: ['stairs'], n: -1 }; const c = line.indexOf('cinema'); if (c >= 0 && want.includes('cinema')) { b.back.push('cinema'); line.splice(c, 1); } levels.push(b); }
  /* placing: the staircase keeps one x on every floor */
  const rooms = [], floors = []; let sx = null; const W = (k) => R[k === 'stairs' ? 'stairs0' : k].W;
  const top = N - 1;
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
    const put = (k, x, row) => { let m = k; if (k === 'stairs') { m = l.n === top && !(N === 1 && base) ? 'stairs2' : l.n === (base ? -1 : 0) ? 'stairs0' : 'stairs1'; if (N === 1 && base && l.n === 0) m = 'stairs2'; if (sx === null) sx = x; } const o = { id: rooms.length, m, kind: R[m].kind, f: l.n, row, x, W: R[m].W }; rooms.push(o); return x + o.W + .28; };
    const f0 = fx, b0 = bx; for (const k of front) fx = put(k, fx, 1); for (const k of back) bx = put(k, bx, -1);
    floors.push({ n: l.n, y: l.n * FLOOR, f0, f1: fx - .28, b0, b1: bx - .28, x0: Math.min(f0, b0), x1: Math.max(fx, bx) - .28 });
  }
  const lost = want.filter(k => !rooms.some(o => o.m === k)); if (lost.length && !(down || []).some(k => lost.includes(k))) return makePlan(spec, seed, R, [...(down || []), ...lost]);
  /* centre the house on x = 0 */
  const g0 = floors[0], cx = (Math.min(g0.f0, g0.b0) + Math.max(g0.f1, g0.b1)) / 2; for (const o of rooms) o.x -= cx; for (const f of floors) for (const k of ['f0', 'f1', 'b0', 'b1', 'x0', 'x1']) f[k] -= cx;
  const turn = rng(seed ^ 0x51ed270b); for (const o of rooms) if (o.kind !== 'stairs' && o.kind !== 'hall' && turn() < .5) o.flip = 1;
  const P = { seed, style, look, floors, rooms, N, base: !!base, cars, pool: h.pool !== false, sport: !!h.sport, site: h.site || r.pick(['sea', 'forest', 'hills']), flat: !!h.flat, r, R };
  route(P); return P;
}
/* room numbers -> house numbers. Rooms on the street side are turned round. */
export function place(o, x, y, z = 0) { const Y = o.f * FLOOR + z; if (o.flip) x = o.W - x; return o.row < 0 ? [o.x + x, Y, -ZR - y] : [o.x + o.W - x, Y, ZR + y]; }

function route(P) {
  const R = P.R, W = [], S = [], rooms = P.rooms; let lastX = 0, lastF = 0;
  const add = (p, l, o) => W.push(Object.assign({ p, l }, o || {})), stop = (k, o) => S.push(Object.assign({ k, at: W.length }, o || {}));
  const g = P.floors[0], top = P.floors.filter(f => f.n === P.N - 1)[0], wid = Math.max(g.f1, g.b1) - Math.min(g.f0, g.b0), ht = P.N * FLOOR;
  const byKind = (k, f) => rooms.filter(o => o.kind === k && (f == null || o.f === f));
  /* 1. once around the whole house, coming down */
  const a = wid / 2 + 11.5 + P.N, b = ZOUT + 12.5 + P.N, n = 11, mid = [0, ht * .42, 0];
  const inRoom = P.cars ? byKind('garage', 0)[0] : byKind('hall', 0)[0], ro = R[inRoom.m], slot = ro.slots ? ro.slots[Math.min(ro.slots.length - 1, 0)] : null;
  const gate = P.cars ? place(inRoom, ro.p[0][0], D) : place(inRoom, 2.3, D), gx = gate[0];
  const a0 = .62, turn = 2 * Math.PI - .62 + Math.atan2(gx, b) * -0; stop('approach');
  for (let i = 0; i < n; i++) { const t = i / (n - 1), an = a0 + turn * t, e = Math.pow(t, 1.5), y = (ht + 5.2) * (1 - e) + 2.4 * e, k = 1 - .10 * Math.sin(Math.PI * t); add([Math.sin(an) * a * k + gx * .6 * e, y, Math.cos(an) * b * k], [mid[0] * (1 - e) + gx * .7 * e, mid[1] * (1 - e) + 1.9 * e, 0], { out: 1, slow: .62 }); }
  if (P.cars) {
    stop('garage', { room: inRoom.id }); add([gx, 1.75, ZOUT + 5.5], [gx, 1.35, 0], { out: 1, open: 'garage' });
    /* the cars are shown whole: first from the drive, one after the other, then from the back of the garage */
    const s = ro.slots, car = (i, h) => { const c = place(inRoom, s[i][0], s[i][1]); return [c[0], h == null ? .72 : h, c[2]]; }, many = s.length > 1, dirX = many ? Math.sign(car(1)[0] - car(0)[0]) : 1, q = (ro.o[0][0] + ro.o[0][1]) / 2;
    if (many) { add([gx + dirX * .5, 1.72, ZOUT + 2.5], car(0), { out: 1, slow: 1.25 }); add([gx - dirX * .5, 1.70, ZOUT + 1.9], car(1), { out: 1, slow: 1.25 }); } else add([gx + .9, 1.72, ZOUT + 2.6], car(0), { out: 1, slow: 1.25 });
    const mid = many ? (s[0][0] + s[1][0]) / 2 : s[0][0] > 2 ? .95 : s[0][0] + 1.5 < ro.W - .7 ? s[0][0] + 1.5 : .95; add(place(inRoom, mid, D - .4, 1.62), place(inRoom, many && s[2] ? s[2][0] : mid, many && s[2] ? 2.6 : 0, 1.0), { room: inRoom.id });
    add(place(inRoom, mid, 3.0, EYE), place(inRoom, many && s[2] ? s[2][0] : q, many && s[2] ? 1.4 : 0, 1.05), { room: inRoom.id }); add(place(inRoom, mid, .85, 1.64), s[2] ? car(s.length - 1, .5) : place(inRoom, q, .2, 1.2), { room: inRoom.id, slow: 1.2 }); add(place(inRoom, q, .75, EYE), place(inRoom, q, -3, 1.45), { room: inRoom.id }); lastX = place(inRoom, q, 0)[0];
  } else {
    stop('entrance', { room: inRoom.id }); add([gx, 1.72, ZOUT + 4.2], [gx, 1.5, 0], { out: 1, open: 'door' }); add(place(inRoom, 2.3, D + .1, EYE), place(inRoom, 2.3, -3, 1.45), { room: inRoom.id }); add(place(inRoom, 2.3, 3.0, EYE), place(inRoom, 2.5, -3, 1.45), { room: inRoom.id }); add(place(inRoom, 2.3, .6, EYE), place(inRoom, 2.3, -3, 1.45), { room: inRoom.id }); lastX = place(inRoom, 2.3, 0)[0];
  }
  /* along the hall from x0 to x1 */
  const hall = (x1, f, next) => { const y = f * FLOOR + EYE, d = x1 - lastX, s = Math.sign(d) || 1; if (Math.abs(d) > 2.3) { add([lastX + s * Math.min(.75, Math.abs(d) * .3), y, 0], [lastX + s * 6, y - .1, 0], { hall: f }); if (Math.abs(d) > 5) add([(lastX + x1) / 2, y, 0], [x1 + s * 2.5, y - .12, 0], { hall: f }); add([x1 - s * .75, y, 0], [x1 + s * .8, y - .12, next * 2.2], { hall: f }); } else add([(lastX + x1) / 2, y, 0], [x1, y - .12, next * 4], { hall: f }); lastX = x1; };
  const visit = (o, key) => { const q = R[o.m], p = q.p; if (!p.length) return; const e = place(o, p[0][0], 0); hall(e[0], o.f, o.row); stop(key, { room: o.id }); p.forEach((w, i) => { if (i === 0) { add(place(o, w[0], -.35, EYE), place(o, w[2], w[3], w[4]), { room: o.id }); return; } const end = i === p.length - 1, low = (o.kind === 'bath' && i > 0 && !end) ? 1.45 : EYE; add(place(o, w[0], w[1], low), place(o, w[2], w[3], w[4]), { room: o.id, slow: end ? 1 : 1.15 }); }); lastX = place(o, p[p.length - 1][0], 0)[0]; };
  const climb = (f, dir) => { const s = rooms.filter(o => o.kind === 'stairs' && o.f === f)[0]; /* the flight between f and f+1 */ const pts = [[.74, .25, 0, [.8, 4.6, 1.5]], [.74, 1.2, .02, [.8, 5.2, 2.2]], [.74, 3.4, 1.18, [1.1, 6.0, 2.9]], [.95, 4.85, 1.65, [2.4, 5.6, 3.1]], [2.45, 4.9, 1.65, [2.7, 2.0, 3.3]], [2.66, 3.3, 2.13, [2.7, 0, 4.3]], [2.66, 1.25, 3.28, [2.7, -2.5, 4.75]], [2.66, .25, 3.3, [2.5, -4, 4.8]]];
    const down = [[2.66, .25, 3.3, [2.6, 4.2, 3.9]], [2.66, 1.25, 3.28, [2.6, 4.6, 2.9]], [2.66, 3.3, 2.13, [2.5, 6.0, 2.5]], [2.45, 4.85, 1.65, [1.2, 5.4, 2.6]], [.95, 4.9, 1.65, [.7, 2.0, 1.7]], [.74, 3.4, 1.18, [.7, 0, 1.3]], [.74, 1.25, .05, [.8, -2.5, 1.4]], [.74, .25, 0, [1, -4, 1.45]]];
    const Q = dir > 0 ? pts : down, e = place(s, Q[0][0], 0); hall(e[0], dir > 0 ? f : f + 1, s.row); stop(dir > 0 ? 'stairs' : 'down', { room: s.id, f }); for (const q of Q) add(place(s, q[0], q[1], q[2] + EYE), place(s, ...q[3]), { room: s.id, slow: 1.25 }); lastX = place(s, Q[Q.length - 1][0], 0)[0]; };
  /* 2. every room, floor by floor, nearest next */
  const key = (o, c) => o.kind === 'bed' ? (c.bed++ === 0 ? 'master' : 'bedroom') : o.kind; const count = { bed: 0 };
  let out = null;
  const tour = (f, lastOut) => { let L = rooms.filter(o => o.f === f && !['stairs', 'garage', 'hall'].includes(o.kind)); const order = []; if (lastOut) { const c = L.filter(o => o.row < 0 && R[o.m].w.some(w => w[2] < .05 && !w[5])); out = c.sort((a, b) => (a.kind === 'living' || a.kind === 'bed' ? 0 : 1) - (b.kind === 'living' || b.kind === 'bed' ? 0 : 1))[0]; L = L.filter(o => o !== out); } let x = lastX; if (f === 0 && P.N > 1) { const i = L.findIndex(o => o.kind === 'living'); if (i >= 0) { order.push(L[i]); x = L[i].x + L[i].W / 2; L.splice(i, 1); } } while (L.length) { L.sort((a, b) => Math.abs(a.x + a.W / 2 - x) - Math.abs(b.x + b.W / 2 - x)); const o = L.shift(); order.push(o); x = o.x + o.W / 2; } for (const o of order) visit(o, key(o, count)); };
  if (P.cars) { /* a look at the entrance on the way */ const o = byKind('hall', 0)[0], x = place(o, 2.3, 0)[0]; hall(x, 0, 1); stop('entrance', { room: o.id }); add([x, EYE, -.35], place(o, 2.3, 5, 1.35), { hall: 0, slow: 1.2 }); add([x + (x > 0 ? -.5 : .5), EYE, 0], [x + (x > 0 ? -5 : 5), EYE, 0], { hall: 0 }); lastX = x; }
  tour(0, P.N === 1);
  if (P.base) { climb(-1, -1); tour(-1); climb(-1, 1); }
  for (let f = 1; f < P.N; f++) { climb(f - 1, 1); tour(f, f === P.N - 1); }
  /* 3. out through the glass, over the garden and up */
  const q = R[out.m], w = q.w.filter(w => w[2] < .05 && !w[5])[0], nP = w[4] || Math.max(1, Math.round((w[1] - w[0]) / 1.5)), pw = (w[1] - w[0]) / nP; visitOut();
  function visitOut() {
    const p = q.p, e = place(out, p[0][0], 0); hall(e[0], out.f, -1); stop(key(out, count), { room: out.id }); let best = 0, bd = 9; const inner = p.slice(1, -1), lp = inner[inner.length - 1]; for (let i = 0; i < nP; i++) { const c = w[0] + pw * (i + .5), d = Math.abs(c - lp[0]) + (clear(out.m, c) ? 0 : 3); if (d < bd) { bd = d; best = i; } }
    const c = w[0] + pw * (best + .5); out.exit = { i: best, x: c, pw, n: nP }; P.exit = { room: out.id, x: place(out, c, D)[0], f: out.f };
    inner.forEach((v, i) => add(i ? place(out, v[0], v[1], EYE) : place(out, v[0], v[1], EYE), place(out, v[2], v[3], v[4]), { room: out.id, slow: 1.15 })); W.splice(W.length - inner.length, 0, { p: place(out, p[0][0], -.35, EYE), l: place(out, p[0][2], p[0][3], p[0][4]), room: out.id }); S[S.length - 1].at = W.length - inner.length - 1;
    add(place(out, c, D - .75, EYE), place(out, c, D + 9, 1.3), { room: out.id }); stop(out.f ? 'balcony' : 'terrace', {}); const X = place(out, c, 0)[0], y = out.f * FLOOR; add([X, y + EYE, -ZOUT - .85], [X * .6, y + .6, -ZOUT - 16], { out: 1, room: out.id, slow: 1.2 });
    const px = P.poolX = P.pool ? Math.max(g.b0 + 5, Math.min(g.b1 - 5, (g.b0 + g.b1) / 2)) : (g.b0 + g.b1) / 2; const s = X > px ? 1 : -1;
    if (out.f) { add([X + s * 1.2, y + 3.0, -ZOUT - 6], [px, .2, -ZOUT - 10], { out: 1, slow: .8 }); stop(P.pool ? 'terrace' : 'garden', {}); }
    add([px + s * 9.5, 2.5, -ZOUT - 13], [px - s * 2, .8, -ZOUT - 3], { out: 1, slow: .8 }); add([px + s * 1, 2.2, -ZOUT - 17.5], [px, 2.0, 0], { out: 1, slow: .8 });
    stop('finale', {}); add([-s * a * .62, ht * .6 + 3.5, -b * 1.02], [0, ht * .4, 0], { out: 1, slow: .62 }); add([-s * a * .35, ht + 8, -b * 1.38], [0, ht * .35, 0], { out: 1, slow: .62 });
  }
  function clear(m, x) { const B = { living1: [[1, 4.6]], living2: [[0, 1.5]], living3: [[4.4, 7]], bed1: [[3.4, 7]], bed3: [[0, 9]], kitchen1: [[4.9, 7]], bed2: [[0, 1.6], [4.3, 6]], bed4: [[0, 1.6], [4.8, 6]] }[m] || []; return !B.some(b => x > b[0] && x < b[1]); }
  /* how long each step takes: by distance, calmer where there is something to see */
  let t = 0; W.forEach((q, i) => { if (i) { const p = W[i - 1], d = Math.hypot(q.p[0] - p.p[0], q.p[1] - p.p[1], q.p[2] - p.p[2]), y0 = Math.atan2(p.l[0] - p.p[0], p.l[2] - p.p[2]), y1 = Math.atan2(q.l[0] - q.p[0], q.l[2] - q.p[2]); let dy = Math.abs(y1 - y0); if (dy > Math.PI) dy = 2 * Math.PI - dy; t += Math.max(d / (q.out && p.out ? 5.2 : 1.55), dy / 1.05, .25) * ((q.slow || 1) + (p.slow || 1)) / 2; } q.t = t; });
  P.way = W; P.stops = S; P.total = t;
}
