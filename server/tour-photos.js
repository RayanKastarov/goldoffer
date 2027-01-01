'use strict';
// Example photos for the scroll tour. They step in when no free AI picture service answers, so a tour is always finished.
// Unsplash licence: free for commercial use. The tour page always says that these are example photos.
const fs = require('fs');
const path = require('path');
const { kindOf } = require('./place-plan');
const DIR = path.join(__dirname, '..', 'media', 'tour');
const PICS = { // tag -> files, best first
  home: { hall: ['off2'], stairs: ['live2', 'view1'], exterior: ['ext1', 'ext2', 'ext3', 'pool3', 'ext4'], pool: ['pool1', 'pool2', 'pool3'], garage: ['car3', 'car4'], garden: ['gard1', 'ext4', 'ext1'], living: ['live1', 'live3', 'live2'], kitchen: ['kit1', 'kit2'], bedroom: ['bed1', 'bed2'], bathroom: ['bath1', 'bath2'], view: ['view1', 'view2'], sea: ['sea1', 'view1'], mountain: ['hill1', 'view1'], gym: ['gym2', 'gym1'], cinema: ['film1'], library: ['book1'], office: ['off1', 'off3'] },
  flat: { stairs: ['live2'], living: ['live3', 'live2', 'live1'], kitchen: ['kit2', 'kit1'], bedroom: ['bed2', 'bed1'], bathroom: ['bath2', 'bath1'], view: ['view1'], office: ['off3'], garage: ['car3'], sea: ['sea1'], mountain: ['hill1'], gym: ['gym2'] },
  hotel: { exterior: ['hot1', 'hot4', 'view2'], pool: ['hot2', 'hot1', 'hot4'], bedroom: ['hot3', 'bed1', 'bed2'], hall: ['off2'], dining: ['eat1', 'eat2'], dish: ['eat3'], food: ['eat1', 'eat3', 'eat2'], bathroom: ['bath2', 'bath1'], view: ['hot4', 'view2'], sea: ['sea1'], mountain: ['hill1'], gym: ['gym1', 'gym2'], living: ['live2', 'off3'], garden: ['hot2'] },
  food: { dining: ['eat1', 'eat2'], bar: ['eat2'], dish: ['eat3'], food: ['eat3', 'eat1', 'eat2'], view: ['hot4'], living: ['eat1', 'eat2'] },
  shop: { exterior: ['shop1', 'shop2'], living: ['shop2', 'shop1'] },
  office: { hall: ['off2'], exterior: ['off1', 'off2', 'off3'], office: ['off1', 'off2', 'off3'], living: ['off3', 'off2', 'off1'] },
  gym: { gym: ['gym1', 'gym2'], exterior: ['gym2', 'gym1'] },
  garage: { garage: ['car3', 'car4', 'car2', 'car1'], exterior: ['ext3', 'car1'], living: ['off2'] },
  salon: { living: ['hair1', 'hair2', 'hair3'], exterior: ['shop1', 'off3'] }
};
const ORDER = ['exterior', 'pool', 'living', 'kitchen', 'bedroom', 'bathroom', 'view', 'food', 'garden', 'office', 'gym'];
const TAG = [
  ['', /workshop|cars? interior|reception/i], ['garage', /garage exterior/i], ['exterior', /exterior|storefront/i], ['dish', /dish|plate|ястие/i], ['hall', /corridor|hallway|коридор/i], ['bar', /\bbar interior/i],
  ['pool', /pool|басейн/i], ['garage', /garage|\bcars?\b|sports ?car|гараж|кол(а|и)\b/i], ['gym', /gym|fitness|фитнес/i], ['cinema', /cinema|theat|кино/i], ['library', /library|библиотек/i],
  ['kitchen', /kitchen|dining|кухн|трапезар/i], ['bathroom', /bath|spa\b|sauna|баня|спа\b/i], ['stairs', /stair|стълб/i], ['dining', /restaurant interior|ресторантът/i], ['living', /living|lounge|lobby|hall|interior|хол|дневна|интериор/i], ['bedroom', /bedroom|master|suite|\broom\b(?!s)|спалн|стая/i],
  ['office', /office|study|офис|кабинет/i], ['food', /food|dish|plate|restaurant|храна|ястие|ресторант/i], ['garden', /garden|lawn|yard|градина|двор/i],
  ['sea', /beach|sea\b|ocean|плаж|море/i], ['mountain', /mountain|lake|планин|езеро/i], ['view', /view|terrace|balcony|rooftop|sunset|тераса|балкон|гледка|покрив/i],
  ['exterior', /arrival|exterior|facade|entrance|outside|front|overview|фасада|вход|отвън/i]
];
const first = (list, text) => { const hit = list.find(([, re]) => re.test(text)); return hit ? hit[0] : ''; };
const placeKind = (text) => { const k = kindOf(text); return k === 'any' ? '' : k === 'clinic' ? 'office' : k; };

