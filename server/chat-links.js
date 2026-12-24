'use strict';
// WhatsApp and Viber need the full international number. Bulgarian numbers may be typed the usual way (0888 123 456).
function chatNumber(value) {
  let v = String(value || '').trim().slice(0, 120);
  if (!v) return '';
  const link = v.match(/^(?:https?:\/\/)?(?:wa\.me\/|(?:api|web)\.whatsapp\.com\/send\/?\?(?:.*&)?phone=|viber:\/\/(?:chat|add)\/?\?number=)(?:%2B|\+)?(\d+)/i);
  if (link) v = '+' + link[1];
  else if (!/^[+\d\s().\/-]+$/.test(v)) return null;
  const plus = v.startsWith('+');
  let d = v.replace(/\D/g, '');
  if (!plus) {
    if (d.startsWith('00')) d = d.slice(2);
    else if (/^0\d{8,9}$/.test(d)) d = '359' + d.slice(1);
    else if (/^[89]\d{8}$/.test(d)) d = '359' + d;
  }
  return /^[1-9]\d{8,14}$/.test(d) ? '+' + d : null; // null: cannot be a real number
}
const waLink = (n) => 'https://wa.me/' + String(n).replace(/\D/g, '');
const viberLink = (n) => 'viber://chat?number=%2B' + String(n).replace(/\D/g, '');
module.exports = { chatNumber, waLink, viberLink };
