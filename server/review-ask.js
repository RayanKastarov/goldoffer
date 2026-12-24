'use strict';
// After an order is completed the customer gets one email with a private link to leave a review.
const crypto = require('crypto');
const T = {
  en: { subject: 'How was it? %s', head: 'How was it?', intro: 'Your order "%o" at %s is completed. Would you share how it went? It takes less than a minute.', btn: 'Leave a review', foot: 'You get this email once, because you ordered from this website.',
    h1: 'How was it?', lead: 'Your order: %o', rate: 'Your rating', name: 'Your name', note: 'Your name and review are shown on the website.', text: 'What should other customers know? (optional)', send: 'Send review', back: 'Back to %s',
    done: 'Thank you! Your review is on the website.', dup: 'You have already reviewed this website. Thank you!', bad: 'Choose from 1 to 5 stars and write your name.', wait: 'You can leave a review once the order is completed.', stars: ['Poor', 'Fair', 'Average', 'Good', 'Excellent'] },
  bg: { subject: 'Как мина? %s', head: 'Как мина?', intro: 'Поръчката ти „%o“ при %s е завършена. Ще споделиш ли как мина? Отнема по-малко от минута.', btn: 'Остави отзив', foot: 'Получаваш този имейл само веднъж, защото си поръчал/а от този сайт.',
    h1: 'Как мина?', lead: 'Поръчката ти: %o', rate: 'Твоята оценка', name: 'Твоето име', note: 'Името и отзивът ти се виждат на сайта.', text: 'Какво трябва да знаят другите клиенти? (по желание)', send: 'Изпрати отзива', back: 'Обратно към %s',
    done: 'Благодарим! Отзивът ти е на сайта.', dup: 'Вече си оставил/а отзив за този сайт. Благодарим!', bad: 'Избери от 1 до 5 звезди и напиши името си.', wait: 'Можеш да оставиш отзив, когато поръчката е завършена.', stars: ['Слабо', 'Става', 'Средно', 'Добре', 'Отлично'] }
};
const fill = (s, site, offer) => s.replace(/%[so]/g, m => (m === '%s' ? site : offer));
const mailOf = (order, isEmail) => { const c = (order.contacts || []).find(x => x.type === 'email' && isEmail(x.value)); return c ? String(c.value).trim().toLowerCase() : ''; };
const hashOf = (sellerId, mail) => crypto.createHash('sha256').update(String(sellerId) + ':' + mail).digest('hex');

