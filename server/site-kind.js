'use strict';
// The category of a website in "Manage websites". The owner's choice always wins; until then it is guessed from the site's own words.
const KINDS = ['shop', 'services', 'portfolio', 'other'];
const WORDS = [
  ['portfolio', /portfolio|photograph|gallery|artist|architect|designer|cinema|film|villa|real estate|showcase|портфолио|фотограф|галери|художни|архитект|дизайнер|имоти|вила/i],
  ['shop', /shop|store|market|boutique|jewel|fashion|clothing|sneaker|furniture|electronics|toys|florist|bakery|e-?commerce|магазин|бижу|дрехи|мода|обувки|мебели|играчки|цветя|пекарна|пазар/i],
  ['services', /service|repair|salon|barber|hair|beauty|clinic|dentist|doctor|lawyer|consult|clean|plumb|electric|garage|mechanic|restaurant|cafe|café|hotel|gym|fitness|coach|tutor|agency|studio|spa\b|услуг|ремонт|салон|бръснар|фризьор|клиника|зъболекар|лекар|адвокат|консулт|почиств|сервиз|ресторант|кафе|хотел|фитнес|треньор|уроци|агенция|студио/i]
];
function siteKind(u) {
  if (KINDS.includes(u.siteKind)) return u.siteKind;
  for (const text of [u.category, u.siteName, u.sellerBio]) {
    const hit = text && WORDS.find(([, re]) => re.test(text));
    if (hit) return hit[0];
  }
  return 'other';
}
module.exports = { KINDS, siteKind };
