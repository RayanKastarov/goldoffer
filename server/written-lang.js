'use strict';
/* A new website is in English unless the person picks a language or writes one in the description. */
const NAMES = { en: 'english|английски', bg: 'bulgarian|български', es: 'spanish|испански', de: 'german|немски', fr: 'french|френски', it: 'italian|италиански', pt: 'portuguese|португалски', ru: 'russian|руски', tr: 'turkish|турски', ro: 'romanian|румънски', el: 'greek|гръцки', uk: 'ukrainian|украински', pl: 'polish|полски', nl: 'dutch|холандски|нидерландски', sr: 'serbian|сръбски', mk: 'macedonian|македонски', ar: 'arabic|арабски', zh: 'chinese|китайски', ja: 'japanese|японски', ko: 'korean|корейски' };
// "in German", "на български": a language the person wrote in the description. "Bulgarian food" is not one.
function writtenLanguage(input) {
  const t = String(input || '').toLowerCase(), end = '(?=[^\\S\\n]*(?:$|\\n|[^\\p{L}\\s]|(?:language|please|and|with|for|език|моля|и|с|със|за|да|е)(?!\\p{L})))';
  for (const k in NAMES) if (new RegExp('(?<!\\p{L})(?:in|на|language:?|език:?)\\s+(?:' + NAMES[k] + ')' + end, 'u').test(t)) return k;
  return '';
}
module.exports = { writtenLanguage };
