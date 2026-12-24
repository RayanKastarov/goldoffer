'use strict';
// Google sign-in, WhatsApp/Viber numbers and the weekly email. Google and the mail service are replaced by a stand-in.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { chatNumber, waLink, viberLink } = require('../server/chat-links');
const { checkIdentity } = require('../server/google-auth');
const { siteKind } = require('../server/site-kind');
const { weeklyMail, weekKey } = require('../server/weekly-mail');

test('phone numbers for WhatsApp and Viber', () => {
  for (const v of ['0888 123 456', '0888123456', '+359 888 123 456', '00359888123456', '359888123456', '888123456', 'https://wa.me/359888123456', 'viber://chat?number=%2B359888123456']) assert.equal(chatNumber(v), '+359888123456', v);
  assert.equal(chatNumber('+44 20 7946 0958'), '+442079460958');
  assert.equal(chatNumber('  '), '');
  for (const v of ['my name', '123', 'javascript:alert(1)', '"><b>', '+0888123456']) assert.equal(chatNumber(v), null, v);
  assert.equal(waLink('+359888123456'), 'https://wa.me/359888123456');
  assert.equal(viberLink('+359888123456'), 'viber://chat?number=%2B359888123456');
});

test('the weekly email goes out only Monday to Wednesday, in the daytime', () => {
  assert.equal(weekKey(new Date('2026-12-28T07:00:00Z')), '2026-12-28'); // Monday 09:00 in Sofia
  assert.equal(weekKey(new Date('2026-12-30T07:00:00Z')), '2026-12-28');
  assert.equal(weekKey(new Date('2026-07-06T06:00:00Z')), '2026-07-06'); // summer time
  for (const d of ['2026-12-28T05:00:00Z', '2026-12-28T19:00:00Z', '2026-12-31T07:00:00Z', '2026-12-27T07:00:00Z']) assert.equal(weekKey(new Date(d)), '', d);
});

const token = (c) => 'x.' + Buffer.from(JSON.stringify(c)).toString('base64url') + '.y';
test('website categories', () => {
  assert.equal(siteKind({ siteKind: 'shop', category: 'Hair salon' }), 'shop', "the owner's choice wins");
  assert.equal(siteKind({ category: 'Hair salon' }), 'services');
  assert.equal(siteKind({ siteName: 'TopShoping' }), 'shop');
  assert.equal(siteKind({ category: 'Фотограф' }), 'portfolio');
  assert.equal(siteKind({ siteKind: 'x' }), 'other');
});

test('a Google identity is accepted only when it is meant for this site', () => {
  const ok = { iss: 'https://accounts.google.com', aud: 'me', nonce: 'n', exp: Date.now() / 1000 + 60, email_verified: true, sub: '1', email: 'A@Example.com', given_name: 'A' };
  const opt = { clientId: 'me', nonce: 'n' };
  assert.equal(checkIdentity(token(ok), opt).email, 'a@example.com');
  for (const bad of [{ iss: 'https://evil.example' }, { aud: 'other' }, { nonce: 'z' }, { exp: 1 }, { email_verified: false }, { email_verified: 'true' }, { sub: '' }, { email: 'x' }]) assert.equal(checkIdentity(token({ ...ok, ...bad }), opt), null, JSON.stringify(bad));
  assert.equal(checkIdentity('nonsense', opt), null);
});

