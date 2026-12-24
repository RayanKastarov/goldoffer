'use strict';
// Starts the real server against a real, EMPTY test database and a local stand-in for Stripe.
// TEST_MONGODB_URI=mongodb://127.0.0.1:27017 npm test     (skipped when the variable is missing)
// Every run uses its own new database and removes only that one.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const base = process.env.TEST_MONGODB_URI;
const SECRET = 'test-secret', HOOK = 'whsec_test';

test('server', { skip: !base && 'TEST_MONGODB_URI is not set' }, async (t) => {
  const dbName = 'goldoffer_test_' + crypto.randomBytes(5).toString('hex');
  const u = new URL(base); u.pathname = '/' + dbName;
  const conn = await mongoose.createConnection(u.toString()).asPromise();
  const users = conn.collection('users');

  // Stand-in for api.stripe.com
  let subStatus = 'active', stripeDown = false, userId = '';
  const fake = http.createServer((req, res) => {
    const reply = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
    if (stripeDown) return reply(400, { error: { type: 'invalid_request_error', message: 'down' } });
    if (req.url.startsWith('/v1/checkout/sessions/')) return reply(200, { id: 'cs_test_1', status: 'complete', payment_status: 'paid', subscription: 'sub_1', customer: 'cus_1', client_reference_id: userId, metadata: { plan: 'agency' } });
    if (req.url.startsWith('/v1/subscriptions/')) return reply(200, { id: 'sub_1', status: subStatus, metadata: { plan: 'agency' } });
    reply(404, { error: { message: 'unknown' } });
  });
  await new Promise(r => fake.listen(0, '127.0.0.1', r));

  const port = 20000 + Math.floor(Math.random() * 20000), url = 'http://127.0.0.1:' + port;
  const preload = `const S=require('stripe');const p=require.resolve('stripe');require.cache[p].exports=(k)=>S(k,{host:'127.0.0.1',port:${fake.address().port},protocol:'http',maxNetworkRetries:0});`;
  const child = spawn(process.execPath, ['-e', preload + `require(${JSON.stringify(path.join(__dirname, '../server/server.js'))})`], {
    cwd: path.join(__dirname, '..'), stdio: ['ignore', 'pipe', 'pipe'],
    env: { PATH: process.env.PATH, PORT: String(port), MONGODB_URI: u.toString(), JWT_SECRET: SECRET, STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_WEBHOOK_SECRET: HOOK, OWNER_EMAILS: 'nobody@example.com' }
  });
  let log = ''; child.stdout.on('data', d => { log += d; }); child.stderr.on('data', d => { log += d; });
  t.after(async () => { child.kill(); fake.close(); await conn.dropDatabase(); await conn.close(); });
  for (let i = 0; ; i++) {
    try { if ((await (await fetch(url + '/api/health')).json()).checks.databaseReady) break; } catch (e) { /* starting */ }
    if (i > 100) throw new Error('server did not start\n' + log);
    await new Promise(r => setTimeout(r, 150));
  }

  const call = async (method, p, { token, body, headers } = {}) => {
    const r = await fetch(url + p, { method, redirect: 'manual', headers: { ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body && (typeof body === 'string' ? body : JSON.stringify(body)) });
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (e) { /* page */ }
    return { status: r.status, json, text, headers: r.headers };
  };
  const hook = (type, object) => {
    const body = JSON.stringify({ id: 'evt_1', object: 'event', type, data: { object } }), ts = Math.floor(Date.now() / 1000);
    const sig = crypto.createHmac('sha256', HOOK).update(ts + '.' + body).digest('hex');
    return call('POST', '/api/stripe/webhook', { body, headers: { 'stripe-signature': `t=${ts},v1=${sig}` } });
  };
  const plan = async () => (await users.findOne({ _id: new mongoose.Types.ObjectId(userId) })).plan;

  const { insertedId } = await users.insertOne({ firstName: 'Test', email: 'owner@example.com', password: await bcrypt.hash('old-password', 4), plan: 'free', subscriptionStatus: 'trial', emailVerified: true, siteName: 'Test Bakery', slug: 'test-bakery', published: true });
  userId = String(insertedId);
  const login = (password) => call('POST', '/api/auth/login', { body: { email: 'owner@example.com', password } });
  let token;

  await t.test('login', async () => {
    assert.equal((await login('wrong')).status, 400);
    const r = await login('old-password'); assert.equal(r.status, 200); token = r.json.token;
    assert.equal((await call('GET', '/api/auth/me', { token })).status, 200);
    assert.equal((await call('GET', '/api/auth/me')).status, 401);
    assert.equal((await call('GET', '/api/auth/me', { token: 'x.y.z' })).status, 403);
  });

  await t.test('sessions from before this update stay valid; preview tickets are not a login', async () => {
    assert.equal((await call('GET', '/api/auth/me', { token: jwt.sign({ id: userId }, SECRET) })).status, 200);
    const ticket = (await call('POST', '/api/studio/ticket', { token })).json.ticket;
    assert.equal((await call('GET', '/api/auth/me', { token: ticket })).status, 403);
    assert.equal((await call('GET', '/site/test-bakery?studio=' + ticket)).status, 200);
  });

  await t.test('payment: active, cancelled, replayed, failed', async () => {
    const confirm = () => call('POST', '/api/stripe/confirm', { token, body: { sessionId: 'cs_test_1' } });
    assert.deepEqual((await confirm()).json, { active: true, plan: 'agency' }); assert.equal(await plan(), 'agency');
    assert.equal((await hook('customer.subscription.deleted', { customer: 'cus_1' })).status, 200); assert.equal(await plan(), 'free');
    subStatus = 'canceled';
    assert.deepEqual((await confirm()).json, { active: false }); assert.equal(await plan(), 'free');
    const done = { id: 'cs_test_1', status: 'complete', payment_status: 'paid', subscription: 'sub_1', customer: 'cus_1', client_reference_id: userId, metadata: { plan: 'pro' } };
    assert.equal((await hook('checkout.session.completed', done)).status, 200); assert.equal(await plan(), 'free');
    subStatus = 'active'; stripeDown = true;
    assert.equal((await hook('checkout.session.completed', done)).status, 500); assert.equal(await plan(), 'free');
    stripeDown = false;
    assert.equal((await hook('checkout.session.completed', done)).status, 200); assert.equal(await plan(), 'agency');
    assert.equal((await call('POST', '/api/stripe/webhook', { body: '{}', headers: { 'stripe-signature': 'bad' } })).status, 400);
  });

  await t.test('order takes stock and cannot oversell', async () => {
    const offer = await conn.collection('offers').insertOne({ userId: insertedId, title: 'Bread', price: 5 });
    const id = String(offer.insertedId);
    await conn.collection('goshopsettings').updateOne({ sellerId: insertedId }, { $set: { ['stock.' + id]: 1 } }, { upsert: true });
    const order = () => call('POST', '/site/test-bakery/order', { body: { consent: '1', offerId: id, customerName: 'Ana', customerContact: 'ana@example.com', contactType: 'email', contactValue: 'ana@example.com' } });
    const both = (await Promise.all([order(), order()])).map(r => r.status).sort();
    assert.deepEqual(both, [303, 409]);
    assert.equal(await conn.collection('orders').countDocuments({ userId: insertedId }), 1);
  });

  await t.test('an AI page cannot run its own scripts', async () => {
    await users.updateOne({ _id: insertedId }, { $set: { aiGenerated: true, aiPage: { html: '<h1>Hello bakery</h1><svg/onload=stealToken()><img src="/x"/onerror=stealToken()>', css: '', format: 'website' } } });
    const r = await call('GET', '/site/test-bakery'); assert.equal(r.status, 200);
    assert.match(r.text, /Hello bakery/); assert.doesNotMatch(r.text, /stealToken/);
  });

  await t.test('new password ends old sessions, also for extra websites', async () => {
    const sub = await users.insertOne({ firstName: 'Sub', email: 'sub@example.com', password: 'x', ownerId: insertedId, siteName: 'Second' });
    const second = await call('POST', `/api/my-sites/${sub.insertedId}/token`, { token }); assert.equal(second.status, 200);
    assert.equal((await call('GET', '/api/auth/me', { token: second.json.token })).status, 200);
    await users.updateOne({ _id: insertedId }, { $set: { resetTokenHash: crypto.createHash('sha256').update('reset').digest('hex'), resetExpires: new Date(Date.now() + 60000) } });
    const r = await call('POST', '/api/auth/reset', { body: { token: 'reset', password: 'new-password' } }); assert.equal(r.status, 200);
    assert.equal((await call('GET', '/api/auth/me', { token })).status, 403);
    assert.equal((await call('GET', '/api/auth/me', { token: second.json.token })).status, 403);
    assert.equal((await call('GET', '/api/auth/me', { token: r.json.token })).status, 200);
    assert.equal((await login('new-password')).status, 200);
  });

  await t.test('pages and their files', async () => {
    const home = await call('GET', '/'); assert.equal(home.status, 200);
    const files = [...new Set(home.text.match(/\/assets\/[a-f0-9]{16}\.(?:css|js)/g))]; assert.ok(files.length > 3);
    for (const f of files) { const r = await call('GET', f); assert.equal(r.status, 200); assert.match(r.headers.get('cache-control'), /immutable/); }
    assert.equal((await call('GET', '/', { headers: { 'If-None-Match': home.headers.get('etag'), 'Cache-Control': 'max-age=0' } })).status, 304);
    assert.equal((await call('GET', '/assets/nope.js')).status, 404);
  });
});
