'use strict';
// The preview without an account, the link in the badge, the pages from the videos, the visitor totals and the quick first screen.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawn } = require('child_process');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { splitPage, eachRule, ruleKey, homeCss } = require('../server/page-assets');

test('the first screen gets its own small styles, and all styles still arrive in the same order', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), keep = require('../server/home-css.json');
  const { page, home, assets } = splitPage(html, keep), plain = page.raw.toString(), quick = home.raw.toString();
  const css = (h) => [...h.matchAll(/<link rel="stylesheet" href="\/assets\/([0-9a-f]+\.css)"([^>]*)>/g)];
  const all = css(plain), now = css(quick);
  assert.ok(all.every(m => !m[2]), 'other pages wait for their styles');
  assert.equal(now[0][2], '', 'the small file comes first and is waited for');
  assert.deepEqual(now.slice(1).map(m => m[1]), all.map(m => m[1]));
  assert.ok(now.slice(1).every(m => m[2].includes('media="print"') && m[2].includes("this.media='all'")));
  const size = (n) => assets.get(n).br.length;
  assert.ok(size(now[0][1]) < all.reduce((a, m) => a + size(m[1]), 0) / 2, 'and it is small');
  assert.equal(splitPage(html).home.etag, page.etag, 'without the list nothing changes');
});

test('style rules are read correctly', () => {
  const css = '/* } */a::before{content:"}{"}@media (max-width:9px){b{color:red}i{color:blue}}@keyframes spin{to{rotate:1turn}}@keyframes other{to{top:0}}u{animation:spin 1s}';
  const seen = []; eachRule(css, h => { seen.push(h); return ''; });
  assert.deepEqual(seen, ['a::before', 'b', 'i', '@keyframes spin', '@keyframes other', 'u']);
  const out = homeCss([css], new Set(['a::before', 'b', 'u'].map(ruleKey)));
  assert.match(out, /a::before\{content:"\}\{"\}/); assert.match(out, /@media \(max-width:9px\)\{b\{color:red\}\}/); assert.match(out, /keyframes spin/);
  assert.doesNotMatch(out, /blue|other/);
});

test('the name of the business is found in ordinary sentences', () => {
  const { called } = require('../server/guest-preview');
  for (const [text, name] of [['Пекарна Златен клас във Варна, козунак 12 лева', 'Златен клас'], ['искам сайт за пекарна Златен клас', 'Златен клас'], ['Ресторант Морска звезда край Бургас', 'Морска звезда'], ['Бар Fly 21 в София', 'Fly 21'], ['Фризьорски салон Ани 0888123456', 'Ани'],
    ['Golden Wheat Bakery in Varna, bread 2 euro', 'Golden Wheat Bakery'], ['A barber shop in Varna called Old Blade, haircut 15 euro', 'Old Blade'], ['a bakery called "Bread and Butter"', 'Bread and Butter'],
    ['Пекарна Варна', ''], ['Пекарна във Варна', ''], ['Магазин за дрехи', ''], ['Малка пекарна с домашен хляб', ''], ['A Bakery in Varna', ''], ['Italian Restaurant in Sofia', ''], ['', '']]) assert.equal(called(text), name, text);
});

