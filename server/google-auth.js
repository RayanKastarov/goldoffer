'use strict';
// "Continue with Google": the server talks to Google itself, so no Google script runs on the page.
// 1) /api/auth/google sends the visitor to Google  2) Google returns to /callback with a code
// 3) the page asks /finish once for its session. Works only when GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set.
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

const b64 = (n) => crypto.randomBytes(n).toString('base64url');
const readCookie = (req, name) => {
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
};
// The id_token comes straight from Google over HTTPS, so its content is checked but not its signature
function checkIdentity(idToken, { clientId, nonce, now = Date.now() }) {
  let c;
  try { c = JSON.parse(Buffer.from(String(idToken).split('.')[1], 'base64url').toString('utf8')); } catch (e) { return null; }
  if (!c || !['https://accounts.google.com', 'accounts.google.com'].includes(c.iss)) return null;
  if (c.aud !== clientId || !nonce || c.nonce !== nonce || !(Number(c.exp) * 1000 > now)) return null;
  if (c.email_verified !== true || !c.sub || !/^\S+@\S+\.\S+$/.test(String(c.email || ''))) return null;
  return { sub: String(c.sub), email: String(c.email).toLowerCase().trim(), firstName: String(c.given_name || c.name || '').trim().slice(0, 80), lastName: String(c.family_name || '').trim().slice(0, 80) };
}

function mountGoogleAuth(app, { User, axios, bcrypt, limiter, publicBase, signToken, publicUser, onLogin, onNew = async () => {}, onConfirmed = async () => {} }) {
  const conf = () => ({ id: process.env.GOOGLE_CLIENT_ID || '', secret: process.env.GOOGLE_CLIENT_SECRET || '' });
  const ready = () => !!(conf().id && conf().secret && process.env.JWT_SECRET);
  const key = () => process.env.JWT_SECRET + ':google'; // tickets signed here can never pass as a login session
  const redirectUri = publicBase + '/api/auth/google/callback';
  const cookie = (maxAge) => ({ httpOnly: true, sameSite: 'lax', secure: /^https:/.test(publicBase), path: '/api/auth/google', maxAge });
  const clear = (res, name) => { const { maxAge, ...o } = cookie(0); res.clearCookie(name, o); };
  const back = (res, state) => res.redirect(302, publicBase + '/login?google=' + state);

  async function accountFor(p, ref) {
    let user = await User.findOne({ googleId: p.sub, ownerId: null });
    if (user) return user;
    user = await User.findOne({ email: p.email });
    if (user && (user.ownerId || (user.googleId && user.googleId !== p.sub))) return null;
    const fresh = !user || user.emailVerified === false;
    if (!user) user = new User({ email: p.email, password: await bcrypt.hash(b64(32), 10), firstName: p.firstName || p.email.split('@')[0], lastName: p.lastName, termsAcceptedAt: new Date(), emailVerified: true });
    else if (user.emailVerified === false) {
      // Someone typed this email before but never proved it is theirs: their password must not keep working
      user.password = await bcrypt.hash(b64(32), 10);
      user.firstName = p.firstName || user.firstName; user.lastName = p.lastName || user.lastName;
      user.emailVerified = true; user.verifyCodeHash = undefined; user.verifyExpires = undefined; user.termsAcceptedAt = new Date();
      user.tokenVersion = (user.tokenVersion || 0) + 1;
    }
    if (typeof user.password !== 'string') user.password = await bcrypt.hash(b64(32), 10);
    user.googleId = p.sub;
    if (fresh) await onNew(user, ref);
    await user.save();
    if (fresh) await onConfirmed(user);
    return user;
  }

  app.get('/api/auth/providers', (req, res) => res.set('Cache-Control', 'no-store').json({ google: ready() }));

  app.get('/api/auth/google', limiter, (req, res) => {
    if (!ready()) return back(res, 'off');
    const flow = { s: b64(18), n: b64(18), v: b64(32), r: String(req.query.ref || '').slice(0, 20) };
    res.cookie('go_oauth', jwt.sign(flow, key(), { expiresIn: '10m' }), cookie(10 * 60 * 1000));
    const q = new URLSearchParams({ client_id: conf().id, redirect_uri: redirectUri, response_type: 'code', scope: 'openid email profile', state: flow.s, nonce: flow.n,
      code_challenge: crypto.createHash('sha256').update(flow.v).digest('base64url'), code_challenge_method: 'S256', prompt: 'select_account' });
    res.set('Cache-Control', 'no-store').redirect(302, 'https://accounts.google.com/o/oauth2/v2/auth?' + q);
  });

  app.get('/api/auth/google/callback', limiter, async (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!ready()) return back(res, 'off');
    let flow; try { flow = jwt.verify(readCookie(req, 'go_oauth'), key()); } catch (e) { flow = null; }
    clear(res, 'go_oauth');
    if (req.query.error) return back(res, 'cancel');
    if (!flow || !flow.s || typeof req.query.state !== 'string' || req.query.state !== flow.s || typeof req.query.code !== 'string') return back(res, 'error');
    try {
      const r = await axios.post('https://oauth2.googleapis.com/token', new URLSearchParams({ code: req.query.code, client_id: conf().id, client_secret: conf().secret, redirect_uri: redirectUri, grant_type: 'authorization_code', code_verifier: flow.v }).toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 12000 });
      const who = checkIdentity(r.data && r.data.id_token, { clientId: conf().id, nonce: flow.n });
      const user = who && await accountFor(who, flow.r);
      if (!user) return back(res, 'error');
      res.cookie('go_ticket', jwt.sign({ gid: String(user._id) }, key(), { expiresIn: '2m' }), cookie(2 * 60 * 1000));
      back(res, '1');
    } catch (e) {
      console.error('Google login', e.response ? e.response.status + ' ' + JSON.stringify((e.response.data && e.response.data.error) || '') : e.message);
      back(res, 'error');
    }
  });

  app.post('/api/auth/google/finish', limiter, async (req, res) => {
    let t; try { t = jwt.verify(readCookie(req, 'go_ticket'), key()); } catch (e) { t = null; }
    clear(res, 'go_ticket');
    res.set('Cache-Control', 'no-store');
    try {
      const user = t && t.gid ? await User.findById(t.gid) : null;
      if (!user) return res.status(400).json({ message: 'Google sign-in expired. Please try again.' });
      await onLogin(user, req);
      res.json({ token: await signToken(user), user: publicUser(user) });
    } catch (e) { console.error('Google finish', e.message); res.status(500).json({ message: 'Login failed. Please try again.' }); }
  });
}
module.exports = { mountGoogleAuth, checkIdentity };
