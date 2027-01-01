'use strict';
const test = require('node:test'), assert = require('node:assert');
const { translateCall, models, FREE, forget } = require('../server/translate-call');
const fail = (s) => Object.assign(new Error('status ' + s), { isAxiosError: true, response: { status: s } });
const env = { OPENROUTER_MODEL: 'old/model', OPENROUTER_FALLBACK_MODEL: 'paid/spare' };
test('a model that is gone is left out; the free ones come before the paid spare', async () => {
  forget(); assert.deepEqual(models(env), ['old/model', ...FREE, 'paid/spare']); const asked = [];
  const post = async (u, b) => { asked.push(b.model); if (b.model === 'old/model') throw fail(404); return { data: b.model }; };
  assert.equal((await translateCall(post, env, 'k', { messages: [] })).data, FREE[0]); assert.deepEqual(asked, ['old/model', FREE[0]]);
  await translateCall(post, env, 'k', { messages: [] }); assert.deepEqual(asked.slice(2), [FREE[0]]); // the dead one is not asked again
});
test('a busy free model is passed over; no credit or a wrong key stops at once', async () => {
  forget(); const asked = []; const post = (codes) => async (u, b) => { asked.push(b.model); const s = codes[b.model]; if (s) throw fail(s); return { data: b.model }; };
  assert.equal((await translateCall(post({ 'old/model': 404, [FREE[0]]: 429 }), env, 'k', {})).data, FREE[1]);
  forget(); const empty = async (u, b) => { assert.equal(b.max_tokens, b.model === 'paid/spare' ? 9 : 8000); return { data: { choices: [{ message: { content: b.model === FREE[2] ? '["a"]' : '' } }] } }; }; assert.ok((await translateCall(empty, { OPENROUTER_MODEL: FREE[0] }, 'k', { max_tokens: 9 })).data.choices[0].message.content);
  forget(); asked.length = 0; await assert.rejects(translateCall(post({ 'old/model': 402 }), env, 'k', {}), /402/); assert.deepEqual(asked, ['old/model']);
  forget(); await assert.rejects(translateCall(post({ 'old/model': 404, ...Object.fromEntries(FREE.map(m => [m, 404])), 'paid/spare': 404 }), env, 'k', {}), /404/);
});
