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

function splitPage(html) {
  const assets = new Map();
  const add = (text, ext, type) => {
    const name = hashOf(text) + '.' + ext;
    if (!assets.has(name)) assets.set(name, pack(text, type));
    return '/assets/' + name;
  };
  let out = '', css = [];
  const flushCss = () => { if (css.length) { out += `<link rel="stylesheet" href="${add(css.join('\n'), 'css', 'text/css; charset=utf-8')}">`; css = []; } };
  const re = /<!--[\s\S]*?-->|<(style|script)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
  let pos = 0, m;
  while ((m = re.exec(html))) {
    const between = html.slice(pos, m.index);
    if (between.trim()) { flushCss(); out += between; }
    pos = re.lastIndex;
    const tag = String(m[1] || '').toLowerCase(), attrs = m[2] || '', body = m[3] || '';
    if (tag === 'style' && !/id="go-boot"|\bmedia\s*=/i.test(attrs) && cssIsBalanced(body)) { css.push(body); continue; }
    flushCss();
    // Only classic inline scripts: they keep running one by one, in the same place
    if (tag === 'script' && !/\b(?:src|type|async|defer)\b/i.test(attrs) && body.length >= MIN_SCRIPT) {
      out += `<script${attrs} src="${add(body, 'js', 'text/javascript; charset=utf-8')}"></script>`;
    } else out += m[0];
  }
  flushCss();
  return { page: pack(out + html.slice(pos), 'text/html; charset=utf-8'), assets };
}

function send(req, res, file, cacheControl) {
  res.set({ 'Content-Type': file.type, 'Cache-Control': cacheControl, ETag: file.etag });
  res.vary('Accept-Encoding');
  if (req.fresh) return res.status(304).end();
  const enc = req.acceptsEncodings(['br', 'gzip']);
  if (enc === 'br' || enc === 'gzip') { res.set('Content-Encoding', enc); return res.end(req.method === 'HEAD' ? undefined : file[enc]); }
  res.end(req.method === 'HEAD' ? undefined : file.raw);
}

module.exports = { splitPage, cssIsBalanced, send };
