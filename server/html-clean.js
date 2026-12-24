'use strict';
// Second, parser-based pass over AI-written HTML. Regular expressions alone can be bypassed
// (for example <svg/onload=...>), so the markup is parsed the way a browser does it and
// everything that could run code is removed from the resulting tree.
const cheerio = require('cheerio');

const DROP = new Set(['script', 'style', 'iframe', 'frame', 'frameset', 'object', 'embed', 'applet', 'link', 'meta', 'base',
  'form', 'input', 'button', 'textarea', 'select', 'template', 'noscript', 'noembed', 'noframes', 'xmp', 'plaintext', 'math',
  'foreignobject', 'animate', 'animatemotion', 'animatetransform', 'set', 'portal']);
// Buttons are harmless without scripts: keep them, but only as plain buttons.
DROP.delete('button');
const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'poster', 'data', 'background', 'cite', 'longdesc']);
const BLOCKED_ATTRS = new Set(['srcdoc', 'action', 'formaction', 'ping', 'http-equiv', 'is', 'slot']);
const SAFE_URL = /^(?:#|\/(?![\/\\])|https:\/\/|mailto:|tel:)/i;
const plainUrl = (v) => String(v || '').replace(/[\u0000-\u0020\u007f-\u00a0]+/g, '');

function cleanTree(html, cleanCss) {
  // Absurdly deep nesting exhausts the stack: such a page is refused instead of breaking the request
  try { return cleanMarkup(html, cleanCss); } catch (e) { if (e instanceof RangeError) return ''; throw e; }
}

function cleanMarkup(html, cleanCss) {
  const $ = cheerio.load(String(html || ''), null, false);
  const walk = (nodes) => {
    for (const node of nodes.slice()) {
      if (node.type === 'text') continue;
      const name = String(node.name || '').toLowerCase();
      if (!node.attribs || DROP.has(name)) { $(node).remove(); continue; }
      // <title>/<desc> inside SVG switch the browser back to HTML parsing: keep only their text
      if (name === 'title' || name === 'desc') $(node).text($(node).text());
      for (const key of Object.keys(node.attribs)) {
        const attr = key.toLowerCase(), value = node.attribs[key];
        if (attr.startsWith('on') || BLOCKED_ATTRS.has(attr) || !/^[a-z_][\w:.-]*$/i.test(key) || /\{\{/.test(value)) delete node.attribs[key];
        else if (URL_ATTRS.has(attr)) { if (!SAFE_URL.test(plainUrl(value))) node.attribs[key] = '#'; }
        else if (attr === 'srcset') { if (!value.split(/,\s+/).every(p => SAFE_URL.test(plainUrl(p.trim().split(/\s+/)[0])))) delete node.attribs[key]; }
        else if (attr === 'style') node.attribs[key] = cleanCss(value).replace(/"/g, "'");
      }
      if (name === 'button') node.attribs.type = 'button';
      walk(node.children || []);
    }
  };
  walk($.root()[0].children);
  return $.html();
}

module.exports = { cleanTree };