const base = process.env.TEST_MONGODB_URI;
test('with a database', { skip: !base && 'TEST_MONGODB_URI is not set' }, async (t) => {
  const u = new URL(base); u.pathname = '/goldoffer_test_' + crypto.randomBytes(5).toString('hex');
  const conn = await mongoose.createConnection(u.toString()).asPromise(), users = conn.collection('users');
  const mails = [];
  const fake = http.createServer((req, res) => {
    let b = ''; req.on('data', d => { b += d; }).on('end', () => {
      res.setHeader('Content-Type', 'application/json');
      if (req.url === '/mail') { mails.push(JSON.parse(b)); return res.end('{}'); }
      const q = new URLSearchParams(b); if (!q.get('code_verifier')) { res.statusCode = 400; return res.end('{}'); }
      res.end(JSON.stringify({ id_token: token({ iss: 'https://accounts.google.com', aud: q.get('client_id'), exp: Date.now() / 1000 + 60, email_verified: true, ...JSON.parse(q.get('code')) }) }));
    });
  });
  await new Promise(r => fake.listen(0, '127.0.0.1', r));
  const port = 20000 + Math.floor(Math.random() * 20000), url = 'http://127.0.0.1:' + port, F = `http://127.0.0.1:${fake.address().port}`;
  const preload = `const a=require('axios');a.interceptors.request.use(c=>{if(/oauth2.googleapis/.test(c.url))c.url='${F}/token';if(/api.brevo/.test(c.url))c.url='${F}/mail';return c});`;
  const child = spawn(process.execPath, ['-e', preload + `require(${JSON.stringify(path.join(__dirname, '../server/server.js'))})`], { cwd: path.join(__dirname, '..'), stdio: ['ignore', 'pipe', 'pipe'],
    env: { PATH: process.env.PATH, PORT: String(port), MONGODB_URI: u.toString(), PUBLIC_BASE_URL: url, JWT_SECRET: 's', STRIPE_SECRET_KEY: 'sk_test_x', OWNER_EMAILS: 'nobody@example.com', GOOGLE_CLIENT_ID: 'me', GOOGLE_CLIENT_SECRET: 'x', BREVO_API_KEY: 'k', MAIL_FROM: 'G <g@example.com>' } });
  let log = ''; child.stdout.on('data', d => { log += d; }); child.stderr.on('data', d => { log += d; });
  t.after(async () => { child.kill(); fake.close(); await conn.dropDatabase(); await conn.close(); });
  for (let i = 0; ; i++) {
    try { if ((await (await fetch(url + '/api/health')).json()).checks.databaseReady) break; } catch (e) { /* starting */ }
    if (i > 100) throw new Error('server did not start\n' + log);
    await new Promise(r => setTimeout(r, 150));
  }
  const call = async (method, p, { auth, body, cookie } = {}) => {
    const r = await fetch(url + p, { method, redirect: 'manual', headers: { ...(auth ? { Authorization: 'Bearer ' + auth } : {}), ...(cookie ? { Cookie: cookie } : {}), 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (e) { /* page */ }
    return { status: r.status, json, text, to: r.headers.get('location'), set: r.headers.getSetCookie() };
  };
  const jar = (r, name) => (r.set.find(c => c.startsWith(name + '=')) || '').split(';')[0];
  const google = async (who, { state } = {}) => {
    const a = await call('GET', '/api/auth/google'), q = new URL(a.to).searchParams;
    const code = JSON.stringify({ nonce: q.get('nonce'), ...who });
    return call('GET', `/api/auth/google/callback?state=${encodeURIComponent(state || q.get('state'))}&code=${encodeURIComponent(code)}`, { cookie: jar(a, 'go_oauth') });
  };

  await t.test('new account, then the same account again', async () => {
    assert.equal((await call('GET', '/api/auth/providers')).json.google, true);
    const r = await google({ sub: 'g1', email: 'new@example.com', given_name: 'Ana' });
    assert.equal(r.to, url + '/login?google=1');
    assert.match(r.set.find(c => c.startsWith('go_ticket=')), /HttpOnly/i);
    const f = await call('POST', '/api/auth/google/finish', { cookie: jar(r, 'go_ticket') });
    assert.equal(f.json.user.email, 'new@example.com');
    assert.equal((await call('GET', '/api/auth/me', { auth: f.json.token })).status, 200);
    assert.equal((await call('GET', '/api/auth/me', { auth: jar(r, 'go_ticket').split('=')[1] })).status, 403, 'the ticket is not a session');
    await call('POST', '/api/auth/google/finish', { cookie: jar(await google({ sub: 'g1', email: 'changed@example.com' }), 'go_ticket') });
    assert.equal(await users.countDocuments(), 1);
  });
  await t.test('a password set by someone who never proved the email stops working', async () => {
    const hash = await require('bcryptjs').hash('attacker-pass', 4);
    await users.insertOne({ email: 'victim@example.com', password: hash, emailVerified: false });
    await users.insertOne({ email: 'real@example.com', password: hash, emailVerified: true });
    for (const [sub, email] of [['g2', 'victim@example.com'], ['g3', 'real@example.com']]) assert.equal((await google({ sub, email })).to, url + '/login?google=1');
    assert.notEqual((await users.findOne({ email: 'victim@example.com' })).password, hash);
    assert.equal((await users.findOne({ email: 'real@example.com' })).password, hash, 'a proven account keeps its password');
  });
  await t.test('forged answers are refused', async () => {
    assert.equal((await google({ sub: 'g9', email: 'z@example.com' }, { state: 'other' })).to, url + '/login?google=error');
    assert.equal((await google({ sub: 'g9', email: 'z@example.com', nonce: 'other' })).to, url + '/login?google=error');
    assert.equal((await google({ sub: 'g9', email: 'z@example.com', email_verified: false })).to, url + '/login?google=error');
    assert.equal((await google({ sub: 'g8', email: 'real@example.com' })).to, url + '/login?google=error', 'already linked to another Google account');
    assert.equal(await users.countDocuments({ email: 'z@example.com' }), 0);
    assert.equal((await call('POST', '/api/auth/google/finish')).status, 400);
  });
  const real = await users.findOne({ email: 'real@example.com' }), auth = jwt.sign({ id: real._id, tv: 0 }, 's');
  await t.test('WhatsApp and Viber buttons on the website', async () => {
    assert.equal((await call('PUT', '/api/site', { auth, body: { whatsapp: 'abc' } })).status, 400);
    const r = await call('PUT', '/api/site', { auth, body: { siteName: 'Real Shop', whatsapp: '0888 123 456', viber: '+359888123457', publish: true, lang: 'bg' } });
    assert.equal(r.json.user.whatsapp, '+359888123456');
    const page = (await call('GET', '/site/' + r.json.user.slug)).text;
    assert.ok(page.includes('https://wa.me/359888123456') && page.includes('viber://chat?number=%2B359888123457'));
    await call('PUT', '/api/site', { auth, body: { whatsapp: '' } });
    assert.ok(!(await call('GET', '/site/' + r.json.user.slug)).text.includes('wa.me/'));
  });
  await t.test('a website category is saved only by its owner', async () => {
    const mine = (await call('GET', '/api/my-sites', { auth })).json.sites[0];
    assert.equal((await call('PUT', '/api/my-sites/' + mine.id + '/kind', { auth, body: { kind: 'portfolio' } })).status, 200);
    assert.equal((await call('GET', '/api/my-sites', { auth })).json.sites[0].kind, 'portfolio');
    assert.equal((await call('PUT', '/api/my-sites/' + mine.id + '/kind', { auth, body: { kind: 'hacked' } })).status, 400);
    assert.equal((await call('PUT', '/api/my-sites/' + new mongoose.Types.ObjectId() + '/kind', { auth, body: { kind: 'shop' } })).status, 403);
    assert.equal((await call('PUT', '/api/my-sites/' + mine.id + '/kind', { body: { kind: 'shop' } })).status, 401);
  });
  await t.test('test email and switching the weekly email off', async () => {
    mails.length = 0;
    assert.equal((await call('POST', '/api/weekly-email/test', { auth })).status, 200);
    assert.equal(mails.length, 1); assert.match(mails[0].subject, /^Твоята седмица: /);
    const off = mails[0].headers['List-Unsubscribe'].slice(1, -1).replace(url, '');
    assert.equal((await call('GET', off)).status, 200);
    assert.equal((await call('GET', '/api/weekly-email', { auth })).json.on, true, 'opening the link changes nothing');
    assert.equal((await call('POST', off.replace(/k=./, 'k=~'))).status, 400);
    assert.equal((await call('POST', off)).status, 200);
    assert.equal((await call('GET', '/api/weekly-email', { auth })).json.on, false);
  });
  await t.test('every active owner gets one email a week', async () => {
    const any = () => new mongoose.Schema({}, { strict: false }), M = (n, c) => conn.model(n, any(), c), id = () => new mongoose.Types.ObjectId();
    const U = conn.model('U', new mongoose.Schema({ ownerId: mongoose.Schema.Types.ObjectId, email: String, weeklySent: String, weeklyDay: String }, { strict: false }), 'w_users'), Visit = M('V', 'w_visits');
    const now = new Date('2026-12-28T08:00:00Z'), out = [], a = id(), child = id(), quiet = id(), off = id(), fresh = id(), at = (d) => new Date(now - d * 864e5);
    await U.collection.insertMany([{ _id: a, email: 'a@x.bg', published: true, siteName: 'A' }, { _id: child, ownerId: a, email: 'c@x.bg', published: true, siteName: 'B' }, { _id: quiet, email: 'q@x.bg', published: true }, { _id: off, email: 'o@x.bg', published: true, weeklyOn: false }, { _id: fresh, email: 'f@x.bg', published: true, emailVerified: false }]);
    await Visit.collection.insertMany([[a, 1], [a, 2], [child, 3], [a, 9], [off, 1], [fresh, 1]].map(([sellerId, d]) => ({ sellerId, kind: 'view', createdAt: at(d) })));
    Object.assign(process.env, { BREVO_API_KEY: 'k', MAIL_FROM: 'g@example.com', JWT_SECRET: 's' });
    const app = { get() {}, put() {}, post() {} }, w = weeklyMail(app, { User: U, Visit, Order: M('O', 'w_o'), Appointment: M('A', 'w_a'), Conversation: M('C', 'w_c'), sendMail: async (m) => { out.push(m); return true; }, emailShell: (o) => JSON.stringify(o), esc: String, publicBase: 'https://x' });
    await w.tick(now); await w.tick(new Date(+now + 3e5)); await w.tick(new Date(+now + 864e5));
    assert.deepEqual(out.map(m => [m.to, m.subject]), [['a@x.bg', 'Your week: 3 visits, 0 orders']]);
    assert.match(out[0].text, /2 more visits/);
    await w.tick(new Date(+now + 7 * 864e5)); assert.equal(out.length, 2, 'and the next week again');
  });
});
