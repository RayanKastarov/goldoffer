'use strict';
// index.html stays one file for editing, but visitors should not download 1.2 MB on every page.
// At start-up the large inline <style> and <script> blocks are moved, in their original order,
// into separate files whose names contain a hash of the content, so browsers can keep them for a year.
const crypto = require('crypto');
const zlib = require('zlib');

const MIN_SCRIPT = 2048;
const hashOf = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);

// A block with a missing or extra brace would change the rules of the next block when merged.
function cssIsBalanced(css) {
  const c = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/"(?:\\[\s\S]|[^"\\\n])*"|'(?:\\[\s\S]|[^'\\\n])*'/g, '');
  if (/\/\*|["']/.test(c)) return false;
  let depth = 0;
  for (const ch of c) {
    if (ch === '{') depth++;
    else if (ch === '}' && --depth < 0) return false;
  }
  return depth === 0 && /[};]\s*$|^\s*$/.test(c) && !/@import|@charset|@namespace/i.test(c);
}

function pack(text, type) {
  const raw = Buffer.from(text, 'utf8');
  return {
    type, raw, etag: '"' + hashOf(raw) + '"',
    gzip: zlib.gzipSync(raw, { level: 9 }),
    br: zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length } })
  };
}

// ---------- The first screen of the home page ----------
// home-css.json lists the rules the home page uses (made by tools/home-css.js). Those come first in one small file;
// the complete styles load right after it without holding the page back, and end up in their usual order.
const norm = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
const ruleKey = (sel) => hashOf(norm(sel)).slice(0, 8);
function eachRule(css, fn, out = []) {
  let i = 0;
  const skip = (j) => { // past a comment or a string
    if (css.startsWith('/*', j)) { const e = css.indexOf('*/', j + 2); return e < 0 ? css.length : e + 2; }
    if (css[j] === '"' || css[j] === "'") { const q = css[j]; for (j++; j < css.length && css[j] !== q; j++) if (css[j] === '\\') j++; return j + 1; }
    return j;
  };
  while (i < css.length) {
    let j = i, open = -1;
    for (; j < css.length;) { const k = skip(j); if (k !== j) { j = k; continue; } if (css[j] === '{') { open = j; break; } if (css[j] === ';') break; j++; }
    if (open < 0) { i = j + 1; continue; }
    const head = css.slice(i, open); let depth = 1; j = open + 1;
    for (; j < css.length && depth;) { const k = skip(j); if (k !== j) { j = k; continue; } if (css[j] === '{') depth++; else if (css[j] === '}') depth--; j++; }
    const body = css.slice(open + 1, j - 1), h = norm(head);
    if (/^@(media|supports|container|layer)/i.test(h)) { const inner = eachRule(body, fn, []); if (inner.length) out.push(h + '{' + inner.join('') + '}'); }
    else { const t = fn(h, body); if (t) out.push(t); }
    i = j;
  }
  return out;
}
function homeCss(blocks, keep) {
  const css = blocks.join('\n'), first = eachRule(css, (h, b) => (h[0] === '@' ? '' : keep.has(ruleKey(h)) ? h + '{' + b.trim() + '}' : ''));
  const text = first.join('\n'), uses = new Set(text.match(/[\w-]+/g));
  const fonts = eachRule(css, (h, b) => (/^@(-webkit-)?keyframes /i.test(h) && uses.has(h.split(' ')[1]) || /^@(font-face|property)/i.test(h) ? h + '{' + b + '}' : ''));
  return fonts.join('\n') + '\n' + text;
}

function splitPage(html, home) {
  const assets = new Map();
  const add = (text, ext, type) => {
    const name = hashOf(text) + '.' + ext;
    if (!assets.has(name)) assets.set(name, pack(text, type));
    return '/assets/' + name;
  };
  let out = '', css = [], late = []; const all = [];
  const flushCss = () => { if (css.length) { const tag = `<link rel="stylesheet" href="${add(css.join('\n'), 'css', 'text/css; charset=utf-8')}">`; late.push(tag); out += tag; css = []; } };
  const re = /<!--[\s\S]*?-->|<(style|script)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
  let pos = 0, m;
  while ((m = re.exec(html))) {
    const between = html.slice(pos, m.index);
    if (between.trim()) { flushCss(); out += between; }
    pos = re.lastIndex;
    const tag = String(m[1] || '').toLowerCase(), attrs = m[2] || '', body = m[3] || '';
    if (tag === 'style' && !/id="go-boot"|\bmedia\s*=/i.test(attrs) && cssIsBalanced(body)) { css.push(body); all.push(body); continue; }
    flushCss();
    // Only classic inline scripts: they keep running one by one, in the same place
    if (tag === 'script' && !/\b(?:src|type|async|defer)\b/i.test(attrs) && body.length >= MIN_SCRIPT) {
      out += `<script${attrs} src="${add(body, 'js', 'text/javascript; charset=utf-8')}"></script>`;
    } else out += m[0];
  }
  flushCss();
  out += html.slice(pos);
  const page = pack(out, 'text/html; charset=utf-8'); let first = page;
  if (home && home.length && late.length) {
    // The small file goes before all others: once the complete styles arrive they decide everything, exactly as on the other pages.
    let h = out; const small = `<link rel="stylesheet" href="${add(homeCss(all, new Set(home)), 'css', 'text/css; charset=utf-8')}">`;
    late.forEach((tag, i) => { h = h.replace(tag, () => (i ? '' : small) + tag.replace('>', ' media="print" onload="this.media=\'all\'">')); });
    h = h.replace(/<\/body>(?![\s\S]*<\/body>)/i, () => `<script>addEventListener('load',function(){dispatchEvent(new Event('resize'))})</script></body>`);
    first = pack(h, 'text/html; charset=utf-8');
  }
  return { page, home: first, assets };
}

function send(req, res, file, cacheControl) {
  res.set({ 'Content-Type': file.type, 'Cache-Control': cacheControl, ETag: file.etag });
  res.vary('Accept-Encoding');
  if (req.fresh) return res.status(304).end();
  const enc = req.acceptsEncodings(['br', 'gzip']);
  if (enc === 'br' || enc === 'gzip') { res.set('Content-Encoding', enc); return res.end(req.method === 'HEAD' ? undefined : file[enc]); }
  res.end(req.method === 'HEAD' ? undefined : file.raw);
}

module.exports = { splitPage, cssIsBalanced, send, eachRule, ruleKey, homeCss };
