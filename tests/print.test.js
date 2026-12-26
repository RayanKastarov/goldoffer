'use strict';
// "Print it": the pages answer, a person sees only their own website, and the sheets have all their words in both languages.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawn } = require('child_process');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const K = require('../server/print-kit'), CLIENT = require('../server/print-client'), { LOOKS } = require('../server/site-design');
const file = (p) => path.join(__dirname, '..', p);

test('both languages have the same words, and every design has a sheet', () => {
  const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, shape(v[k])])) : typeof v);
  assert.deepEqual(shape(K.EN), shape(K.BG));
  const js = CLIENT({ u: K.EN, w: { en: K.EN.w, bg: K.BG.w } }); new Function(js);
  for (const l of Object.keys(LOOKS)) assert.match(js, new RegExp(`\\b${l}: '(top|disc|side|card)'`), l);
  for (const m of fs.readFileSync(file('index.html'), 'utf8').matchAll(/<img data-s="([a-z-]+)" src="\/media\/pk-/g)) for (const g of ['en', 'bg']) assert.ok(fs.existsSync(file(`media/pk-${m[1]}-${g}.avif`)), m[1]);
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
  const sign = (_id) => jwt.sign({ id: String(_id) }, 'test-secret'), mine = async (_id) => { const r = await fetch(url + '/api/print', { headers: _id ? { Authorization: 'Bearer ' + sign(_id) } : {} }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
  const person = async (x, list = []) => { const _id = new mongoose.Types.ObjectId(); await users.insertOne({ _id, firstName: 'A', lastName: 'B', password: 'secret-hash', emailVerified: true, email: _id + '@example.com', plan: 'free', subscriptionStatus: 'trial', createdAt: new Date(), ...x }); if (list.length) await offers.insertMany(list.map((o, i) => ({ userId: _id, order: i, createdAt: new Date(), ...o }))); return _id; };

  await t.test('the pages', async () => {
    const map = await (await fetch(url + '/sitemap.xml')).text();
    for (const [lang, p] of Object.entries(K.PATHS)) {
      const r = await fetch(url + p), x = await r.text(); assert.equal(r.status, 200); assert.ok(map.includes(`<loc>${url}${p}</loc>`)); assert.match(x, new RegExp(`<html lang="${lang}"`)); assert.match(x, new RegExp(`<link rel="canonical" href="${url}${p}">`));
      assert.equal((x.match(/<h1[ >]/g) || []).length, 1); assert.doesNotMatch(x, />undefined|\[object|NaN/); for (const m of x.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]);
    }
    const r = await fetch(url + '/print?lang=bg', { redirect: 'manual' }); assert.equal(r.status, 302); assert.equal(r.headers.get('location'), K.PATHS.bg);
  });
  await t.test('only your own website, and nothing private', async () => {
    assert.equal((await mine()).s, 401);
    const a = await person({ siteName: 'Лукчо', slug: 'lukcho', published: true, siteLang: 'bg', layout: 'poster', theme: 'ruby', phone: '0888', hours: 'Пн 9-18', bookingEnabled: true }, [{ title: 'Втора', price: 5 }, { title: 'С намаление', price: 20, salePrice: 15, images: ['https://x.example/a.jpg'] }, { title: 'Размери', price: 8, variants: [{ name: 'S', price: 8 }] }]);
    await person({ siteName: 'Other', slug: 'other', published: true }, [{ title: 'Foreign', price: 1 }]);
    const { s, j } = await mine(a); assert.equal(s, 200); assert.equal(j.live, true); assert.equal(j.url, url + '/site/lukcho'); assert.equal(j.lang, 'bg'); assert.equal(j.layout, 'poster'); assert.equal(j.book, true); assert.equal(j.look.a, '#ff0844'); assert.equal(j.white, false);
    assert.deepEqual(j.offers.map(o => [o.t, o.p, o.s, o.f, o.i]), [['Втора', 5, 5, 0, ''], ['С намаление', 20, 15, 0, 'https://x.example/a.jpg'], ['Размери', 8, 8, 1, '']]); assert.doesNotMatch(JSON.stringify(j), /secret-hash|@example\.com|Foreign/);
  });
  await t.test('a draft, an empty account, an AI website and the Agency plan', async () => {
    const d = (await mine(await person({ siteName: 'Draft', slug: 'draft', published: false }))).j; assert.equal(d.ready, true); assert.equal(d.live, false);
    assert.equal((await mine(await person({}))).j.ready, false);
    const ai = (await mine(await person({ siteName: 'AI', slug: 'ai', published: true, aiGenerated: true, aiPage: { html: '<h1>x</h1>', palette: { bg: '#101010', a: '#ff8800', text: '#ffffff', panel: '#202020' } } }))).j; assert.equal(ai.layout, ''); assert.equal(ai.look.bg.toLowerCase(), '#101010'); assert.equal(ai.look.a.toLowerCase(), '#ff8800');
    assert.equal((await mine(await person({ siteName: 'Big', slug: 'big', published: true, plan: 'agency', subscriptionStatus: 'active' }))).j.white, true);
  });
});
