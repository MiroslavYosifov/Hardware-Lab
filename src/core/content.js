// Loads text content (src/content/<lang>/*.json) and registers strings for t().
// The JSON shape here is the intended shape of the phase-2 API responses.
import { register, LANGS } from './i18n.js';

const files = import.meta.glob('../content/*/*.json', { import: 'default' });
const cache = new Map();

async function json(l, name) {
  const k = `${l}/${name}`;
  if (!cache.has(k)) {
    const load = files[`../content/${l}/${name}.json`];
    cache.set(k, load ? load() : Promise.resolve(null));
  }
  return cache.get(k);
}

const loaded = new Set();
const flatten = (obj, prefix, out = {}) => {
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === 'object')
      flatten(v, `${prefix}${k}.`, out); // objects and arrays (index keys)
    else if (typeof v === 'string') out[prefix + k] = v;
  }
  return out;
};

/**
 * Register a module file's strings:
 *   lessons.<slug>.<field path>   → mod:<m>:<slug>.<field path>
 *   lessons.<slug>.strings.<k>    → mod:<m>:<slug>.<k>
 *   strings.<k> (module-wide)     → mod:<m>:_.<k>
 *   course.<path>                 → mod:<m>:course.<path>
 */
function registerModule(l, slug, data) {
  const p = `mod:${slug}:`;
  for (const [lesson, v] of Object.entries(data.lessons ?? {})) {
    const { strings, ...fields } = v;
    register(l, `${p}${lesson}.`, flatten(fields, ''));
    if (strings) register(l, `${p}${lesson}.`, flatten(strings, ''));
  }
  if (data.strings) register(l, `${p}_.`, flatten(data.strings, ''));
  if (data.course) register(l, `${p}course.`, flatten(data.course, ''));
}

/** Load UI strings in both languages (current + fallback). */
export async function loadUi() {
  for (const l of LANGS) {
    if (loaded.has(`${l}/ui`)) continue;
    const ui = (await json(l, 'ui')) ?? {};
    register(l, 'ui:', flatten(ui, ''));
    loaded.add(`${l}/ui`);
  }
}

/**
 * Load one module's content in both languages and register lesson strings.
 * Returns { bg, en } raw JSON (null where a language file does not exist yet).
 */
export async function loadModule(slug) {
  const out = {};
  for (const l of LANGS) {
    const data = await json(l, slug);
    out[l] = data;
    if (data && !loaded.has(`${l}/${slug}`)) {
      registerModule(l, slug, data);
      loaded.add(`${l}/${slug}`);
    }
  }
  return out;
}

/**
 * Text fields of one lesson in `l`, field by field falling back to `fallback`.
 * Returns { text, untranslated: [field names taken from fallback] }.
 */
export function lessonText(content, slug, l, fallback) {
  const cur = content[l]?.lessons?.[slug] ?? {};
  const fb = content[fallback]?.lessons?.[slug] ?? {};
  const text = {},
    untranslated = [];
  for (const k of new Set([...Object.keys(fb), ...Object.keys(cur)])) {
    if (k === 'strings') continue;
    if (cur[k] !== undefined) text[k] = cur[k];
    else {
      text[k] = fb[k];
      untranslated.push(k);
    }
  }
  return { text, untranslated };
}

/** Module-level fields (title, sources …) with fallback. */
export function moduleField(content, field, l, fallback) {
  return content[l]?.[field] ?? content[fallback]?.[field];
}
