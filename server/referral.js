'use strict';
// "Invite a friend": the friend gets points after confirming their email, the inviter after the friend publishes a website.
const crypto = require('crypto');
const POINTS = () => Math.max(1, Math.min(200, parseInt(process.env.REFERRAL_POINTS, 10) || 20));
const MONTHLY = () => Math.max(1, parseInt(process.env.REFERRAL_MONTHLY_MAX, 10) || 10); // rewarded friends per inviter
const cleanCode = (v) => (typeof v === 'string' && /^[a-z2-9]{8}$/.test(v) ? v : '');
// One mailbox is one friend: a+1@gmail.com and a.a@gmail.com are the same person
function mailbox(email) {
  const [name, host = ''] = String(email || '').toLowerCase().trim().split('@');
  const g = host === 'gmail.com' || host === 'googlemail.com';
  const n = name.split('+')[0];
  return (g ? n.replace(/\./g, '') : n) + '@' + (g ? 'gmail.com' : host);
}
const newCode = () => Array.from(crypto.randomBytes(8), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

function referral(app, { User, GOCredit, creditState, authenticateToken, familyOf, pushNote, publicBase }) {
  const keyOf = (email) => crypto.createHash('sha256').update('ref:' + mailbox(email)).digest('hex');
  // Each reward has its own name in the ledger, so it can never be paid twice
  async function give(root, name) {
    await creditState(root);
    const r = await GOCredit.updateOne({ sellerId: root._id, granted: { $ne: name } }, { $inc: { bonus: POINTS() }, $push: { granted: name } });
    return r.modifiedCount > 0;
  }
  // Called before a brand new account is saved
  async function attach(user, code) {
    code = cleanCode(code); if (!code || user.referredBy) return;
    const from = await User.findOne({ refCode: code, ownerId: null }).select('email');
    if (!from || String(from._id) === String(user._id) || mailbox(from.email) === mailbox(user.email)) return;
    const key = keyOf(user.email);
    if (await User.exists({ refKey: key, _id: { $ne: user._id } })) return;
    user.referredBy = from._id; user.refKey = key;
  }
  // Called once the email address is confirmed
  async function welcome(user) {
    try { if (user.referredBy && await give(user, 'ref-welcome')) await pushNote(user._id, 'system', 'ref-welcome', 'Welcome gift', `You got ${POINTS()} AI points because a friend invited you.`, '/ai-sites'); }
    catch (e) { console.error('[referral] welcome', e.message); }
  }
  async function settle(root) {
    const now = new Date(), month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    let left = MONTHLY() - await User.countDocuments({ referredBy: root._id, refPaidAt: { $gte: month } });
    if (left <= 0) return;
    const friends = await User.find({ referredBy: root._id, refPaidAt: null, emailVerified: { $ne: false } }).select('_id published firstName').limit(200).lean();
    for (const f of friends) {
      if (left <= 0) break;
      if (!f.published && !(await User.exists({ ownerId: f._id, published: true }))) continue;
      const paid = await give(root, 'ref:' + f._id);
      await User.updateOne({ _id: f._id, refPaidAt: null }, { $set: { refPaidAt: now } });
      if (paid) { left--; await pushNote(root._id, 'system', 'ref-' + f._id, 'Your friend made a website', `You got ${POINTS()} AI points. Thank you for the invite!`, '/settings'); }
    }
  }
  app.get('/api/referral', authenticateToken, async (req, res) => {
    try {
      const root = await familyOf(req.user.id); if (!root) return res.status(404).json({ message: 'Account not found.' });
      let code = root.refCode;
      for (let i = 0; !code && i < 5; i++) {
        try { const r = await User.findOneAndUpdate({ _id: root._id, refCode: null }, { $set: { refCode: newCode() } }, { returnDocument: 'after' }); code = r ? r.refCode : (await User.findById(root._id).select('refCode')).refCode; }
        catch (e) { if (e.code !== 11000) throw e; }
      }
      await settle(root);
      const [joined, rewarded] = await Promise.all([User.countDocuments({ referredBy: root._id, emailVerified: { $ne: false } }), User.countDocuments({ referredBy: root._id, refPaidAt: { $ne: null } })]);
      res.set('Cache-Control', 'no-store').json({ link: publicBase + '/?ref=' + code, points: POINTS(), monthly: MONTHLY(), joined, rewarded });
    } catch (e) { console.error('[referral]', e.message); res.status(500).json({ message: 'Could not load your invite link.' }); }
  });
  return { attach, welcome, settle };
}
module.exports = { referral, mailbox, cleanCode };
