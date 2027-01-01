'use strict';
// One translation request. A model that is gone (404) is left out and the next one is asked.
// After the model from the settings come models that cost nothing, and only then the paid spare one.
const FREE = ['google/gemma-4-31b-it:free', 'google/gemma-4-26b-a4b-it:free'];
const gone = new Map(); // model -> when it may be tried again
const isFree = (m) => /:free$/.test(m);
function models(env) { return [...new Set([env.OPENROUTER_MODEL || 'openai/gpt-4o-mini', ...FREE, env.OPENROUTER_FALLBACK_MODEL].map(x => String(x || '').trim()).filter(Boolean))]; }
async function translateCall(post, env, key, body, now = Date.now()) {
  let last = null; const list = models(env), open = list.filter(m => !(gone.get(m) > now));
  for (const model of open.length ? open : list) {
    try { return await post('https://openrouter.ai/api/v1/chat/completions', { model, ...body }, { headers: { Authorization: 'Bearer ' + key }, timeout: 60000 }); }
    catch (e) {
      const s = e.response && e.response.status; last = e;
      if (s === 404) gone.set(model, now + 6 * 3600 * 1000);
      else if (isFree(model) && (s === 429 || s >= 500)) gone.set(model, now + 60 * 1000); // a free model that is busy: the next one
      else throw e;
      console.warn('Translations: ' + model + ' answered ' + s + ', asking the next model');
    }
  }
  throw last;
}
module.exports = { translateCall, models, FREE, forget: () => gone.clear() };
