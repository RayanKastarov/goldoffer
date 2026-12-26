'use strict';
// Ready websites: every kind of business has its texts and pictures, the pages answer, and "use this website" never takes points or overwrites anything.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawn } = require('child_process');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const LIB = require('../server/library'), W = require('../server/library/words'), { KINDS } = require('../server/guest-kinds'), { LOOKS } = require('../server/site-design');
const T = require('../server/templates');
const file = (p) => path.join(__dirname, '..', p);

test('every kind of business is complete in both languages', () => {
  const keys = KINDS.map(k => k.key).sort(); assert.deepEqual(Object.keys(LIB).sort(), keys); assert.deepEqual([...T.KEYS].sort(), keys);
  assert.deepEqual(Object.keys(W.DESIGNS).sort(), Object.keys(LOOKS).sort());
  for (const [en, bg] of [[0, 1]]) { assert.equal(new Set(keys.map(k => LIB[k][en])).size, keys.length); assert.equal(new Set(keys.map(k => LIB[k][bg])).size, keys.length); }
  for (const k of keys) {
    const [a, b, looks, n1, n2, en, bg] = LIB[k];
    assert.match(a, /^[a-z0-9-]+$/); assert.match(b, /^[a-z0-9-]+$/); assert.ok(!['live', 'go'].includes(a), 'the address is taken: ' + a);
    assert.equal(new Set(looks).size, 4, k); assert.ok(looks.every(l => LOOKS[l]), k); assert.equal(n1.length, 4, k); assert.equal(n2.length, 4, k);
    for (const x of [en, bg]) { assert.ok(x.n && x.i && x.m, k); assert.equal(x.w.length, 3, k); assert.equal(x.q.length, 2, k); }
    assert.doesNotMatch(JSON.stringify([n1, en]), /[а-я]/i, k); assert.match(bg.i, /[а-я]/i, k);
    for (const l of looks) for (const g of ['en', 'bg']) assert.ok(fs.existsSync(file(`media/s-${k}-${l}-${g}.avif`)), `picture of ${k} ${l} ${g}`);
  }
  for (const l of Object.keys(LOOKS)) assert.ok(fs.existsSync(file(`media/t-${l}.webp`)), 'small picture of ' + l);
});

test('both languages have the same words', () => {
  const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, shape(v[k])])) : typeof v);
  assert.deepEqual(shape(W.EN), shape(W.BG));
});

test('what a visitor writes is shown, and nothing dangerous gets through', () => {
  const d = T.demo({ k: 'pizza', l: 'poster', lang: 'bg', n: '<b>Лукчо</b>', c: 'Ямбол', o: JSON.stringify([['Кварти', '7.5', ''], ['', '1', ''], ['Лоша цена', '-4', 'x'], 'junk']) });
  assert.equal(d.name, 'b Лукчо /b'); assert.equal(d.city, 'Ямбол'); assert.equal(d.look, 'poster'); assert.deepEqual(d.offers.map(o => o.title), ['Кварти', 'Лоша цена', KINDS.find(k => k.key === 'pizza').bg[4][3][0]]);
  assert.equal(d.offers[0].price, 7.5); assert.ok(d.offers[1].price > 0); assert.equal(d.offers[1].i, 2, 'the photo stays with its offer');
  for (const q of [{}, { k: '__proto__', l: 'constructor', t: 'toString', o: '{' }, { o: 'null' }]) { const x = T.demo(q); assert.equal(x.kind, 'any'); assert.equal(x.theme, 'gold'); assert.equal(x.offers.length, 4); }
});

