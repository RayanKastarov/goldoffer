'use strict';
// The owner changes a finished picture tour: titles, texts, order, hidden scenes, the line under the name and the light.
// A scene is known by its picture address, because an AI picture may still replace an example photo while the owner is editing.
const LIGHTS = ['photo', 'dusk', 'night'];
const sorted = (shots) => (shots || []).map((s, i) => ({ s, k: Number.isFinite(s.pos) ? s.pos : 100 + (Number.isFinite(s.n) ? s.n : i), i })).sort((a, b) => a.k - b.k || a.i - b.i).map(x => x.s);
const shown = (shots) => { const all = sorted(shots), on = all.filter(s => !s.off); return on.length ? on : all; };
function tourEdit(app, { mongoose, User, authenticateToken, familyOf, limiter, cleanStr }) {
  const find = async (req) => {
    if (!mongoose.isValidObjectId(req.params.id)) return null;
    const root = await familyOf(req.user.id), site = root && await User.findById(req.params.id);
    const t = site && site.aiPage && site.aiPage.format === 'ptour' && site.aiPage.tour;
    return t && String(site.ownerId) === String(root._id) && t.real && t.status === 'done' && (t.shots || []).length ? site : null;
  };
  const view = (site) => { const t = site.aiPage.tour; return { name: site.siteName, tagline: (t.plan && t.plan.tagline) || '', light: LIGHTS.includes(t.light) ? t.light : 'photo', scenes: sorted(t.shots).map(s => ({ photo: s.photo, img: '/site/' + encodeURIComponent(site.slug) + '/tour/img/' + s.photo, title: s.title || '', text: s.caption || '', off: !!s.off })) }; };
  const no = (res) => res.status(404).json({ message: 'This tour cannot be changed yet. Try again when it is finished.' });
  app.get('/api/tours/:id', authenticateToken, async (req, res) => {
    try { const site = await find(req); return site ? res.json(view(site)) : no(res); } catch (e) { console.error('[tour edit]', e.message); res.status(500).json({ message: 'Could not open the tour.' }); }
  });
  app.put('/api/tours/:id', authenticateToken, limiter, async (req, res) => {
    try {
      const site = await find(req); if (!site) return no(res);
      const b = req.body || {}, list = (Array.isArray(b.scenes) ? b.scenes : []).slice(0, 20).filter(x => x && Number.isInteger(x.photo)), set = { 'aiPage.tour.updatedAt': new Date() }, filters = [];
      if (list.length && list.every(x => x.off)) return res.status(400).json({ message: 'Please keep at least one scene.' });
      if (list.some(x => !cleanStr(x.title, 60))) return res.status(400).json({ message: 'Every scene needs a title.' });
      if (typeof b.tagline === 'string') set['aiPage.tour.plan.tagline'] = cleanStr(b.tagline, 80);
      if (LIGHTS.includes(b.light)) set['aiPage.tour.light'] = b.light;
      list.forEach((x, i) => { const f = 'aiPage.tour.shots.$[s' + i + '].'; set[f + 'title'] = cleanStr(x.title, 60); set[f + 'caption'] = cleanStr(x.text, 220); set[f + 'pos'] = i; set[f + 'off'] = !!x.off; filters.push({ ['s' + i + '.photo']: { $in: [x.photo % 100, x.photo % 100 + 100] } }); });
      await User.collection.updateOne({ _id: site._id }, { $set: set }, filters.length ? { arrayFilters: filters } : {});
      res.json(view(await User.findById(site._id)));
    } catch (e) { console.error('[tour edit]', e.message); res.status(500).json({ message: 'Could not save the tour. Please try again.' }); }
  });
}
module.exports = { tourEdit, sorted, shown };
