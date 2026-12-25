'use strict';
// Finds which style rules the home page uses and writes server/home-css.json.
// Run it with a local server after bigger changes to the home page:  node tools/home-css.js http://localhost:5000
// A rule missing from the list is not lost: it just arrives a moment later with the complete styles.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const { eachRule, ruleKey, cssIsBalanced } = require('../server/page-assets');
const base = process.argv[2] || 'http://localhost:5000', root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sels = new Set(); html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi, (m, a, css) => { if (cssIsBalanced(css)) eachRule(css, h => { if (h[0] !== '@') sels.add(h); return ''; }); return ''; });
const VIEWS = [{ viewport: { width: 1440, height: 900 } }, { viewport: { width: 900, height: 1100 } }, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }];
(async () => {
  const b = await chromium.launch(), used = new Set(), list = [...sels];
  await Promise.all(VIEWS.flatMap(o => [['en', '/'], ['bg', '/'], ['', '/'], ['en', '/try']].map(async ([lang, page]) => {
    const c = await b.newContext(o); await c.addInitScript(l => { try { if (l) { localStorage.setItem('goLang', l); localStorage.setItem('goInstall', 'done'); localStorage.setItem('go_clarity_consent_v1', 'rejected'); } } catch (e) { } }, lang);
    const p = await c.newPage();
    const look = async () => (await p.evaluate(list => {
      const far = (e) => e.closest('.view:not(.active),#goLegacyHome,[hidden]') && !e.matches('html,body');
      return list.filter(s => { const q = s.replace(/::?(?:before|after|hover|focus-visible|focus-within|focus|active|placeholder-shown|placeholder|marker|selection|backdrop|checked|disabled|-webkit-[a-z-]+|-moz-[a-z-]+)(?![\w-])/g, (m, at, all) => (at && !/[\s>+~,(]/.test(all[at - 1]) ? '' : '*')); try { return [...document.querySelectorAll(q)].some(e => !far(e)); } catch (e) { return true; } });
    }, list)).forEach(s => used.add(s));
    await p.goto(base + page, { waitUntil: 'commit' }); await p.waitForSelector('#v-home', { state: 'attached' }); await look();
    await p.waitForLoadState('load'); await look(); await p.waitForTimeout(1500); await look();
    // down the whole page, because parts get their styles only when they come into view
    const steps = page !== '/' ? 0 : await p.evaluate(() => Math.ceil(document.documentElement.scrollHeight / innerHeight));
    for (let i = 1; i <= steps; i++) { await p.evaluate(i => scrollTo(0, i * innerHeight), i); await p.waitForTimeout(250); if (i % 2 || i === steps) await look(); } await c.close();
  }))); await b.close();
  const out = [...used].map(ruleKey).filter((k, i, a) => a.indexOf(k) === i).sort();
  fs.writeFileSync(path.join(root, 'server', 'home-css.json'), JSON.stringify(out)); console.log(out.length + ' of ' + sels.size + ' rules are used on the home page');
})();
