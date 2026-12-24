'use strict';
const assert = require('node:assert/strict');
const G = require('../server/pro-guards');
function fakeModel() {
  const rows = new Map();
  return {
    rows,
    async updateOne(filter, update, options = {}) {
      const k = String(filter.sellerId) + '|' + filter.day;
      const existing = rows.get(k);
      const cap = filter.count && filter.count.$lt;
      const min = filter.count && filter.count.$gt;
      if (existing === undefined) {
        if (!options.upsert) return { modifiedCount: 0, upsertedCount: 0 };
        rows.set(k, 1); return { modifiedCount: 0, upsertedCount: 1 };
      }
      if ((cap !== undefined && existing >= cap) || (min !== undefined && existing <= min)) {
        if (options.upsert) { const e = new Error('duplicate key'); e.code = 11000; throw e; }
        return { modifiedCount: 0, upsertedCount: 0 };
      }
      rows.set(k, existing + update.$inc.count);
      return { modifiedCount: 1, upsertedCount: 0 };
    }
  };
}
(async () => {
  assert.equal(typeof G.releaseQuota, 'function', 'releaseQuota must be exported');
  const m = fakeModel();
  assert.equal(await G.takeQuota(m, 'pro-user', 3, 'gen-2026-11'), true);
  assert.equal(await G.takeQuota(m, 'pro-user', 3, 'gen-2026-11'), true);
  assert.equal(await G.takeQuota(m, 'pro-user', 3, 'gen-2026-11'), true);
  assert.equal(await G.takeQuota(m, 'pro-user', 3, 'gen-2026-11'), false, '3/month cap');
  assert.equal(m.rows.get('pro-user|gen-2026-11'), 3);
  await G.releaseQuota(m, 'pro-user', 'gen-2026-11');
  assert.equal(await G.takeQuota(m, 'pro-user', 3, 'gen-2026-11'), true, 'failed request refunded');
  assert.equal(await G.takeQuota(m, 'pro-user', 3, 'gen-2026-12'), true, 'new month resets quota');
  for (let i = 0; i < 50; i++) assert.equal(await G.takeQuota(m, 'agency-user', 50, 'gen-2026-11'), true);
  assert.equal(await G.takeQuota(m, 'agency-user', 50, 'gen-2026-11'), false, '50/month cap');
  assert.equal(await G.takeQuota(m, 'free-user', 0, 'gen-2026-11'), false, 'zero cap rejected');
  assert.equal(await G.takeQuota(m, 'receptionist', 2), true, 'daily default works');
  console.log('PASS: Pro 3/month; Agency 50/month; refund; month reset; zero cap; daily default.');
})().catch(e => { console.error('FAIL:', e); process.exitCode = 1; });
