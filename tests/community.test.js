'use strict';
// Review emails, invites, duplicating a website and the scroll tour without AI pictures. Outside services are replaced by a stand-in.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { spawn } = require('child_process');
const mongoose = require('mongoose');
const { PICS, DIR, pickPhoto, placeKind } = require('../server/tour-photos');
const { mailbox, cleanCode } = require('../server/referral');
const { rewrite, swapper } = require('../server/site-copy');

test('example photos fit the scene and never repeat', () => {
  for (const set of Object.values(PICS)) for (const list of Object.values(set)) for (const n of list) assert.ok(fs.existsSync(path.join(DIR, n + '.webp')), n);
  const { houseSpec, houseWords, places } = require('../server/house-spec');
  const spec = (s) => { const h = houseSpec(s); return [h.floors, h.cars, h.pool]; };
  for (const [s, want] of [['i want 3flors tuor with garage and 2 supercars in it, villa', [3, 2, true]], ['триетажна къща с гараж за 2 коли', [3, 2, false]], ['вила на два етажа с три спортни коли', [2, 3, true]], ['two-storey villa without pool', [2, 0, false]], ['4 storey house', [4, 0, false]], ['a flat on the 5th floor', [1, 0, false]], ['3 bedroom house with floor heating', [1, 0, false]], ['house with 12 floors', [6, 0, false]], ['villa', [1, 0, true]]]) assert.deepEqual(spec(s), want, s);
  for (const lang of ['en', 'bg']) for (let f = 1; f <= 6; f++) { const h = houseSpec(f + ' floors villa with 2 cars and a gym'); assert.equal(h.rooms.length, f - 1); assert.ok(houseWords(h, lang).stops.every(x => x.title && x.text)); assert.equal(new Set(places(h)).size, places(h).length); }
  const used = new Set(), villa = 'i want 3flors villa with big pool and garage with 2 sportscar';
  const got = ['Arrival', 'The pool', 'The garage', 'Living room', 'Kitchen', 'Bedroom'].map(s => pickPhoto(villa, s, used));
  assert.deepEqual(got.map(n => n.replace(/\d+$/, '')), ['ext', 'pool', 'car', 'live', 'kit', 'bed']);
  assert.equal(used.size, 6);
  assert.equal(placeKind('Къща с басейн в Банско'), 'home');
  assert.equal(pickPhoto('Red running shoes', 'Overview', new Set()), '');
});
test('one mailbox is one friend', () => {
  assert.equal(mailbox('A.na+x@Gmail.com'), mailbox('ana@googlemail.com'));
  assert.notEqual(mailbox('a.na@abv.bg'), mailbox('ana@abv.bg'));
  assert.equal(cleanCode({ $ne: 1 }), ''); assert.equal(cleanCode('abcd2345'), 'abcd2345');
});
test('a copy points to itself', () => {
  const swap = swapper('my-shop', 'my-shop-copy', new Map([['a'.repeat(24), 'b'.repeat(24)]]));
  assert.deepEqual(rewrite({ x: ['/site/my-shop/tour/img/1', '/site/my-shop-2', 5], ['a'.repeat(24)]: null }, swap), { x: ['/site/my-shop-copy/tour/img/1', '/site/my-shop-2', 5], ['b'.repeat(24)]: null });
});

