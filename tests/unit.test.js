'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { cleanTree } = require('../server/html-clean');
const { splitPage, cssIsBalanced } = require('../server/page-assets');
const { checkoutEntitlement } = require('../server/billing');

const same = (css) => css;

test('AI HTML: nothing that can run code survives', () => {
  for (const bad of [
    '<svg/onload=alert(1)>', '<img src="/x"/onerror=alert(1)>', '<img src=x onerror=alert(1)>', '<a href="java&#10;script:alert(1)">x</a>',
    '<a href="  javascript:alert(1)">x</a>', '<svg><a xlink:href="javascript:alert(1)">x</a></svg>', '<svg><animate attributeName="href" values="javascript:alert(1)"/></svg>',
    '<svg><foreignObject><img src=x onerror=alert(1)></foreignObject></svg>', '<svg><title><img src=x onerror=alert(1)></title></svg>',
    '<iframe srcdoc="<script>alert(1)</script>"></iframe>', '<math><mtext><img src=x onerror=alert(1)></mtext></math>',
    '<button formaction="javascript:alert(1)">x</button>', '<img src="//evil.example/x">', '<a href="/\\evil.example">x</a>', '<p title="{{OFFERS}}">x</p>'
  ]) {
    const out = cleanTree(bad, same);
    assert.doesNotMatch(out, /<[^>]*\son[a-z]+\s*=|javascript:|<script|<iframe|<foreignobject|<animate|<math|evil\.example|\{\{/i, bad + ' => ' + out);
  }
});

test('AI HTML: normal pages are kept', () => {
  const html = '<section class="hero" style="color:red"><h1>Здравей &amp; добре дошли</h1><img src="https://images.example/a.jpg" alt="a"><a href="/site/x/page/menu">Menu</a><a href="tel:+359">Call</a>{{OFFERS}}<svg viewBox="0 0 10 10"><linearGradient id="g"></linearGradient><path d="M0 0" fill="url(#g)"></path></svg></section>';
  assert.equal(cleanTree(html, same), html);
});

test('AI HTML: extreme nesting cannot crash the server', () => {
  assert.equal(typeof cleanTree('<b>'.repeat(20000), same), 'string');
});

test('page split keeps every rule and script, in order', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const { page, assets } = splitPage(html);
  let joined = page.raw.toString('utf8');
  for (const [name, a] of assets) {
    const body = a.raw.toString('utf8');
    assert.equal(zlib.brotliDecompressSync(a.br).toString('utf8'), body);
    if (name.endsWith('.js')) joined = joined.split(` src="/assets/${name}"></script>`).join('>' + '\u0001' + '</script>').replace('\u0001', () => body);
    else joined = joined.replace(`<link rel="stylesheet" href="/assets/${name}">`, () => `<style>${body}</style>`);
  }
  assert.doesNotMatch(joined, /"\/assets\//);
  const norm = (h) => h.replace(/<\/?style\b[^>]*>/g, '').replace(/\s+/g, '');
  assert.equal(norm(joined), norm(html));
  assert.ok(page.raw.length < html.length / 2);
});

test('only complete CSS blocks may be merged', () => {
  assert.ok(cssIsBalanced('a{color:red}@media(max-width:1px){b{content:"}"}}'));
  for (const css of ['a{color:red', 'a{}}', '@import "x";a{}', 'a{}/* open', 'a{} b']) assert.ok(!cssIsBalanced(css), css);
});

test('paid plan follows the subscription, not the old payment', async () => {
  const plans = { free: {}, pro: {}, agency: {} };
  const paid = { status: 'complete', payment_status: 'paid', subscription: 'sub_1', metadata: { plan: 'agency' } };
  const stripe = (status, metadata) => ({ subscriptions: { retrieve: async () => ({ status, metadata }) } });
  assert.deepEqual(await checkoutEntitlement(stripe('active'), paid, plans), { live: true, plan: 'agency' });
  assert.deepEqual(await checkoutEntitlement(stripe('active', { plan: 'pro' }), paid, plans), { live: true, plan: 'pro' });
  for (const s of ['canceled', 'unpaid', 'incomplete', 'incomplete_expired', 'paused']) assert.equal((await checkoutEntitlement(stripe(s), paid, plans)).live, false, s);
  assert.equal((await checkoutEntitlement(stripe('active'), { ...paid, payment_status: 'unpaid' }, plans)).live, false);
  assert.equal((await checkoutEntitlement(stripe('active'), { ...paid, subscription: null }, plans)).live, false);
  await assert.rejects(checkoutEntitlement({ subscriptions: { retrieve: async () => { throw new Error('down'); } } }, paid, plans));
});

test('a new website is in English unless a language is written', () => {
  const { writtenLanguage: w } = require('../server/written-lang');
  for (const t of ['искам вила с басейн и гараж', 'Bulgarian restaurant in Sofia', 'магазин на български продукти', 'a shop in german style', '', null]) assert.equal(w(t), '', String(t));
  assert.deepEqual(['сайт на български за пицария', 'направи го на немски език', 'A villa site in Bulgarian', 'write it in German, with photos', 'сайтът да е на български\nVilla Lang'].map(w), ['bg', 'de', 'bg', 'de', 'bg']);
});