function reviewAsk(app, { User, Order, Review, sendMail, emailShell, isEmail, esc, pageShell, siteBar, csp, limiter, publicBase, pushNote }) {
  const lang = (u) => T[u.siteLang === 'bg' ? 'bg' : 'en'];
  // Returns true when the review email replaces the usual "your order is now Completed" email
  async function ask(order) {
    const mail = mailOf(order, isEmail); if (!mail || !order.trackToken) return false;
    const seller = await User.findById(order.userId).select('siteName siteLang slug published').lean();
    if (!seller || !seller.slug || !seller.published || await Review.exists({ sellerId: seller._id, emailHash: hashOf(seller._id, mail) })) return false;
    const claimed = await Order.updateOne({ _id: order._id, reviewAsked: { $ne: true } }, { $set: { reviewAsked: true } }); // one email per order
    if (!claimed.modifiedCount) return false;
    order.reviewAsked = true;
    const t = lang(seller), link = `${publicBase}/review/${order.trackToken}`, intro = fill(t.intro, seller.siteName, order.offerTitle || '');
    void sendMail({ to: mail, subject: fill(t.subject, seller.siteName, ''), text: `${intro}\n${link}\n\n${t.foot}`, html: emailShell({ icon: '&#9733;', preheader: esc(intro), heading: ['', t.head], intro: ['', esc(intro)], buttonText: ['', t.btn], link, footnote: ['', t.foot] }) });
    return true;
  }
  const load = async (token) => {
    if (!/^[a-f0-9]{24}$/.test(token)) return null;
    const order = await Order.findOne({ trackToken: token }); if (!order || order.anonymized) return null;
    const seller = await User.findById(order.userId); if (!seller || !seller.slug) return null;
    const mail = mailOf(order, isEmail); if (!mail) return null;
    return { order, seller, hash: hashOf(seller._id, mail) };
  };
  function page(res, { order, seller }, state, status = 200) {
    const t = lang(seller), form = state === 'form' || state === 'bad';
    seller._gd = seller.design;
    const first = esc(String(order.customerName || '').trim().split(/\s+/)[0].slice(0, 60));
    const body = `${siteBar(seller, 'page')}<style>.rv-form{display:grid;gap:18px;max-width:520px;margin-top:26px}.rv-stars{border:0;padding:0;margin:0}.rv-stars legend{margin-bottom:8px;font-weight:600}.rv-stars div{display:flex;flex-direction:row-reverse;justify-content:flex-end}.rv-stars input{position:absolute;opacity:0;width:1px;height:1px}.rv-stars label{padding:0 6px 0 0;font-size:44px;line-height:1.1;cursor:pointer;opacity:.28}.rv-stars input:checked~label,.rv-stars label:hover,.rv-stars label:hover~label{opacity:1}.rv-stars input:focus-visible+label{outline:3px solid currentColor;outline-offset:2px;border-radius:8px}.rv-form>label{display:grid;gap:7px;font-weight:600}.rv-form :is(input[type=text],textarea){width:100%;box-sizing:border-box;padding:13px 14px;font:inherit;font-weight:400;border:1px solid rgba(127,127,127,.55);border-radius:10px;background:transparent;color:inherit}.rv-form small{font-weight:400;opacity:.8}</style>
<main class="wrap track"><p>${esc(seller.siteName)}</p><h1>${t.h1}</h1><p>${esc(fill(t.lead, '', order.offerTitle || ''))}</p>
${form ? `${state === 'bad' ? `<div class="ok bad" role="alert" style="margin-top:20px">${t.bad}</div>` : ''}<form class="rv-form" method="POST" action="/review/${order.trackToken}"><fieldset class="rv-stars"><legend>${t.rate}</legend><div>${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="rating" value="${n}" id="r${n}" required><label for="r${n}" title="${t.stars[n - 1]}"><span aria-hidden="true">&#9733;</span><span style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden">${n} - ${t.stars[n - 1]}</span></label>`).join('')}</div></fieldset>
<label>${t.name}<input type="text" name="name" required minlength="2" maxlength="60" value="${first}" autocomplete="given-name"><small>${t.note}</small></label><label>${t.text}<textarea name="comment" rows="4" maxlength="600"></textarea></label><div><button class="abtn pri" type="submit">${t.send}</button></div></form>`
    : `<div class="ok" role="status" style="margin-top:28px">${t[state]}</div><div class="actions"><a class="abtn pri" href="/site/${esc(seller.slug)}">${esc(fill(t.back, seller.siteName, ''))}</a></div>`}</main>`;
    res.status(status).set({ 'Content-Security-Policy': csp, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer' }).send(pageShell(seller, { title: `${t.h1} - ${seller.siteName}`, desc: t.h1, body, page: 'track' }));
  }
  app.get('/review/:token', limiter, async (req, res) => {
    try {
      const x = await load(req.params.token); if (!x) return res.status(404).send('Not found');
      if (x.order.status !== 'Completed') return page(res, x, 'wait');
      page(res, x, await Review.exists({ sellerId: x.seller._id, emailHash: x.hash }) ? 'dup' : 'form');
    } catch (e) { console.error('[review]', e.message); res.status(500).send('Server error'); }
  });
  app.post('/review/:token', limiter, async (req, res) => {
    try {
      const x = await load(req.params.token); if (!x) return res.status(404).send('Not found');
      if (x.order.status !== 'Completed') return page(res, x, 'wait', 409);
      const b = req.body || {}, rating = Number(b.rating), name = String(b.name || '').trim(), comment = String(b.comment || '').trim();
      if (!Number.isInteger(rating) || rating < 1 || rating > 5 || name.length < 2 || name.length > 60 || comment.length > 600) return page(res, x, 'bad', 400);
      try { await Review.create({ sellerId: x.seller._id, name, emailHash: x.hash, rating, comment, verified: true }); }
      catch (e) { if (e.code === 11000) return page(res, x, 'dup', 409); throw e; }
      await pushNote(x.seller._id, 'system', 'rv' + x.order._id, 'New review', `${name} gave ${rating} of 5 stars.`, '/reviews');
      page(res, x, 'done');
    } catch (e) { console.error('[review]', e.message); res.status(500).send('Server error'); }
  });
  return { ask };
}
module.exports = { reviewAsk };
