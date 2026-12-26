'use strict';
// "Use this website": the ready website becomes the person's own. No AI and no points.
// Nothing that already exists is overwritten: an empty account is filled in, a paid account gets one more website,
// and an account without room only gets the design (which can be brought back).
const crypto = require('crypto');
const { LOOKS } = require('./site-design');
const { COLORS } = require('./library/words');

function templatesUse(app, x) {
  const { demo, clean, User, Offer, Image, GOCalendar, ShopSetting, authenticateToken, familyOf, hasFeature, siteCap, limitsOf, offerLimitFor, uniqueSlug, signToken, publicUser, defaultHours, okId, base, useLimiter } = x;
  const sum = (u, offers) => crypto.createHash('sha256').update(JSON.stringify([u.siteName, u.city, u.phone, u.hours, u.sellerBio, u.layout, u.theme, u.siteLang, offers.map(o => [String(o._id), o.title, o.price, o.description, o.imageUrl])])).digest('base64').slice(0, 24);
  const offersOf = (id) => Offer.find({ userId: id }).sort({ order: 1, _id: 1 }).lean();
  const bare = async (u) => !u.published && !u.aiPage && !u.sellerBio && !u.logoUrl && !u.design && !(await Offer.exists({ userId: u._id }));
  // A website made here a moment ago and not touched anywhere else since then may be written again from the same form
  async function again(root, id) {
    if (!okId(id)) return null;
    const u = await User.findOne({ _id: id, $or: [{ _id: root._id }, { ownerId: root._id }] });
    if (!u || u.published || u.aiPage || !u.readySum) return null;
    return sum(u, await offersOf(u._id)) === u.readySum ? u : null;
  }
  async function room(req, id) {
    const root = await familyOf(req.user.id); if (!root) return null;
    const mine = id && await again(root, id); if (mine) return { root, mode: 'again', to: mine };
    if (await bare(root)) return { root, mode: 'fill', to: root };
    if (hasFeature(root, 'templateSites') && await User.countDocuments({ ownerId: root._id }) + 1 < siteCap(root)) return { root, mode: 'new' };
    const me = String(req.user.id) === String(root._id) ? root : await User.findById(req.user.id), to = [me, root].find(u => u && !u.aiPage);
    return to ? { root, mode: 'put', to } : { root, mode: 'full' };
  }

  app.get('/api/templates/room', authenticateToken, async (req, res) => {
    try {
      const r = await room(req, req.query.site); if (!r) return res.status(404).json({ message: 'Account not found.' });
      res.set('Cache-Control', 'no-store').json({ mode: r.mode, name: (r.to && r.to.siteName) || '', offers: offerLimitFor(r.root), plan: limitsOf(r.root).name });
    } catch (e) { console.error('[templates] room', e.message); res.status(500).json({ message: 'Could not load your account.' }); }
  });

  app.post('/api/templates/use', authenticateToken, useLimiter, async (req, res) => {
    let made = null;
    try {
      const b = req.body || {}, r = await room(req, b.site);
      if (!r) return res.status(404).json({ message: 'Account not found.' });
      if (!Object.hasOwn(LOOKS, String(b.l)) || !Object.hasOwn(COLORS, String(b.t || 'gold'))) return res.status(400).json({ message: 'Choose a design from the list.' });
      if (b.mode && b.mode !== r.mode) return res.status(409).json({ message: 'Your account changed in the meantime. Look at the button again.', mode: r.mode });
      if (r.mode === 'full') return res.status(402).json({ message: 'Your plan has no room for one more website.', upgrade: true });
      if (r.mode === 'put') {
        const old = { layout: r.to.layout || 'signature', theme: r.to.theme || 'gold' };
        r.to.layout = b.l; r.to.theme = b.t || 'gold'; await r.to.save();
        return res.json({ mode: 'put', old, token: await signToken(r.to), user: publicUser(r.to), url: r.to.published && r.to.slug ? `${base}/site/${r.to.slug}` : null });
      }
      const name = clean(b.n, 60); if (!name) return res.status(400).json({ message: 'Write the name of your business first.' });
      const str = (v) => (v === undefined || v === null ? '' : String(v));
      const d = demo({ k: String(b.k), l: b.l, t: b.t, lang: b.lang, n: name, c: str(b.c), p: str(b.p), a: str(b.a), h: str(b.h), b: b.b ? '1' : '0', o: JSON.stringify(Array.isArray(b.o) ? b.o : []) }, Math.min(4, offerLimitFor(r.root)));
      // Their own photos: only pictures that this account has uploaded here
      const mine = {}, PIC = /\/api\/image\/([0-9a-f]{24})$/;
      const sent = (Array.isArray(b.o) ? b.o : []).slice(0, 4).map((o, i) => [i, Array.isArray(o) && typeof o[3] === 'string' && o[3].startsWith(base + '/api/image/') && PIC.exec(o[3]) ? o[3] : '']).filter(p => p[1]);
      if (sent.length) {
        const family = [r.root._id, ...(await User.find({ ownerId: r.root._id }).select('_id').lean()).map(s => s._id)];
        const have = new Set((await Image.find({ _id: { $in: sent.map(p => PIC.exec(p[1])[1]) }, userId: { $in: family } }).select('_id').lean()).map(p => String(p._id)));
        for (const [i, link] of sent) if (have.has(PIC.exec(link)[1])) mine[i] = link;
      }
      let to = r.to;
      if (r.mode === 'new') {
        to = new User({
          firstName: r.root.firstName, lastName: r.root.lastName, email: `site-${r.root._id}-${Date.now().toString(36)}${crypto.randomBytes(2).toString('hex')}@sites.goldoffer.local`, password: r.root.password,
          subscriptionStatus: r.root.subscriptionStatus, plan: r.root.plan, ownerId: r.root._id, emailVerified: true, lang: r.root.lang || 'en', notifyEmail: r.root.notifyEmail || r.root.email
        });
        made = to._id;
      }
      const gone = r.mode === 'again' ? (await offersOf(to._id)).map(o => o._id) : [];
      Object.assign(to, { siteName: d.name, category: d.label, categoryLabel: d.label, city: d.city, phone: d.phone, hours: d.hours, sellerBio: d.about, layout: d.look, theme: d.theme, font: 'sans', siteLang: d.bg ? 'bg' : 'en', bookingEnabled: d.book, faqItems: d.faq });
      to.slug = await uniqueSlug(d.name, to._id);
      await to.save();
      const rows = d.offers.length ? await Offer.insertMany(d.offers.map((o, i) => { const pic = mine[o.i] || base + d.pics[o.i]; return { userId: to._id, title: o.title, price: o.price, description: o.text, imageUrl: pic, images: [pic], order: i, createdAt: new Date(Date.now() - i * 1000) }; })) : [];
      if (gone.length) await Offer.deleteMany({ _id: { $in: gone }, userId: to._id });
      const cal = await GOCalendar.findOne({ sellerId: to._id }).lean();
      if (d.book || cal) await GOCalendar.updateOne({ sellerId: to._id }, { $set: { enabled: d.book, ...(cal && cal.hours && Object.keys(cal.hours).length ? {} : { hours: defaultHours() }) } }, { upsert: true, setDefaultsOnInsert: true });
      if (d.book || cal) await ShopSetting.updateOne({ sellerId: to._id }, { $set: { slotsEnabled: d.book } }, { upsert: true, setDefaultsOnInsert: true });
      to.readySum = sum(to, rows); await to.save(); made = null;
      res.json({ mode: r.mode, site: { id: String(to._id), slug: to.slug, siteName: to.siteName, siteUrl: `${base}/site/${to.slug}` }, token: await signToken(to), user: publicUser(to) });
    } catch (e) {
      console.error('[templates] use', e.message);
      if (made) await Promise.all([User.deleteOne({ _id: made }), Offer.deleteMany({ userId: made }), GOCalendar.deleteMany({ sellerId: made }), ShopSetting.deleteMany({ sellerId: made })]).catch(() => {});
      res.status(500).json({ message: 'Could not create the website. Please try again.' });
    }
  });
}
module.exports = templatesUse;