// Picks an unused photo for one scene, or '' when the description is not a place we have photos of
// exact: only a photo that shows this very scene
function pickPhoto(description, scene, used, exact) {
  const set = PICS[placeKind(description)]; if (!set) return '';
  const tag = first(TAG, String(scene || ''));
  for (const t of exact ? [tag] : [tag, ...ORDER]) for (const name of set[t] || []) if (!used.has(name)) { used.add(name); return name; }
  return '';
}
const readPhoto = (name) => ({ buf: fs.readFileSync(path.join(DIR, name + '.webp')), mime: 'image/webp' });
// Where the far wall and the vanishing point are in each photo (percent: point x, y, then left, top, right, bottom), for the walk into the picture
const ROOM = { bath1: [50, 50, 28, 22, 76, 82], bath2: [50, 50, 10, -40, 72, 96], bed1: [45, 50, 0, 0, 74, 92], bed2: [52, 48, 35, 12, 70, 78], book1: [86, 45, 82, 20, 97, 70], car3: [48, 58, -60, -60, 160, 94], car4: [60, 55, -60, -60, 160, 94], car1: [45, 45, -60, -60, 160, 88], car2: [47, 50, -60, -60, 160, 84], hair1: [50, 48, 4, 0, 96, 74], hair2: [30, 45, 6, 8, 52, 62], hair3: [40, 50, -60, -60, 160, 160], eat1: [55, 50, 28, 12, 72, 64], eat2: [50, 52, 30, 18, 68, 66], ext1: [50, 62, -10, -80, 110, 82], ext2: [45, 60, -10, -80, 110, 76], ext3: [40, 62, 5, -60, 110, 86], ext4: [50, 62, -30, -80, 130, 84], film1: [50, 47, 38, 20, 62, 55], gard1: [50, 38, -60, -60, 160, 40], gym1: [65, 42, 35, 14, 95, 62], gym2: [50, 50, 25, 14, 78, 64], hill1: [50, 52, -60, -60, 160, 56], hot1: [50, 50, -30, -60, 130, 62], hot2: [50, 55, -30, -60, 130, 62], hot3: [60, 45, 0, -20, 62, 60], hot4: [50, 56, 22, -60, 64, 68], kit1: [58, 48, 52, 16, 68, 62], kit2: [55, 45, -20, -20, 120, 70], live1: [47, 48, 36, 25, 62, 62], live2: [50, 50, 28, 18, 80, 62], live3: [50, 50, 12, -20, 78, 62], off1: [52, 50, 33, 22, 68, 58], off2: [51, 45, 46, 28, 57, 54], off3: [40, 45, 12, 4, 68, 66], pool1: [45, 60, -10, -30, 90, 70], pool2: [50, 58, -10, -60, 110, 78], pool3: [50, 60, -20, -80, 120, 72], sea1: [50, 43, -60, -80, 160, 44], shop1: [50, 50, 8, 10, 90, 84], view1: [50, 48, 14, 8, 86, 90], view2: [50, 50, -30, -80, 130, 66] };
// Sharper files of the example photos: -b for a big screen, -t for a tall phone, which only needs the part around the point of interest
const TALL = .6, winOf = (name) => { const x = Math.min(1 - TALL, Math.max(0, (ROOM[name] || [50])[0] / 100 - TALL / 2)); return [+x.toFixed(3), +(x + TALL).toFixed(3)]; };
const SHARP = new Set((() => { try { return fs.readdirSync(DIR).filter(f => f.endsWith('-t.webp')).map(f => f.slice(0, -7)); } catch (e) { return []; } })());
const sharpOf = (name) => SHARP.has(name) ? { big: '/tours/img/' + name + '-b.webp', tall: '/tours/img/' + name + '-t.webp', win: winOf(name) } : {};
const OUTSIDE = /arrival|exterior|pool|garden|view|beach|rooftop|terrace|outside|facade|\bcars?\b|garage|dish|plate|пристиган|басейн|градин|гледк|плаж|терас|фасад|кол[аи]|гараж|ястие/i;
const roomOf = (shot) => { const g = ROOM[shot && shot.src] || ((shot && typeof shot.outside === 'boolean' ? shot.outside : OUTSIDE.test(String(shot && shot.title))) ? [50, 55, -20, -80, 120, 74] : [50, 50, 30, 24, 70, 68]); return { v: [g[0] / 100, g[1] / 100], r: g.slice(2).map(x => x / 100), ...sharpOf(shot && shot.src) }; };
module.exports = { ROOM, winOf, roomOf, PICS, DIR, placeKind, pickPhoto, readPhoto };
