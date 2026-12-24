'use strict';
// Example photos for the scroll tour. They step in when no free AI picture service answers, so a tour is always finished.
// Unsplash licence: free for commercial use. The tour page always says that these are example photos.
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, '..', 'media', 'tour');
const PICS = { // tag -> files, best first
  home: { exterior: ['ext1', 'ext2', 'ext3', 'pool3', 'ext4'], pool: ['pool1', 'pool2', 'pool3'], garage: ['car3', 'car4'], garden: ['gard1', 'ext4', 'ext1'], living: ['live1', 'live2', 'live3'], kitchen: ['kit1', 'kit2'], bedroom: ['bed1', 'bed2'], bathroom: ['bath1', 'bath2'], view: ['view1', 'view2'], sea: ['sea1', 'view1'], mountain: ['hill1', 'view1'], gym: ['gym2', 'gym1'], cinema: ['film1'], library: ['book1'], office: ['off1', 'off3'] },
  flat: { living: ['live3', 'live2', 'live1'], kitchen: ['kit2', 'kit1'], bedroom: ['bed2', 'bed1'], bathroom: ['bath2', 'bath1'], view: ['view1'], office: ['off3'], garage: ['car3'], sea: ['sea1'], mountain: ['hill1'], gym: ['gym2'] },
  hotel: { exterior: ['hot1', 'hot4', 'view2'], pool: ['hot2', 'hot1', 'hot4'], bedroom: ['hot3', 'bed1', 'bed2'], food: ['eat1', 'eat3', 'eat2'], bathroom: ['bath2', 'bath1'], view: ['hot4', 'view2'], sea: ['sea1'], mountain: ['hill1'], gym: ['gym1', 'gym2'], living: ['live2', 'off3'], garden: ['hot2'] },
  food: { food: ['eat3'], exterior: ['eat2', 'eat1'], living: ['eat1', 'eat2'] },
  shop: { exterior: ['shop1', 'shop2'], living: ['shop2', 'shop1'] },
  office: { exterior: ['off1', 'off2', 'off3'], office: ['off1', 'off2', 'off3'], living: ['off3', 'off2', 'off1'] },
  gym: { gym: ['gym1', 'gym2'], exterior: ['gym2', 'gym1'] }
};
const ORDER = ['exterior', 'pool', 'living', 'kitchen', 'bedroom', 'bathroom', 'view', 'food', 'garden', 'office', 'gym'];
const KIND = [
  ['hotel', /hotel|resort|guest ?house|hostel|хотел|курорт/i], ['food', /restaurant|cafe|café|bistro|\bbar\b|pizzeria|ресторант|кафене|\bбар\b/i],
  ['flat', /apartment|penthouse|\bflat\b|studio apartment|апартамент|мезонет/i], ['home', /villa|house|home|chalet|cabin|mansion|property|вила|вилата|къща|\bдом|имот/i],
  ['shop', /shop|store|boutique|магазин|бутик/i], ['office', /office|cowork|офис/i], ['gym', /gym|fitness|фитнес/i]
];
const TAG = [
  ['pool', /pool|басейн/i], ['garage', /garage|\bcars?\b|sports ?car|гараж|кол(а|и)\b/i], ['gym', /gym|fitness|фитнес/i], ['cinema', /cinema|theat|кино/i], ['library', /library|библиотек/i],
  ['kitchen', /kitchen|dining|кухн|трапезар/i], ['bathroom', /bath|spa\b|sauna|баня|спа\b/i], ['living', /living|lounge|lobby|hall|interior|хол|дневна|интериор/i], ['bedroom', /bedroom|master|suite|\broom\b(?!s)|спалн|стая/i],
  ['office', /office|study|офис|кабинет/i], ['food', /food|dish|plate|restaurant|храна|ястие|ресторант/i], ['garden', /garden|lawn|yard|градина|двор/i],
  ['sea', /beach|sea\b|ocean|плаж|море/i], ['mountain', /mountain|lake|планин|езеро/i], ['view', /view|terrace|balcony|rooftop|sunset|тераса|балкон|гледка|покрив/i],
  ['exterior', /arrival|exterior|facade|entrance|outside|front|overview|фасада|вход|отвън/i]
];
const first = (list, text) => { const hit = list.find(([, re]) => re.test(text)); return hit ? hit[0] : ''; };
const placeKind = (text) => first(KIND, String(text || ''));

// Picks an unused photo for one scene, or '' when the description is not a place we have photos of
function pickPhoto(description, scene, used) {
  const set = PICS[placeKind(description)]; if (!set) return '';
  const tag = first(TAG, String(scene || ''));
  for (const t of [tag, ...ORDER]) for (const name of set[t] || []) if (!used.has(name)) { used.add(name); return name; }
  return '';
}
const readPhoto = (name) => ({ buf: fs.readFileSync(path.join(DIR, name + '.webp')), mime: 'image/webp' });
module.exports = { PICS, DIR, placeKind, pickPhoto, readPhoto };
