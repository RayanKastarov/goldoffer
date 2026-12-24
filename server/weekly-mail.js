'use strict';
// Monday morning summary for site owners: visits, orders, bookings and messages of the last seven days.
const crypto = require('crypto');
const WEEK = 7 * 24 * 3600000;
const T = {
  en: { subject: (v, o) => `Your week: ${v} ${v === 1 ? 'visit' : 'visits'}, ${o} ${o === 1 ? 'order' : 'orders'}`, head: 'Your week in numbers', visits: 'Visits', orders: 'Orders', bookings: 'Bookings', messages: 'Conversations',
    intro: (v, o, d) => `This week you had ${v} ${v === 1 ? 'visit' : 'visits'} and ${o} ${o === 1 ? 'order' : 'orders'}.` + (d === null ? '' : d > 0 ? ` That is ${d} more visits than the week before.` : d < 0 ? ` That is ${-d} fewer visits than the week before.` : ' The same number of visits as the week before.'),
    tip: { share: 'Tip: share your link on Facebook, Instagram or Viber so more people see it.', orders: 'Tip: add clear prices and your WhatsApp or Viber, so people can ask right away.', good: 'Answer new messages quickly. It brings more orders.' },
    button: 'Open my dashboard', off: 'Stop these emails', foot: 'You get this once a week because you have a website on GoldOffer.' },
  bg: { subject: (v, o) => `Твоята седмица: ${v} ${v === 1 ? 'посещение' : 'посещения'}, ${o} ${o === 1 ? 'поръчка' : 'поръчки'}`, head: 'Твоята седмица в числа', visits: 'Посещения', orders: 'Поръчки', bookings: 'Резервации', messages: 'Разговори',
    intro: (v, o, d) => `Тази седмица имаше ${v} ${v === 1 ? 'посещение' : 'посещения'} и ${o} ${o === 1 ? 'поръчка' : 'поръчки'}.` + (d === null ? '' : d > 0 ? ` Това са с ${d} повече посещения от миналата седмица.` : d < 0 ? ` Това са с ${-d} по-малко посещения от миналата седмица.` : ' Толкова посещения имаше и миналата седмица.'),
    tip: { share: 'Съвет: сподели линка си във Facebook, Instagram или Viber, за да го видят повече хора.', orders: 'Съвет: сложи ясни цени и своя WhatsApp или Viber, за да могат хората да те питат веднага.', good: 'Отговаряй бързо на новите съобщения. Това носи повече поръчки.' },
    button: 'Отвори таблото', off: 'Спри тези имейли', foot: 'Получаваш това веднъж седмично, защото имаш сайт в GoldOffer.' }
};
function sofia(date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sofia', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short' }).formatToParts(date).map(x => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: Number(p.hour) * 60 + Number(p.minute), wd: p.weekday };
}
// The key of the week whose mails may go out now (its Monday), or '' outside Monday-Wednesday 08:30-20:00
function weekKey(date) {
  const n = sofia(date), back = { Mon: 0, Tue: 1, Wed: 2 }[n.wd];
  if (back === undefined || n.min < 510 || n.min >= 1200) return '';
  return new Date(Date.parse(n.day + 'T00:00:00Z') - back * 24 * 3600000).toISOString().slice(0, 10);
}

