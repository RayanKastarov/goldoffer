'use strict';
// How many visitors go how far: opened the site, wrote an idea, saw the preview, opened sign-up, made an account, made a site.
// Only daily totals are stored. To count a visitor once a day, a scrambled mark lives in memory until midnight and is never written anywhere.
const crypto = require('crypto');
const STEPS = ['visit', 'type', 'preview', 'signup', 'account', 'made'], FROM = ['badge', 'clip', 'invite'];
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|monitor|uptime|headless|lighthouse|curl|wget|python|axios/i;

function funnel(app, { mongoose, authenticateToken, familyOf, isOwnerAcct, limiter, express }) {
  const Day = mongoose.models.GOFunnel || mongoose.model('GOFunnel', new mongoose.Schema({ _id: String, n: { type: Object, default: {} }, from: { type: Object, default: {} } }, { versionKey: false, minimize: false }));
  const today = () => new Date().toISOString().slice(0, 10);
  let day = '', salt = '', seen = new Set();
  function first(req, what) {
    const t = today(); if (t !== day) { day = t; salt = crypto.randomBytes(16).toString('hex'); seen = new Set(); }
    const k = crypto.createHash('sha256').update(salt + '|' + req.ip + '|' + (req.get('user-agent') || '') + '|' + what).digest('base64').slice(0, 16);
    if (seen.has(k) || seen.size > 60000) return false; seen.add(k); return true;
  }
  const add = (inc) => Day.updateOne({ _id: today() }, { $inc: inc }, { upsert: true }).catch(() => {});
  app.post('/api/step', limiter, express.text({ type: '*/*', limit: '200b' }), (req, res) => {
    res.status(204).end();
    const [s, from] = String(typeof req.body === 'string' ? req.body : '').split(' ');
    if (!['visit', 'type', 'preview', 'signup'].includes(s) || BOT.test(req.get('user-agent') || 'bot') || !first(req, s)) return;
    const inc = { ['n.' + s]: 1 }; if (s === 'visit' && FROM.includes(from)) inc['from.' + from] = 1; add(inc);
  });
  app.get('/api/funnel', authenticateToken, async (req, res) => {
    try {
      const root = await familyOf(req.user.id);
      if (!root || !isOwnerAcct(root)) return res.status(404).json({ message: 'Not found' });
      const n = Math.max(1, Math.min(90, parseInt(req.query.days, 10) || 30)), since = new Date(Date.now() - (n - 1) * 864e5).toISOString().slice(0, 10);
      const rows = await Day.find({ _id: { $gte: since } }).sort({ _id: 1 }).lean(), sum = Object.fromEntries(STEPS.map(k => [k, 0])), from = Object.fromEntries(FROM.map(k => [k, 0]));
      rows.forEach(r => { STEPS.forEach(k => { sum[k] += (r.n || {})[k] || 0; }); FROM.forEach(k => { from[k] += (r.from || {})[k] || 0; }); });
      res.set('Cache-Control', 'no-store').json({ days: n, steps: STEPS.map(k => ({ key: k, n: sum[k] })), from, since: rows.length ? rows[0]._id : null });
    } catch (e) { res.status(500).json({ message: 'The numbers could not be read. Try again.' }); }
  });
  return { account: () => add({ 'n.account': 1 }), made: () => add({ 'n.made': 1 }) };
}
module.exports = { funnel, STEPS };