const base = process.env.TEST_MONGODB_URI;
test('with a database', { skip: !base && 'TEST_MONGODB_URI is not set' }, async (t) => {
  const u = new URL(base); u.pathname = '/goldoffer_test_' + crypto.randomBytes(5).toString('hex');
  const conn = await mongoose.createConnection(u.toString()).asPromise(), users = conn.collection('users'), port = 20000 + Math.floor(Math.random() * 20000), url = 'http://127.0.0.1:' + port;
  let log = '';
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'server.js')], { cwd: path.join(__dirname, '..'), env: { PATH: process.env.PATH, PORT: String(port), MONGODB_URI: u.toString(), PUBLIC_BASE_URL: url, JWT_SECRET: 'test-secret', STRIPE_SECRET_KEY: 'sk_test_x', OWNER_EMAILS: 'owner@example.com' }, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.on('data', d => { log += d; }); child.stderr.on('data', d => { log += d; });
  t.after(async () => { child.kill(); await conn.dropDatabase(); await conn.close(); });
  for (let i = 0; ; i++) {
    try { if ((await (await fetch(url + '/api/health')).json()).checks.databaseReady) break; } catch (e) { /* starting */ }
    if (i > 100) throw new Error('server did not start\n' + log);
    await new Promise(r => setTimeout(r, 150));
  }
  const get = async (p, h = {}) => { const r = await fetch(url + p, { redirect: 'manual', headers: h }); return { status: r.status, to: r.headers.get('location'), type: r.headers.get('content-type'), csp: r.headers.get('content-security-policy') || '', robots: r.headers.get('x-robots-tag'), text: await r.text() }; };
  const id = () => new mongoose.Types.ObjectId(), sign = (_id) => ({ Authorization: 'Bearer ' + jwt.sign({ id: String(_id) }, 'test-secret') });
  const person = (x) => ({ firstName: 'A', lastName: 'B', password: 'x', isEmailVerified: true, emailVerified: true, createdAt: new Date(), updatedAt: new Date(), ...x });
  const owner = id(), other = id(), agency = id();
  await users.insertMany([person({ _id: owner, email: 'owner@example.com', slug: 'own-er', published: true, siteName: 'Own', refCode: 'abcdefgh' }), person({ _id: other, email: 'other@example.com', slug: 'oth-er', published: true, siteName: 'Oth' })]);

  await t.test('a preview is only a picture of a page: nothing is stored', async () => {
    const before = await users.countDocuments();
    for (const f of ['website', 'presentation', 'brochure', 'menu', 'card', 'estimator', 'showcase']) {
      const r = await get('/preview?f=' + f + '&d=' + encodeURIComponent('A bakery called Two Loaves, bread 2 euro <script>alert(1)</script>') + '&frame=1', { 'Sec-Fetch-Dest': 'iframe' });
      assert.equal(r.status, 200, f); assert.match(r.text, /Two Loaves/, f); assert.doesNotMatch(r.text, /<script>alert\(1\)/, f); assert.match(r.robots, /noindex/, f);
    }
    const direct = await get('/preview?d=Bakery', { 'Sec-Fetch-Dest': 'document' });
    assert.equal(direct.status, 302); assert.match(direct.to, /\/try\?d=Bakery/);
    assert.equal(await users.countDocuments(), before);
  });
  await t.test('the badge leads to the preview and remembers whose site it was', async () => {
    assert.match((await get('/from/own-er')).to, /\/try\?from=badge&ref=abcdefgh$/);
    assert.match((await get('/from/oth-er')).to, /\/try\?from=badge$/);
    assert.match((await get('/from/nobody')).to, /\/try\?from=badge$/);
  });
  await t.test('the pages from the videos exist, and a real site with the same address wins', async () => {
    for (const s of ['polar-scoops', 'boo-and-breakfast', 'one-palm-resort']) {
      const r = await get('/site/' + s); assert.equal(r.status, 200, s); assert.match(r.text, /Made up for our video/); assert.match(r.text, /\/try\?from=clip/); assert.match(r.robots, /noindex/);
    }
    await users.insertOne(person({ _id: agency, email: 'p@example.com', slug: 'polar-scoops', published: true, siteName: 'Real Polar' }));
    assert.match((await get('/site/polar-scoops')).text, /Real Polar/);
    assert.equal((await get('/site/toString')).status, 404);
  });
  await t.test('visitors are counted once a day, without anything personal, and only the owner sees it', async () => {
    const step = (b, ua = 'Mozilla/5.0 Phone') => fetch(url + '/api/step', { method: 'POST', headers: { 'User-Agent': ua, 'Content-Type': 'text/plain' }, body: b }).then(r => r.status);
    assert.equal(await step('visit clip'), 204);
    for (const b of ['visit', 'visit badge', 'account', 'made', 'n.visit', '{"a":1}', '']) await step(b);
    await step('visit', 'Googlebot/2.1'); await step('preview'); await step('visit badge', 'Mozilla/5.0 Laptop'); await step('visit evil', 'Mozilla/5.0 Tablet');
    await new Promise(r => setTimeout(r, 300));
    assert.equal((await get('/api/funnel')).status, 401); assert.equal((await get('/api/funnel', sign(other))).status, 404);
    const r = JSON.parse((await get('/api/funnel?days=7', sign(owner))).text), n = Object.fromEntries(r.steps.map(s => [s.key, s.n]));
    assert.deepEqual(n, { visit: 3, type: 0, preview: 1, signup: 0, account: 0, made: 0 }); assert.deepEqual(r.from, { badge: 1, clip: 1, invite: 0 });
    assert.doesNotMatch(JSON.stringify(await conn.collection('gofunnels').find().toArray()), /Mozilla|127\.0|example/);
  });
  await t.test('pictures of the home page', async () => {
    const r = await get('/media/w-house-t.avif'); assert.equal(r.status, 200); assert.equal(r.type, 'image/avif');
    for (const p of ['/media/w-house-t.webp']) assert.equal((await get(p)).status, 200);
    for (const p of ['/media/..%2fpackage.json', '/media/a.js', '/media/none.avif']) assert.equal((await get(p)).status, 404, p);
    const h = (await get('/')).text; for (const m of h.matchAll(/\/media\/[a-z0-9-]+\.(?:webp|avif)/g)) assert.ok(fs.existsSync(path.join(__dirname, '..', m[0])), m[0]);
  });
});
