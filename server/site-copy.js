'use strict';
// "Duplicate": a new website with the same look, texts, offers and working hours. Customers, orders, messages, reviews and the domain stay with the original.
const FIELDS = ['sellerBio', 'category', 'categoryLabel', 'siteKind', 'city', 'theme', 'layout', 'font', 'phone', 'address', 'hours', 'facebook', 'instagram', 'whatsapp', 'viber', 'logoUrl', 'bookingEnabled', 'announcementText', 'design', 'designDraft', 'faqItems', 'siteLang', 'aiGenerated', 'receptionist', 'brochure', 'aiPage'];
// Swaps old addresses and offer ids inside saved pages
function rewrite(v, swap) {
  if (typeof v === 'string') return swap(v);
  if (Array.isArray(v)) return v.map(x => rewrite(x, swap));
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) return Object.fromEntries(Object.entries(v).map(([k, x]) => [swap(k), rewrite(x, swap)]));
  return v;
}
function swapper(oldSlug, newSlug, ids) {
  const slug = oldSlug && new RegExp('/site/' + oldSlug.replace(/[^\w-]/g, '\\$&') + '(?![\\w-])', 'g');
  const re = ids.size ? new RegExp([...ids.keys()].join('|'), 'g') : null;
  return (s) => { if (slug) s = s.replace(slug, '/site/' + newSlug); return re ? s.replace(re, m => ids.get(m)) : s; };
}
function siteCopy(app, { mongoose, User, Offer, TourAsset, GOCalendar, ShopSetting, authenticateToken, limiter, familyOf, hasFeature, siteCap, uniqueSlug, okId, publicBase, cleanStr }) {
  app.post('/api/my-sites/:id/duplicate', authenticateToken, limiter, async (req, res) => {
    let made = null;
    try {
      if (!okId(req.params.id)) return res.status(400).json({ message: 'Site not found.' });
      const root = await familyOf(req.user.id);
      const src = root && await User.findOne({ _id: req.params.id, $or: [{ _id: root._id }, { ownerId: root._id }] }).lean();
      if (!src) return res.status(403).json({ message: 'Not allowed.' });
      if (!src.slug) return res.status(400).json({ message: 'Publish this website first, then duplicate it.' });
      if (!hasFeature(root, 'templateSites')) return res.status(402).json({ message: 'Duplicating websites requires the Pro or Agency plan.', upgrade: true });
      if (await User.countDocuments({ ownerId: root._id }) + 1 >= siteCap(root)) return res.status(402).json({ message: `Your plan allows ${siteCap(root)} websites. Delete one to make room.`, upgrade: true });
      const tour = src.aiPage && src.aiPage.tour;
      if (tour && ['queued', 'storyboard', 'images', 'videos'].includes(tour.status)) return res.status(409).json({ message: 'This tour is still being made. Duplicate it when it is ready.' });
      const offers = await Offer.find({ userId: src._id }).lean();
      const ids = new Map(offers.map(o => [String(o._id), String(new mongoose.Types.ObjectId())]));
      const sub = new User({
        firstName: root.firstName, lastName: root.lastName, email: `site-${root._id}-${Date.now().toString(36)}@sites.goldoffer.local`, password: root.password,
        subscriptionStatus: root.subscriptionStatus, plan: root.plan, ownerId: root._id, emailVerified: true, lang: root.lang || 'en', notifyEmail: root.notifyEmail || root.email,
        siteName: cleanStr((src.siteName || 'Website').slice(0, 50) + ' copy', 60), published: !!src.published
      });
      sub.slug = await uniqueSlug(src.slug + '-copy', sub._id);
      const swap = swapper(src.slug, sub.slug, ids);
      for (const f of FIELDS) if (src[f] !== undefined) sub[f] = rewrite(src[f], swap);
      // A copy made nothing with AI: it must not count towards limits, costs or refunds
      if (sub.aiPage && sub.aiPage.tour) { sub.aiPage.tour = { ...sub.aiPage.tour, seen: undefined, spent: null, cost: 0, refunded: true }; sub.markModified('aiPage'); }
      await sub.save(); made = sub._id;
      if (offers.length) await Offer.insertMany(offers.map(({ _id, __v, ...o }) => ({ ...o, _id: ids.get(String(_id)), userId: sub._id })));
      const [cal, shop] = await Promise.all([GOCalendar.findOne({ sellerId: src._id }).lean(), ShopSetting.findOne({ sellerId: src._id }).lean()]);
      if (cal) { const { _id, __v, ...c } = cal; await GOCalendar.create({ ...rewrite(c, swap), sellerId: sub._id }); }
      if (shop) { const { stock, soldOut, slotsEnabled, quickReplies, announcementText, faqItems } = shop; await ShopSetting.create({ ...rewrite({ stock: stock || {}, soldOut, quickReplies, announcementText, faqItems }, swap), slotsEnabled, sellerId: sub._id }); }
      for (const a of await TourAsset.find({ site: src._id }).select('_id').lean()) { // one at a time: films are large
        const { _id, __v, ...x } = await TourAsset.findById(a._id).lean(); await TourAsset.create({ ...x, data: Buffer.from(x.data.buffer || x.data), site: sub._id });
      }
      res.json({ ok: true, site: { id: String(sub._id), slug: sub.slug, siteName: sub.siteName, siteUrl: `${publicBase}/site/${sub.slug}` } });
    } catch (e) {
      console.error('[my-sites] duplicate', e.message);
      if (made) await Promise.all([User.deleteOne({ _id: made }), Offer.deleteMany({ userId: made }), GOCalendar.deleteMany({ sellerId: made }), ShopSetting.deleteMany({ sellerId: made }), TourAsset.deleteMany({ site: made })]).catch(() => {});
      res.status(500).json({ message: 'Could not duplicate the site.' });
    }
  });
}
module.exports = { siteCopy, rewrite, swapper };