const base = process.env.TEST_MONGODB_URI;
test('with a database', { skip: !base && 'TEST_MONGODB_URI is not set' }, async (t) => {
  const u = new URL(base); u.pathname = '/goldoffer_test_' + crypto.randomBytes(5).toString('hex');
  const conn = await mongoose.createConnection(u.toString()).asPromise(), users = conn.collection('users'), offers = conn.collection('offers'), port = 20000 + Math.floor(Math.random() * 20000), url = 'http://127.0.0.1:' + port;
  let log = '';
  const child = spawn(process.execPath, [file('server/server.js')], { cwd: file('.'), env: { PATH: process.env.PATH, PORT: String(port), MONGODB_URI: u.toString(), PUBLIC_BASE_URL: url, JWT_SECRET: 'test-secret', STRIPE_SECRET_KEY: 'sk_test_x', OWNER_EMAILS: 'owner@example.com' }, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.on('data', d => { log += d; }); child.stderr.on('data', d => { log += d; });
  t.after(async () => { child.kill(); await conn.dropDatabase(); await conn.close(); });
  for (let i = 0; ; i++) {
    try { if ((await (await fetch(url + '/api/health')).json()).checks.databaseReady) break; } catch (e) { /* starting */ }
    if (i > 100) throw new Error('server did not start\n' + log);
    await new Promise(r => setTimeout(r, 150));
  }
  let ip = 0; const from = () => ({ 'X-Forwarded-For': '10.0.' + (++ip >> 8) + '.' + (ip & 255) });
  const get = async (p, h = {}) => { const r = await fetch(url + p, { redirect: 'manual', headers: { ...from(), ...h } }); return { status: r.status, to: r.headers.get('location'), robots: r.headers.get('x-robots-tag'), text: await r.text() }; };
  const oid = () => new mongoose.Types.ObjectId(), sign = (_id) => jwt.sign({ id: String(_id) }, 'test-secret');
  const call = async (token, p, method = 'GET', body) => { const r = await fetch(url + p, { method, headers: { ...from(), 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body && JSON.stringify(body) }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
  const person = (email, x) => ({ _id: oid(), firstName: 'A', lastName: 'B', password: 'x', emailVerified: true, email, plan: 'free', subscriptionStatus: 'trial', createdAt: new Date(), ...x });
  const form = (x) => ({ k: 'pizza', l: 'poster', t: 'gold', lang: 'bg', n: 'Пицария Лукчо', c: 'Ямбол', p: '0888 123 456', a: 'Тънко тесто.', h: 'Всеки ден 11-23', b: true, o: [['Кварти', '7.5', 'Четири вкуса.'], ['Маргарита', '8.5', ''], ['Калцоне', '9', ''], ['Семейна', '16', '']], ...x });

  await t.test('all pages answer in both languages and are in the site map', async () => {
    const map = (await get('/sitemap.xml')).text, all = T.paths(); assert.equal(all.length, (KINDS.length + 1) * 2);
    for (let i = 0; i < all.length; i += 8) await Promise.all(all.slice(i, i + 8).map(async p => {
      const r = await get(p); assert.equal(r.status, 200, p); assert.ok(map.includes(`<loc>${url}${p}</loc>`), p);
      assert.equal((r.text.match(/<h1[ >]/g) || []).length, 1, p); assert.equal((r.text.match(/rel="alternate" hreflang=/g) || []).length, 3, p); assert.match(r.text, new RegExp(`<link rel="canonical" href="${url}${p}">`)); assert.doesNotMatch(r.text, /undefined|\[object|NaN/, p);
      for (const m of r.text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
      for (const m of r.text.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]); // the scripts can be read
    }));
  });
  await t.test('the page where a website is filled in', async () => {
    for (const p of [T.sitePath('hotel', 'coast', false), T.sitePath('hotel', 'neon', true)]) { const r = await get(p); assert.equal(r.status, 200); assert.match(r.text, /name="robots" content="noindex/); for (const m of r.text.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]); }
    assert.equal((await get('/templates/nothing')).to, '/templates'); assert.equal((await get('/templates/hotel/none')).to, '/templates/hotel');
    assert.equal((await get('/templates/hotel/coast?lang=bg')).to, T.sitePath('hotel', 'coast', true)); assert.equal((await get('/templates?q=a%26b&lang=bg')).to, '/bg/gotovi-saitove?q=a%26b');
    assert.equal((await get('/templates/go?k=barber&l=neon')).to, T.sitePath('barber', 'neon', false)); assert.equal((await get('/templates/go?k=__proto__&l=x')).status, 302);
  });
  await t.test('the live picture is only for our own window', async () => {
    const q = '/templates/live?k=pizza&l=poster&n=' + encodeURIComponent('<script>alert(1)</script>Lucho') + '&o=' + encodeURIComponent('[["<img src=x onerror=alert(2)>","5",""]]');
    const r = await get(q, { 'Sec-Fetch-Dest': 'iframe' }); assert.equal(r.status, 200); assert.match(r.text, /Lucho/); assert.doesNotMatch(r.text, /<script>alert|<img src=x/); assert.match(r.robots, /noindex/);
    assert.equal((await get(q, { 'Sec-Fetch-Dest': 'document' })).status, 302);
  });

  await t.test('an empty free account gets a website, a draft first, without points', async () => {
    assert.equal((await call('', '/api/templates/use', 'POST', form())).s, 401);
    const me = person('free@example.com'); await users.insertOne(me); let token = sign(me._id);
    const before = (await call(token, '/api/plan')).j.credits;
    assert.equal((await call(token, '/api/templates/room')).j.mode, 'fill');
    assert.equal((await call(token, '/api/templates/use', 'POST', form({ n: '  ' }))).s, 400);
    const r = await call(token, '/api/templates/use', 'POST', form({ mode: 'fill' })); assert.equal(r.s, 200, JSON.stringify(r.j)); assert.equal(r.j.mode, 'fill'); token = r.j.token;
    let u1 = await users.findOne({ _id: me._id }); assert.equal(u1.siteName, 'Пицария Лукчо'); assert.equal(u1.layout, 'poster'); assert.equal(u1.siteLang, 'bg'); assert.ok(!u1.published); assert.equal(u1.password, 'x'); assert.equal(u1.email, 'free@example.com');
    let list = await offers.find({ userId: me._id }).sort({ order: 1 }).toArray(); assert.deepEqual(list.map(o => [o.title, o.price]), [['Кварти', 7.5], ['Маргарита', 8.5], ['Калцоне', 9]], 'three offers on the free plan');
    assert.deepEqual((await call(token, '/api/plan')).j.credits, before, 'no points were used'); assert.equal((await get('/site/' + u1.slug)).status, 404, 'nobody sees a draft');
    // the same form again changes the same draft
    const again = await call(token, '/api/templates/use', 'POST', form({ site: String(me._id), mode: 'again', c: 'Сливен' })); assert.equal(again.j.mode, 'again', JSON.stringify(again.j)); assert.equal(await offers.countDocuments({ userId: me._id }), 3); assert.equal((await users.findOne({ _id: me._id })).city, 'Сливен');
    // changed elsewhere: not written over any more
    list = await offers.find({ userId: me._id }).toArray(); await offers.updateOne({ _id: list[0]._id }, { $set: { price: 99 } });
    const late = await call(token, '/api/templates/use', 'POST', form({ site: String(me._id), mode: 'again' })); assert.equal(late.s, 409); assert.equal(late.j.mode, 'put'); assert.equal((await offers.findOne({ _id: list[0]._id })).price, 99);
    // only the design, and back
    const put = await call(token, '/api/templates/use', 'POST', form({ k: 'hotel', l: 'coast', t: 'ruby', n: 'Друго име', mode: 'put' })); assert.deepEqual(put.j.old, { layout: 'poster', theme: 'gold' });
    u1 = await users.findOne({ _id: me._id }); assert.equal(u1.layout, 'coast'); assert.equal(u1.theme, 'ruby'); assert.equal(u1.siteName, 'Пицария Лукчо'); assert.equal(await users.countDocuments({ ownerId: me._id }), 0); assert.equal(await offers.countDocuments({ userId: me._id }), 3);
    await call(token, '/api/site', 'PUT', { ...put.j.old, publish: true }); const live = await get('/site/' + u1.slug); assert.equal(live.status, 200); assert.match(live.text, /Лукчо/); assert.match(live.text, new RegExp(url + '/media/g-piz')); assert.ok(live.text.indexOf('Кварти') < live.text.indexOf('Калцоне'));
  });
  await t.test('an account with something in it is never filled over', async () => {
    for (const x of [{ sellerBio: 'My words' }, { published: true, siteName: 'Mine', slug: 'mine' }, { logoUrl: 'https://x.example/a.png' }]) {
      const me = person(crypto.randomUUID() + '@example.com', x); await users.insertOne(me); const r = await call(sign(me._id), '/api/templates/room'); assert.equal(r.j.mode, 'put', JSON.stringify(x));
      assert.equal((await call(sign(me._id), '/api/templates/use', 'POST', form({ mode: 'fill' }))).s, 409);
    }
    const me = person('offer@example.com'); await users.insertOne(me); await offers.insertOne({ userId: me._id, title: 'Mine', price: 1 }); assert.equal((await call(sign(me._id), '/api/templates/room')).j.mode, 'put');
  });
  await t.test('a paid plan gets one more website, up to its limit, with bookings switched on', async () => {
    const me = person('pro@example.com', { plan: 'pro', subscriptionStatus: 'active', siteName: 'First', slug: 'first-one', published: true, sellerBio: 'x' }); await users.insertOne(me);
    const r = await call(sign(me._id), '/api/templates/use', 'POST', form({ mode: 'new', k: 'barber', l: 'neon', n: 'Old Blade', lang: 'en' })); assert.equal(r.j.mode, 'new', JSON.stringify(r.j));
    const sub = await users.findOne({ ownerId: me._id }); assert.equal(sub.siteName, 'Old Blade'); assert.equal(sub.bookingEnabled, true); assert.equal(await offers.countDocuments({ userId: sub._id }), 4); assert.equal((await users.findOne({ _id: me._id })).siteName, 'First');
    const cal = (await call(r.j.token, '/api/calendar')).j.config; assert.equal(cal.enabled, true); assert.ok(cal.hours.mon.on);
    const cap = (await call(sign(me._id), '/api/plan')).j.limits.sites; await users.insertMany(Array.from({ length: cap - 2 }, (_, i) => person(`s${i}@sites.example`, { ownerId: me._id, slug: 'sub-' + i })));
    assert.equal((await call(sign(me._id), '/api/templates/room')).j.mode, 'put', 'no room any more');
    // another account cannot rewrite this draft
    const thief = person('thief@example.com'); await users.insertOne(thief); const x = await call(sign(thief._id), '/api/templates/use', 'POST', form({ site: String(sub._id) })); assert.equal(x.j.mode, 'fill'); assert.equal((await users.findOne({ _id: sub._id })).siteName, 'Old Blade');
  });
  await t.test('own photos: only what this account has uploaded', async () => {
    const me = person('photo@example.com'), other = person('photo2@example.com'); await users.insertMany([me, other]);
    const up = async (id) => { const f = new FormData(); f.append('file', new Blob([Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/yQALCAABAAEBAREA/8wABgAQEAX/2gAIAQEAAD8A0s8g/9k=', 'base64')], { type: 'image/jpeg' }), 'photo.jpg'); const r = await fetch(url + '/api/upload', { method: 'POST', headers: { ...from(), Authorization: 'Bearer ' + sign(id) }, body: f }); return (await r.json()).url; };
    const a = await up(me._id), b = await up(other._id); assert.match(a, /\/api\/image\/[0-9a-f]{24}$/);
    const r = await call(sign(me._id), '/api/templates/use', 'POST', form({ mode: 'fill', o: [['А', '1', '', a], ['Б', '2', '', b], ['В', '3', '', 'https://evil.example/x.jpg']] })); assert.equal(r.s, 200, JSON.stringify(r.j));
    const list = await offers.find({ userId: me._id }).sort({ order: 1 }).toArray(); assert.equal(list[0].imageUrl || list[0].images[0], a); for (const o of list.slice(1)) assert.match(o.imageUrl || o.images[0], /\/media\/g-piz/);
  });
  await t.test('wrong choices are refused', async () => {
    const me = person('bad@example.com'); await users.insertOne(me);
    for (const x of [{ l: '__proto__' }, { l: 'none' }, { t: 'constructor' }]) assert.equal((await call(sign(me._id), '/api/templates/use', 'POST', form(x))).s, 400, JSON.stringify(x));
    assert.equal(await offers.countDocuments({ userId: me._id }), 0);
  });
});
