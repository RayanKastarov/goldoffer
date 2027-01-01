'use strict';
// One translation request. A model that is gone (404) is left out and the next one is asked.
// After the model from the settings come models that cost nothing, and only then the paid spare one.
const FREE = ['google/gemma-4-31b-it:free', 'z-ai/glm-5.3:free', 'google/gemma-4-26b-a4b-it:free', 'nvidia/nemotron-3-ultra-550b-a55b:free'];
let served = '';
const gone = new Map(); // model -> when it may be tried again
const isFree = (m) => /:free$/.test(m);
function models(env) { return [...new Set([env.OPENROUTER_MODEL || 'openai/gpt-4o-mini', ...FREE, env.OPENROUTER_FALLBACK_MODEL].map(x => String(x || '').trim()).filter(Boolean))]; }
async function translateCall(post, env, key, body, now = Date.now()) {
  let last = null; const list = models(env), open = list.filter(m => !(gone.get(m) > now));
  for (const model of open.length ? open : list) {
    /* the free ones like to think first, and would use up the room for the answer */
    const ask = isFree(model) ? { model, ...body, max_tokens: 8000, reasoning: { enabled: false } } : { model, ...body };
    const send = (q) => post('https://openrouter.ai/api/v1/chat/completions', q, { headers: { Authorization: 'Bearer ' + key }, timeout: 60000 });
    try { const r = await send(ask).catch(e => { if (!ask.reasoning || !e.response || e.response.status !== 400) throw e; const { reasoning, ...rest } = ask; return send(rest); /* some cannot switch the thinking off */ });
      if (isFree(model) && r && r.data && (r.data.error || (r.data.choices && !String(((r.data.choices[0] || {}).message || {}).content || '').includes(']')))) throw Object.assign(new Error('no answer'), { response: { status: 502 } });
      if (served !== model) { served = model; console.info('Translations: ' + model + ' answers'); } return r; }
    catch (e) {
      const s = e.response && e.response.status; last = e;
      if (s === 404) gone.set(model, now + 6 * 3600 * 1000);
      else if (isFree(model) && (!s || s === 400 || s === 429 || s >= 500)) gone.set(model, now + 60 * 1000); // a free model that is busy: the next one
      else throw e;
      console.warn('Translations: ' + model + ' answered ' + s + ', asking the next model');
    }
  }
  throw last;
}
module.exports = { translateCall, models, FREE, forget: () => gone.clear() };
