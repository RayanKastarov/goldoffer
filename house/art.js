/* Pictures for the walls, painted here for every house: no files, and no two houses have the same ones. */
import * as THREE from 'three';
const rnd = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const INKS = [['#e9dfcd', '#c8643c', '#26343f', '#d9a45b', '#7d8f86'], ['#efe9dd', '#1f2a37', '#a9b7b5', '#d0a98a', '#6d2f2a'], ['#f1ebe0', '#2f4a3c', '#c9b27c', '#8fa08a', '#1e1f22'], ['#ece7df', '#3b4f6b', '#c7c1b4', '#b5573c', '#e3c29a'], ['#f3efe7', '#1b1b1d', '#8a8378', '#cfc6b6', '#4d4a45']];
const paint = {
  /* soft fields of colour, one above the other */
  fields(x, w, h, c, r) { let y = h * .07; const n = 2 + (r() * 2 | 0); for (let i = 0; i < n; i++) { const H = (h * .86) * (i === n - 1 ? 1 - (y - h * .07) / (h * .86) : .25 + r() * .3); x.fillStyle = c[1 + i % 4]; for (let k = 0; k < 26; k++) { x.globalAlpha = .07; const e = (26 - k) * w * .0022; x.fillRect(w * .09 + e + r() * 2, y + e, w * .82 - 2 * e, H * .93 - 2 * e); } x.globalAlpha = 1; y += H; } },
  /* hills behind hills */
  hills(x, w, h, c, r) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c[0]); g.addColorStop(1, c[3]); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = c[1]; x.beginPath(); x.arc(w * (.3 + r() * .4), h * .3, w * .11, 0, 7); x.fill(); for (let k = 0; k < 5; k++) { const a = r() * 6, b = .008 + r() * .01, y0 = h * (.42 + k * .12); x.fillStyle = k % 2 ? c[2] : c[4]; x.globalAlpha = .45 + k * .11; x.beginPath(); x.moveTo(0, h); for (let i = 0; i <= w; i += 4) x.lineTo(i, y0 + Math.sin(i * b * 300 / w + a) * h * .05 + Math.sin(i * b * 900 / w + a * 2) * h * .018); x.lineTo(w, h); x.fill(); } x.globalAlpha = 1; },
  /* round and half-round shapes */
  shapes(x, w, h, c, r) { for (let i = 0; i < 6; i++) { const R = w * (.14 + r() * .2), px = w * (.22 + r() * .56), py = h * (.14 + i * .14); x.fillStyle = c[1 + i % 4]; x.globalAlpha = .9; x.beginPath(); if (r() < .5) x.arc(px, py, R, 0, 7); else { const a = (r() * 4 | 0) * Math.PI / 2; x.arc(px, py, R, a, a + Math.PI); } x.fill(); } x.globalAlpha = 1; x.strokeStyle = c[1]; x.lineWidth = w * .008; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(w * (.3 + r() * .4), h * (.3 + r() * .4), w * (.2 + r() * .22), r() * 6, r() * 6 + 3); x.stroke(); } },
  /* one branch with leaves */
  leaves(x, w, h, c, r) { const s = r() < .5 ? 1 : -1, P = (t) => [w * (.5 + s * .16 * Math.sin(t * 2.6 - .6)), h * (.9 - .78 * t)]; x.strokeStyle = c[1]; x.lineWidth = w * .009; x.beginPath(); for (let t = 0; t <= 1; t += .04) { const p = P(t); t ? x.lineTo(...p) : x.moveTo(...p); } x.stroke(); for (let i = 0; i < 13; i++) { const t = .12 + i * .068, p = P(t), d = i % 2 ? 1 : -1, L = w * (.30 - .16 * t) * (.85 + r() * .3), a = -Math.PI / 2 + d * (1.05 - .4 * t); x.save(); x.translate(...p); x.rotate(a); x.fillStyle = i % 5 === 2 ? c[2] : c[1]; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * .45, -L * .26, L, 0); x.quadraticCurveTo(L * .45, L * .26, 0, 0); x.fill(); x.strokeStyle = c[0]; x.lineWidth = w * .004; x.beginPath(); x.moveTo(L * .08, 0); x.lineTo(L * .92, 0); x.stroke(); x.restore(); } },
  /* wide brush strokes */
  strokes(x, w, h, c, r) { for (let i = 0; i < 4; i++) { const y = h * (.2 + i * .19), a = r() * 6, W = h * (.05 + r() * .06); x.strokeStyle = c[1 + i % 4]; for (let k = 0; k < 34; k++) { const o = (k / 33 - .5) * W * 2; x.globalAlpha = .25 + r() * .6; x.lineWidth = 1 + r() * W * .09; x.beginPath(); const s0 = w * (.1 + r() * .05), s1 = w * (.84 + r() * .08); for (let q = s0; q < s1; q += 6) { const yy = y + o + Math.sin(q / w * 3.4 + a) * h * .06; q === s0 ? x.moveTo(q, yy) : x.lineTo(q, yy); } x.stroke(); } x.globalAlpha = 1; } },
};
export const ART = 4;
const made = new Map();
/* one picture file with four paintings side by side, 3 wide : 4 high */
export function artTexture(seed, lite) {
  const key = seed + (lite ? 's' : ''); if (made.has(key)) return made.get(key);
  const w = lite ? 252 : 384, h = w / 3 * 4, c = document.createElement('canvas'); c.width = w * ART; c.height = h; const x = c.getContext('2d'), r = rnd(seed * 7 + 11), names = Object.keys(paint).sort(() => r() - .5), ink = INKS[r() * INKS.length | 0];
  for (let i = 0; i < ART; i++) { x.save(); x.beginPath(); x.rect(i * w, 0, w, h); x.clip(); x.translate(i * w, 0); x.fillStyle = '#f4f0e8'; x.fillRect(0, 0, w, h); const m = w * .1; x.beginPath(); x.rect(m, m, w - 2 * m, h - 2 * m); x.clip(); x.translate(m, m); x.fillStyle = ink[0]; x.fillRect(0, 0, w - 2 * m, h - 2 * m); paint[names[i % names.length]](x, w - 2 * m, h - 2 * m, ink, r); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; made.set(key, t); return t;
}
/* where the pictures hang on the free parts of a wall: [[centre, height of the picture, which one]] */
export function hang(a, b, seed) {
  const L = b - a, r = rnd(seed), out = []; if (L < 1.5) return out; const H = L > 2.2 ? 1.2 : .95, n = L < 2.9 ? 1 : L < 5 ? 2 : Math.min(3, L / 2.2 | 0), step = n > 1 ? H * .75 + .28 : 0; let k = r() * ART | 0;
  for (let i = 0; i < n; i++) out.push([(a + b) / 2 + (i - (n - 1) / 2) * step, H, k++ % ART]); return out;
}