const base = process.env.TEST_MONGODB_URI;
test('with a database', { skip: !base && 'TEST_MONGODB_URI is not set' }, async (t) => {
  const u = new URL(base); u.pathname = '/goldoffer_test_' + crypto.randomBytes(5).toString('hex');
  const conn = await mongoose.createConnection(u.toString()).asPromise(), users = conn.collection('users'), C = (n) => conn.collection(n);
  const mails = [];
  const fake = http.createServer((req, res) => { let b = ''; req.on('data', d => { b += d; }).on('end', () => { if (req.url === '/mail') { mails.push(JSON.parse(b)); return res.end('{}'); } res.statusCode = 402; res.end('{"message":"needs kudos"}'); }); });
  await new Promise(r => fake.listen(0, '127.0.0.1', r));
  const port = 20000 + Math.floor(Math.random() * 20000), url = 'http://127.0.0.1:' + port, F = `http://127.0.0.1:${fake.address().port}`;
  const preload = `const a=require('axios');a.interceptors.request.use(c=>{c.url=/api.brevo/.test(c.url)?'${F}/mail':'${F}/down';return c});`;
  const child = spawn(process.execPath, ['-e', preload + `require(${JSON.stringify(path.join(__dirname, '../server/server.js'))})`], { cwd: path.join(__dirname, '..'), stdio: ['ignore', 'pipe', 'pipe'],
    env: { PATH: process.env.PATH, PORT: String(port), MONGODB_URI: u.toString(), PUBLIC_BASE_URL: url, JWT_SECRET: 's', STRIPE_SECRET_KEY: 'sk_test_x', OPENROUTER_API_KEY: 'x', OWNER_EMAILS: 'nobody@example.com', BREVO_API_KEY: 'k', MAIL_FROM: 'G <g@example.com>' } });
  let log = ''; child.stdout.on('data', d => { log += d; }); child.stderr.on('data', d => { log += d; });
  t.after(async () => { child.kill(); fake.close(); await conn.dropDatabase(); await conn.close(); });
  for (let i = 0; ; i++) {
    try { if ((await (await fetch(url + '/api/health')).json()).checks.databaseReady) break; } catch (e) { /* starting */ }
    if (i > 100) throw new Error('server did not start\n' + log);
    await new Promise(r => setTimeout(r, 150));
  }
  const call = async (method, p, { auth, body, form } = {}) => {
    const r = await fetch(url + p, { method, redirect: 'manual', headers: { ...(auth ? { Authorization: 'Bearer ' + auth } : {}), 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? new URLSearchParams(form).toString() : body && JSON.stringify(body) });
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (e) { /* page */ }
    return { status: r.status, json, text };
  };
  const join = async (email, ref) => {
    mails.length = 0;
    const r = await call('POST', '/api/auth/register', { body: { firstName: 'Ana', email, password: 'password-1', acceptTerms: true, ref } }); assert.equal(r.status, 200, r.text);
    const code = (JSON.stringify(mails[0]).match(/\b\d{6}\b/) || [])[0];
    return (await call('POST', '/api/auth/verify', { body: { email, code } })).json;
  };
  const points = async (id) => { const c = await C('gocredits').findOne({ sellerId: new mongoose.Types.ObjectId(id) }); return c ? c.bonus : 0; };

  const ana = await join('ana@example.com'), A = ana.token, anaId = ana.user.id;
  await users.updateOne({ email: 'ana@example.com' }, { $set: { plan: 'agency', subscriptionStatus: 'active' } });

  await t.test('invites pay each side once and only for real friends', async () => {
    const mine = (await call('GET', '/api/referral', { auth: A })).json, code = mine.link.split('ref=')[1];
    assert.match(code, /^[a-z2-9]{8}$/);
    assert.equal((await call('GET', '/api/referral', { auth: A })).json.link, mine.link);
    const bob = await join('b.ob@gmail.com', code);
    assert.equal(await points(bob.user.id), 20); assert.equal(await points(anaId), 0, 'the friend has no website yet');
    await call('GET', '/api/referral', { auth: A }); assert.equal(await points(anaId), 0);
    await users.updateOne({ email: 'b.ob@gmail.com' }, { $set: { published: true } });
    await Promise.all([1, 2, 3].map(() => call('GET', '/api/referral', { auth: A })));
    assert.equal(await points(anaId), 20, 'paid exactly once');
    const again = await join('bob+2@gmail.com', code); assert.equal(await points(again.user.id), 0, 'the same mailbox is not a new friend');
    const last = (await call('GET', '/api/referral', { auth: A })).json; assert.deepEqual([last.joined, last.rewarded], [1, 1]);
  });

  await t.test('a full AI day is explained before anything is used', async () => {
    const day = new Date().toISOString().slice(0, 10), B = C('goaiproviderbudgets'), before = (await call('GET', '/api/my-sites', { auth: A })).json.credits.balance;
    await B.updateOne({ day }, { $set: { calls: 600 } }, { upsert: true });
    const r = await call('POST', '/api/ai/site-generate', { auth: A, body: { name: 'Villa', description: 'A villa', format: 'showcase' } });
    assert.equal(r.status, 429); assert.match(r.json.message, /renews in about \d+ h/);
    assert.equal((await call('GET', '/api/my-sites', { auth: A })).json.credits.balance, before); assert.equal(await C('goaigenerationguards').countDocuments(), 0);
    await B.deleteOne({ day });
  });

  let site;
  await t.test('duplicating copies the website but not its customers', async () => {
    const make = (await call('POST', '/api/my-sites/create', { auth: A, body: { name: 'Rose Shop', template: 'shop' } })).json; site = make.site;
    const src = new mongoose.Types.ObjectId(site.id), offer = await C('offers').findOne({ userId: src });
    await users.updateOne({ _id: src }, { $set: { phone: '0888', design: { note: '/site/' + site.slug + '/offer/' + offer._id }, googleId: 'secret-g', refCode: 'zzzz2222' } });
    await C('goshopsettings').updateOne({ sellerId: src }, { $set: { customDomain: 'rose.bg', ['stock.' + offer._id]: 4 } }, { upsert: true });
    const r = await call('POST', `/api/my-sites/${site.id}/duplicate`, { auth: A }); assert.equal(r.status, 200, r.text + log.slice(-500));
    const id = new mongoose.Types.ObjectId(r.json.site.id), copy = await users.findOne({ _id: id }), offers = await C('offers').find({ userId: id }).toArray(), shop = await C('goshopsettings').findOne({ sellerId: id });
    assert.equal(offers.length, 2); assert.equal(copy.siteName, 'Rose Shop copy'); assert.equal(copy.siteKind, 'shop'); assert.equal(copy.phone, '0888');
    assert.ok(!copy.googleId && !copy.refCode && !shop.customDomain && copy.slug !== site.slug);
    const twin = offers.find(o => o.title === offer.title); assert.notEqual(String(twin._id), String(offer._id));
    assert.equal(copy.design.note, '/site/' + copy.slug + '/offer/' + twin._id); assert.equal(shop.stock[String(twin._id)], 4);
    assert.equal((await call('GET', '/site/' + copy.slug)).status, 200);
    assert.equal((await C('offers').countDocuments({ userId: src })), 2, 'the original is untouched');
    const other = await join('other@example.com');
    assert.equal((await call('POST', `/api/my-sites/${site.id}/duplicate`, { auth: other.token })).status, 403);
    assert.equal((await call('POST', `/api/my-sites/${other.user.id}/duplicate`, { auth: other.token })).status, 400);
  });

  await t.test('a completed order asks for one review', async () => {
    const tok = (await call('POST', `/api/my-sites/${site.id}/token`, { auth: A })).json.token, sid = new mongoose.Types.ObjectId(site.id), key = 'ab'.repeat(12);
    const order = (await C('orders').insertOne({ userId: sid, offerTitle: 'Ring <b>', customerName: 'Mila Petrova', contacts: [{ type: 'email', value: 'Mila@example.com' }], status: 'Processing', trackToken: key, createdAt: new Date() })).insertedId;
    assert.ok((await call('GET', '/review/' + key)).text.includes('once the order is completed'));
    assert.equal((await call('POST', '/review/' + key, { form: { rating: 5, name: 'Mila' } })).status, 409);
    mails.length = 0;
    const set = (status) => call('PATCH', '/api/orders/' + order, { auth: tok, body: { status } });
    assert.equal((await set('Completed')).status, 200); await new Promise(r => setTimeout(r, 300));
    assert.equal(mails.length, 1); assert.match(mails[0].subject, /^How was it\?/); assert.ok(mails[0].htmlContent.includes('/review/' + key) && !mails[0].htmlContent.includes('Ring <b>'));
    await set('Processing'); await set('Completed'); await new Promise(r => setTimeout(r, 300));
    assert.equal(mails.filter(m => /^How was it/.test(m.subject)).length, 1, 'never asked twice');
    const page = (await call('GET', '/review/' + key)).text; assert.ok(page.includes('value="Mila"') && page.includes('Ring &lt;b&gt;'));
    assert.equal((await call('POST', '/review/' + key, { form: { rating: 9, name: 'Mila' } })).status, 400);
    assert.ok((await call('POST', '/review/' + key, { form: { rating: 5, name: 'Mila', comment: 'Lovely' } })).text.includes('Thank you'));
    assert.equal((await call('POST', '/review/' + key, { form: { rating: 1, name: 'Mila' } })).status, 409);
    const list = (await call('GET', `/api/storefront/${site.slug}/reviews`)).json; assert.equal(list.count, 1); assert.equal(list.reviews[0].verified, true);
    assert.equal((await call('GET', '/review/' + 'cd'.repeat(12))).status, 404);
  });

  await t.test('a site described in Bulgarian is in English unless Bulgarian is asked for', async () => {
    for (const [body, lang, first] of [[{ description: 'искам вила на 2 етажа с гараж и басейн' }, 'en', 'Arrival'], [{ description: 'искам вила на 2 етажа с басейн, сайтът да е на български' }, 'bg', 'Пристигане']]) {
      const r = await call('POST', '/api/ai/ptour-create', { auth: A, body: { name: 'Villa Lang', ...body } }); assert.equal(r.status, 200, r.text);
      const u = await users.findOne({ slug: r.json.slug }), html = (await call('GET', '/site/' + r.json.slug)).text, cfg = JSON.parse(html.match(/id="go-villa-cfg">(.*?)<\/script>/s)[1]);
      assert.equal(u.siteLang, lang); assert.equal(cfg.tour.texts.approach[0], first); await users.deleteOne({ _id: u._id });
    }
  });
  await t.test('a house tour has the floors and cars from the words and works when the AI does not answer', async () => {
    const before = (await call('GET', '/api/my-sites', { auth: A })).json.credits.balance;
    const r = await call('POST', '/api/ai/ptour-create', { auth: A, body: { name: 'Villa Denis', description: 'i want 3flors tuor with garage and 2 supercars in it', lang: 'en' } });
    assert.equal(r.status, 200, r.text); assert.equal(r.json.floors, 3); assert.equal((await call('GET', '/api/my-sites', { auth: A })).json.credits.balance, before - 20);
    const html = (await call('GET', '/site/' + r.json.slug)).text, cfg = JSON.parse(html.match(/id="go-villa-cfg">(.*?)<\/script>/s)[1]);
    assert.equal(cfg.name, 'Villa Denis'); assert.equal(cfg.house.floors, 3); assert.equal(cfg.house.cars, 2); assert.equal(cfg.house.rooms.length, 2);
    for (const k of ['garage', 'stairs', 'master', 'balcony', 'down', 'terrace']) assert.ok(cfg.stops.find(x => x.k === k && x.title && x.text), k);
    assert.deepEqual([cfg.tour.house.floors, cfg.tour.house.cars, cfg.tour.house.carKinds.join(), cfg.tour.house.bunker], [3, 2, 'super,super', false]); assert.ok(cfg.tour.seed > 0 && cfg.tour.texts.garage[1] && !cfg.ask);
    const files = html.match(/\/house\/[0-9a-f]+\//)[0]; for (const [f, type] of [['tour.js', 'text/javascript'], ['old.js', 'text/javascript'], ['rooms.json', 'application/json'], ['tx/car_super.bin', 'application/octet-stream']]) { const q = await fetch(url + files + f); assert.equal(q.status, 200, f); assert.ok(q.headers.get('content-type').startsWith(type), f); await q.arrayBuffer(); }
    assert.equal((await fetch(url + files + 'rooms/nothing.bin')).status, 404); assert.equal((await fetch(url + files + '..%2Fserver%2Fserver.js')).status, 404);
    const again = JSON.parse((await call('GET', '/site/' + r.json.slug)).text.match(/id="go-villa-cfg">(.*?)<\/script>/s)[1]); assert.equal(again.tour.seed, cfg.tour.seed, 'a saved house stays the same house'); assert.equal((await call('DELETE', '/api/my-sites/' + r.json.id, { auth: A })).status, 200);
  });

  await t.test('the scenes fit the place that was described, in both languages', () => {
    const { plan } = require('../server/place-plan'), of = (name, description, languageName) => plan({ name, description, languageName: languageName || 'English' });
    for (const [d, kind] of [['гараж с 3 червени ферарита', 'garage'], ['италиански ресторант с бар', 'food'], ['хотел на морето с басейн', 'hotel'], ['адвокатски кабинет', 'office'], ['зъболекарски кабинет', 'clinic'], ['a barber shop', 'salon'], ['модерна къща с кабинет и гараж', 'home'], ['greenhouse full of orchids', 'any'], ['фитнес зала', 'gym'], ['бутик за рокли', 'shop']]) {
      const p = of('', d); assert.equal(p.kind, kind, d); assert.ok(p.shots.length >= 6 && new Set(p.shots.map(x => x.title)).size === p.shots.length, d); for (const s of p.shots) assert.ok(!/[а-я]|\{/i.test(s.image_prompt), s.image_prompt);
    }
    const out = (d) => of('', d).shots[0].image_prompt;
    assert.match(out('модерна вила\nSurroundings: forest. Every outdoor picture shows trees.'), /dense green forest/); assert.match(out('вила на морето\nSurroundings: city. x'), /city street/); assert.match(out('вила на морето'), /palm trees/); assert.match(out('къща в гората'), /dense green forest/);
    assert.equal(new Set(['вила', 'вила с басейн', 'къща', 'голяма къща', 'villa', 'big villa', 'villa Mira', 'chalet'].map(d => out(d).match(/dense green forest|city street|green garden/)[0])).size, 3, 'the setting varies when nothing is said');
    const g = of('', 'гараж с 3 червени ферарита', 'Bulgarian'); assert.equal(g.shots[1].title, 'Гаражът'); assert.ok(g.shots[1].image_prompt.includes('three red sports cars'));
    const v = of('Villa Denis', 'i want 3flors tuor with garage and 2 supercars in it'); assert.equal(v.kind, 'home'); assert.ok(v.shots[0].image_prompt.includes('three-storey house')); assert.ok(!/cars/.test(v.shots.find(x => x.title === 'Living room').image_prompt), 'no cars in the living room');
  });

  await t.test('the public tour page works without an account and never invents a place it has no photos of', async () => {
    const all = await call('GET', '/tours'); assert.equal(all.status, 200); assert.ok(all.text.includes('/tours/villa') && all.text.includes('Walk into any place'));
    assert.ok((await call('GET', '/tours?lang=bg')).text.includes('Влез във всяко място'));
    const pages = await Promise.all(['hotel', 'garage', 'restaurant', 'apartment', 'office', 'gym', 'salon'].map(k => call('GET', '/tours/' + k + '?photos=1')));
    for (const p of pages) { assert.equal(p.status, 200); const c = JSON.parse(p.text.match(/id="pt-cfg">(.*?)<\/script>/)[1]); assert.ok(c.scenes.length >= 2 && new Set(c.scenes.map(s => s.img)).size === c.scenes.length); assert.ok(p.text.includes('Example photos')); }
    for (const f of ['ext1', 'ext1-b', 'ext1-t']) assert.equal((await fetch(url + '/tours/img/' + f + '.webp')).headers.get('content-type'), 'image/webp', f); { const s = require('../server/tour-photos').roomOf({ src: 'book1', title: 'Library' }); assert.deepEqual([s.big, s.tall, s.win], ['/tours/img/book1-b.webp', '/tours/img/book1-t.webp', [.4, 1]]); assert.equal(require('../server/tour-photos').roomOf({ src: 'own', title: 'x' }).big, undefined); } assert.equal((await fetch(url + '/tours/img/..%2Fserver.js')).status, 404); assert.equal((await call('GET', '/tours/nothing')).status, 404);
    const house = async (q) => JSON.parse((await call('GET', '/tours/' + q)).text.match(/id="go-villa-cfg">(.*?)<\/script>/s)[1]).tour, mira = await house('villa'), nox = await house('forest?lang=bg'), elva = await house('chalet'), a = await house('preview?d=villa'), b = await house('preview?d=villa'), c = await house('preview?d=villa&s=77');
    assert.equal(mira.name, 'Villa Mira'); assert.equal(mira.house.site, 'sea'); assert.notEqual(a.seed, b.seed, 'every visit gets another house'); assert.equal(c.seed, 77); assert.ok(a.make.href.includes('house=' + a.seed));
    const own3 = await call('GET', '/tours/preview?lang=bg&d=' + encodeURIComponent('вила с басейн</script><script>alert(1)</script> през нощта')); assert.equal(own3.status, 200); assert.ok(!own3.text.includes('<script>alert') && own3.text.includes('"time":"night"') && own3.text.includes('басейн'));
    const own = await call('GET', '/tours/preview?lang=bg&photos=1&d=' + encodeURIComponent('вила с басейн</script><script>alert(1)</script> през нощта')); assert.equal(own.status, 200); assert.ok(!own.text.includes('<script>alert') && own.text.includes('"light":"night"') && own.text.includes('Басейнът'));
    const none = await fetch(url + '/tours/preview?d=qwertyzxcv', { redirect: 'manual' }); assert.ok(none.status === 302 && none.headers.get('location').includes('none=1'));
    assert.deepEqual([nox.name, nox.house.style, nox.house.site, nox.house.bunker, nox.house.cars], ['Къща Нокс', 'dark', 'forest', true, 2]); assert.deepEqual([elva.house.style, elva.house.site, elva.house.bunker, elva.time], ['chalet', 'snow', false, 'day']);
    { /* every example is a place built in 3D, with its own cover, and the words of a visitor make the same kind of place */
      const X = require('../server/tours-page').EXAMPLES, kinds = { villa: undefined, yacht: 'yacht', palace: 'palace', station: 'station', hotel: 'hotel', submarine: 'submarine', castle: 'castle', forest: undefined, reef: 'hotel', garage: 'garage', restaurant: 'restaurant', apartment: 'flat', bunker: 'bunker', stadium: 'stadium', chalet: undefined, office: 'office', gym: 'gym', salon: 'salon', church: 'church', mosque: 'mosque' };
      assert.deepEqual(Object.keys(X).sort(), Object.keys(kinds).sort()); for (const k in kinds) for (const l of ['', '?lang=bg']) assert.equal((await house(k + l)).house.place, kinds[k], k + l);
      const ship = await house('preview?d=' + encodeURIComponent('яхта 47 метра без хеликоптерна площадка, с басейн') + '&lang=bg'); assert.equal(ship.house.len, 47); assert.deepEqual(ship.house.extras, { heli: false, pool: true }); assert.ok(ship.tagline.startsWith('47 метра'));
      assert.equal((await house('preview?d=spaceship')).house.place, 'station'); }
    for (const k of Object.keys(require('../server/tours-page').EXAMPLES)) { assert.ok((await call('GET', '/sitemap.xml')).text.includes('/tours/' + k), k); assert.equal((await fetch(url + '/tours/img/' + require('../server/tours-page').EXAMPLES[k][5] + '.webp')).status, 200, k); }
  });
  await t.test('every named building is on /tours with a picture, and its link opens that building', async () => {
    const A = require('../server/tours-all'), N = require('../server/house-names'), fs = require('fs'), path = require('path'), en = (await call('GET', '/tours')).text, bg = (await call('GET', '/tours?lang=bg')).text;
    assert.equal(A.LIST.length, N.ROWS.length); assert.equal(new Set(A.LIST.map(A.pic)).size, A.LIST.length, 'a picture each'); assert.equal((en.match(/<li data-g=/g) || []).length, N.ROWS.length); for (const g of A.GROUPS) assert.ok(A.LIST.some(r => A.groupOf(r) === g[0]), g[0]);
    const missing = A.LIST.filter(r => !fs.existsSync(path.join(__dirname, '../media/tour', A.pic(r) + '.webp'))); assert.deepEqual(missing.map(r => r.en), []);
    for (const w of ['Джамия', 'Църква', 'Боулинг зала', 'Летище']) assert.ok(bg.includes('>' + w + '</a>'), w);
    for (const r of A.LIST.filter((x, i) => i % 41 === 0)) for (const l of [false, true]) { const h = await call('GET', A.href(r, l)), c = JSON.parse(h.text.match(/id="go-villa-cfg">(.*?)<\/script>/s)[1]); assert.equal(h.status, 200); assert.equal(c.tour.seed, A.seedOf(r.en)); assert.equal(c.tour.time, 'day'); if (c.tour.house.place) assert.equal(c.tour.house.place, r.kind, r.en); }
    const img = await fetch(url + '/tours/img/' + A.pic(A.LIST[0]) + '.webp'); assert.equal(img.headers.get('content-type'), 'image/webp');
  });
  await t.test('a scroll tour is finished with example photos when no AI picture service answers', async () => {
    const before = (await call('GET', '/api/my-sites', { auth: A })).json.credits.balance;
    const r = await call('POST', '/api/ai/ptour-create', { auth: A, body: { name: 'Hotel Denis', description: 'a boutique hotel with a big pool near the sea', fmtOpts: { look: 'photos' } } });
    assert.equal(r.status, 200, r.text);
    let st; for (let i = 0; i < 60; i++) { st = (await call('GET', '/api/ai/tour-status/' + r.json.id, { auth: A })).json; if (['done', 'failed'].includes(st.status)) break; await new Promise(x => setTimeout(x, 500)); }
    assert.equal(st.status, 'done', JSON.stringify(st) + log.slice(-900)); assert.ok(st.examples >= 5);
    await new Promise(x => setTimeout(x, 300));
    assert.equal((await call('GET', '/api/my-sites', { auth: A })).json.credits.balance, before - 20, 'only the lower price is kept');
    const html = (await call('GET', '/site/' + r.json.slug)).text; for (const x of ['>Example photos<', 'not this exact one']) assert.ok(html.includes(x), x + html.slice(-1500)); assert.ok(!html.includes('created by AI'), 'must not claim AI'); assert.ok(html.includes('GoldOffer picture walk') && html.includes('"v":['));
    const img = await fetch(url + '/site/' + r.json.slug + '/tour/img/2'); assert.equal(img.headers.get('content-type'), 'image/webp');
    const src = (await users.findOne({ _id: new mongoose.Types.ObjectId(r.json.id) })).aiPage.tour; assert.ok(src.ai === false && new Set(src.shots.map(x => x.src)).size === st.examples && src.real);
    assert.ok(html.includes('id="light"') && html.includes('id="sound"') && html.includes('id="ask"'));
    assert.equal((await call('POST', '/site/' + r.json.slug + '/tour/ask', { body: { name: 'Mira', email: 'no', text: 'Hi' } })).status, 400);
    const q = await call('POST', '/site/' + r.json.slug + '/tour/ask', { body: { name: 'Mira', email: 'mira@example.com', text: 'Is the pool heated?' } }); assert.equal(q.status, 200, q.text);
    const said = (await call('GET', '/api/conversations', { auth: A })).json; assert.ok(JSON.stringify(said).includes('Mira') && said.unread >= 1, 'the question reaches the owner');
    // The owner changes the finished tour
    const ed = (await call('GET', '/api/tours/' + r.json.id, { auth: A })).json; assert.ok(ed.scenes.length === st.examples); assert.equal((await call('GET', '/api/tours/' + r.json.id)).status, 401);
    const turned = [...ed.scenes].reverse().map((s, i) => ({ ...s, title: 'Stop ' + (i + 1), off: i === 1 })), sv = await call('PUT', '/api/tours/' + r.json.id, { auth: A, body: { tagline: 'By the sea', light: 'dusk', scenes: turned } }); assert.equal(sv.status, 200, sv.text);
    const pg = JSON.parse((await call('GET', '/site/' + r.json.slug)).text.match(/id="pt-cfg">(.*?)<\/script>/)[1]); assert.ok(pg.light === 'dusk' && pg.tagline === 'By the sea' && pg.scenes[0].title === 'Stop 1' && pg.scenes[1].title === 'Stop 3' && pg.scenes.length === ed.scenes.length - 1 && pg.scenes[0].img.endsWith('/' + turned[0].photo));
    assert.equal((await call('PUT', '/api/tours/' + r.json.id, { auth: A, body: { scenes: turned.map(s => ({ ...s, off: true })) } })).status, 400);
    for (const rooms of [[turned[0].photo, turned[2].photo], [turned[0].photo, 77]]) assert.equal((await call('POST', '/site/' + r.json.slug + '/tour/seen', { body: { rooms, end: rooms.length === 2 && rooms[1] !== 77 } })).status, 204);
    const cnt = (await call('GET', '/api/tours/' + r.json.id, { auth: A })).json; assert.deepEqual([cnt.visits, cnt.ends, cnt.scenes[0].seen, cnt.scenes[2].seen, cnt.scenes[3].seen], [2, 1, 2, 1, 0]);
    // The same tour of a house, made earlier, now opens as a walk through the house from the customer's words
    const id = { _id: new mongoose.Types.ObjectId(r.json.id) }; await users.updateOne(id, { $set: { siteName: 'vila denisss', 'aiPage.tour.description': '3flors villa with garage and 2 sportscar' }, $unset: { 'aiPage.tour.real': 1 } });
    const walk = (await call('GET', '/site/' + r.json.slug)).text; assert.ok(walk.includes('go-villa-cfg') && walk.includes('"floors":3,"cars":2') && !walk.includes('Example photos'));
    assert.equal((await users.findOne(id)).aiPage.format, 'ptour', 'nothing stored is changed'); await users.updateOne(id, { $set: { siteName: 'Hotel Denis' , 'aiPage.tour.description': 'a boutique hotel' } });
    const copy = await call('POST', `/api/my-sites/${r.json.id}/duplicate`, { auth: A }); assert.equal(copy.status, 200, copy.text);
    assert.equal((await fetch(url + '/site/' + copy.json.site.slug + '/tour/img/2')).status, 200);
  });
});