function weeklyMail(app, { User, Visit, Order, Appointment, Conversation, sendMail, emailShell, esc, publicBase, familyOf, authenticateToken, limiter }) {
  const DAY_CAP = Number(process.env.WEEKLY_MAIL_DAY_CAP) || 150; // leaves room for codes and order mails in a free mail plan
  const mailReady = () => !!((process.env.BREVO_API_KEY || process.env.RESEND_API_KEY) && process.env.MAIL_FROM);
  const sign = (id) => crypto.createHmac('sha256', process.env.JWT_SECRET + ':weekly').update(String(id)).digest('base64url').slice(0, 32);
  const offLink = (id) => `${publicBase}/weekly-email/off?u=${id}&k=${sign(id)}`;

  async function numbers(root, now) {
    const sites = await User.find({ $or: [{ _id: root._id }, { ownerId: root._id }], published: true }).select('siteName').lean();
    const ids = sites.map(s => s._id), since = new Date(now - WEEK), before = new Date(now - 2 * WEEK);
    const by = async (M, field, match) => new Map((await M.aggregate([{ $match: { [field]: { $in: ids }, ...match } }, { $group: { _id: '$' + field, n: { $sum: 1 } } }])).map(x => [String(x._id), x.n]));
    const at = { createdAt: { $gte: since } };
    const [v, o, b, m, old] = await Promise.all([by(Visit, 'sellerId', { kind: 'view', ...at }), by(Order, 'userId', at), by(Appointment, 'sellerId', at), by(Conversation, 'userId', { lastAt: { $gte: since } }),
      ids.length ? Visit.countDocuments({ sellerId: { $in: ids }, kind: 'view', createdAt: { $gte: before, $lt: since } }) : 0]);
    const rows = sites.map(s => { const k = String(s._id); return { name: s.siteName || 'Website', visits: v.get(k) || 0, orders: o.get(k) || 0, bookings: b.get(k) || 0, messages: m.get(k) || 0 }; });
    const sum = (f) => rows.reduce((a, r) => a + r[f], 0);
    return { rows, visits: sum('visits'), orders: sum('orders'), bookings: sum('bookings'), messages: sum('messages'), before: old };
  }
  function letter(root, n) {
    const t = T[root.lang === 'bg' ? 'bg' : 'en'], off = offLink(root._id), diff = n.before ? n.visits - n.before : null;
    const tip = n.visits < 20 ? t.tip.share : n.orders + n.bookings === 0 ? t.tip.orders : t.tip.good;
    const line = (r) => `${r.visits} · ${t.orders.toLowerCase()} ${r.orders} · ${t.bookings.toLowerCase()} ${r.bookings}`;
    const details = [['', t.visits, n.visits], ['', t.orders, n.orders], ['', t.bookings, n.bookings], ['', t.messages, n.messages]];
    if (n.rows.length > 1) n.rows.slice().sort((a, b) => b.visits - a.visits).slice(0, 10).forEach(r => details.push(['', r.name, `${t.visits.toLowerCase()} ${line(r)}`]));
    const intro = t.intro(n.visits, n.orders, diff);
    return {
      to: root.notifyEmail || root.email, subject: t.subject(n.visits, n.orders),
      headers: { 'List-Unsubscribe': `<${off}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
      text: `${intro}\n\n${details.map(d => d[1] + ': ' + d[2]).join('\n')}\n\n${tip}\n\n${publicBase}/dashboard\n\n${t.off}: ${off}`,
      html: emailShell({ icon: '&#128200;', preheader: esc(intro), heading: ['', t.head], intro: ['', esc(intro)], details, buttonText: ['', t.button], link: publicBase + '/dashboard',
        footnote: ['', `${tip}<br><br>${t.foot} <a href="${esc(off)}" style="color:#8b94a5;">${t.off}</a>`] })
    };
  }

  let busy = false;
  async function tick(date = new Date()) {
    const key = weekKey(date);
    if (busy || !key || !mailReady()) return 0;
    busy = true; let sent = 0;
    try {
      const today = sofia(date).day;
      let left = DAY_CAP - await User.countDocuments({ weeklyDay: today });
      const owners = await User.distinct('ownerId', { published: true, ownerId: { $ne: null } });
      const todo = await User.find({ ownerId: null, weeklyOn: { $ne: false }, emailVerified: { $ne: false }, weeklySent: { $ne: key }, $or: [{ published: true }, { _id: { $in: owners } }] }).select('_id').limit(400).lean();
      for (const { _id } of todo) {
        if (left <= 0 || sent >= 40) break;
        // Marked before sending: with two servers, or after a restart, nobody gets the same week twice
        const root = await User.findOneAndUpdate({ _id, weeklySent: { $ne: key } }, { $set: { weeklySent: key } }, { returnDocument: 'after' });
        if (!root) continue;
        try {
          const n = await numbers(root, date.getTime());
          if (!(n.visits + n.orders + n.bookings + n.messages + n.before)) continue; // nothing happened: no mail
          await User.updateOne({ _id }, { $set: { weeklyDay: today } }); left--;
          if (await sendMail(letter(root, n))) sent++;
        } catch (e) { console.error('Weekly mail', e.message); }
      }
    } catch (e) { console.error('Weekly mail tick', e.message); }
    busy = false;
    return sent;
  }

  app.get('/api/weekly-email', authenticateToken, async (req, res) => {
    try { const root = await familyOf(req.user.id); if (!root) return res.status(404).json({ message: 'Account not found.' }); res.json({ on: root.weeklyOn !== false, ready: mailReady() }); }
    catch (e) { res.status(500).json({ message: 'Could not load the settings.' }); }
  });
  app.put('/api/weekly-email', authenticateToken, async (req, res) => {
    try {
      const root = await familyOf(req.user.id); if (!root) return res.status(404).json({ message: 'Account not found.' });
      if (!req.body || typeof req.body.on !== 'boolean') return res.status(400).json({ message: 'Bad request.' });
      await User.updateOne({ _id: root._id }, { $set: { weeklyOn: req.body.on } }); res.json({ on: req.body.on });
    } catch (e) { res.status(500).json({ message: 'Could not save the settings.' }); }
  });
  app.post('/api/weekly-email/test', authenticateToken, limiter, async (req, res) => {
    try {
      const root = await familyOf(req.user.id); if (!root) return res.status(404).json({ message: 'Account not found.' });
      if (!mailReady() || !await sendMail(letter(root, await numbers(root, Date.now())))) return res.status(503).json({ message: 'The email could not be sent. Please try again later.' });
      res.json({ ok: true });
    } catch (e) { console.error('Weekly mail test', e.message); res.status(500).json({ message: 'The email could not be sent. Please try again later.' }); }
  });
  // A link in an email may be opened by a scanner, so only pressing the button (POST) changes anything
  const good = (req) => { const u = String(req.query.u || ''), k = Buffer.from(String(req.query.k || '')), w = Buffer.from(/^[a-f0-9]{24}$/.test(u) ? sign(u) : ''); return w.length > 0 && k.length === w.length && crypto.timingSafeEqual(k, w) ? u : ''; };
  const page = (h, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${h}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0d;color:#f4f1ea;font:17px/1.6 Arial,sans-serif;padding:24px;box-sizing:border-box}main{max-width:440px}h1{font-size:28px;line-height:1.2}p{color:#c9c5bc}button,a.b{display:inline-block;margin-top:10px;padding:14px 22px;border:0;border-radius:10px;background:#f4f1ea;color:#0b0b0d;font:600 16px Arial,sans-serif;text-decoration:none;cursor:pointer}</style></head><body><main><h1>${h}</h1>${body}</main></body></html>`;
  app.get('/weekly-email/off', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!good(req)) return res.status(400).send(page('This link is not valid', '<p>You can turn the weekly email off in Settings.</p><p>Линкът не е валиден. Можеш да спреш имейла от Настройки.</p>'));
    res.send(page('Stop the weekly email?', '<p>Да спрем ли седмичния имейл?</p><form method="post"><button>Stop it / Спри го</button></form>'));
  });
  app.post('/weekly-email/off', async (req, res) => {
    const u = good(req); if (!u) return res.status(400).send(page('This link is not valid', ''));
    try { await User.updateOne({ _id: u }, { $set: { weeklyOn: false } }); res.send(page('The weekly email is off', '<p>Седмичният имейл е спрян. Можеш да го включиш пак от Настройки.</p><a class="b" href="/">GoldOffer</a>')); }
    catch (e) { res.status(500).send(page('Please try again later', '')); }
  });
  return { tick };
}
module.exports = { weeklyMail, weekKey, letterTexts: T };
