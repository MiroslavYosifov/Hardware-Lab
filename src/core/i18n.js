// Minimal i18n: flat key → text maps per language, "{name}" placeholders,
// fallback to the other language when a translation is missing.
//
// Key scheme
//   ui:<namespace>.<key>              shared UI / engine strings   (content/<lang>/ui.json)
//   mod:<module>:<lesson>.<key>       strings used by lesson code  (content/<lang>/<module>.json → lessons.<lesson>.strings)

export const LANGS = ['bg', 'en'];
export const LANG_NAMES = { bg: 'Български', en: 'English' };

let current = 'bg';
const maps = { bg: new Map(), en: new Map() };
const missing = new Set();
let keyMode = false;

export const lang = () => current;
export const other = (l = current) => (l === 'bg' ? 'en' : 'bg');

export function setLang(l) {
  if (!LANGS.includes(l)) throw new Error('Unknown language ' + l);
  current = l;
  missing.clear();
  if (typeof document !== 'undefined') document.documentElement.lang = l;
}

/** Add strings of one language under a key prefix. */
export function register(l, prefix, obj) {
  for (const [k, v] of Object.entries(obj)) maps[l].set(prefix + k, v);
}

export function has(key, l = current) {
  return maps[l].has(key);
}

function fill(text, args) {
  return args ? text.replace(/\{(\w+)\}/g, (m, k) => (k in args ? String(args[k]) : m)) : text;
}

export function t(key, args) {
  if (keyMode) return args ? key + JSON.stringify(args) : key;
  let text = maps[current].get(key);
  if (text === undefined) {
    text = maps[other()].get(key);
    if (text === undefined) return key;
    missing.add(key);
  }
  return fill(text, args);
}

/** tx() bound to a key prefix, used by generated lesson code. */
export const scoped = prefix => (key, args) => t(prefix + key, args);

/** Keys shown in the fallback language since the last setLang(). */
export const missingKeys = () => [...missing];

export const decimalSep = () => (current === 'bg' ? ',' : '.');
export const collator = () => new Intl.Collator(current, { numeric: true });

/** Forget fallback usage (called when a new lesson is shown). */
export const clearMissing = () => missing.clear();

/** Tests: make t() return keys (+ arguments) so results do not depend on wording. */
export const setKeyMode = on => {
  keyMode = !!on;
};
