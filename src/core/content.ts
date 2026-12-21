// Loads text content (src/content/<lang>/*.json) and registers strings for t().
// The JSON shape here is the intended shape of the phase-2 API responses.
import { register, LANGS } from './i18n';
import type { Language } from '../types/course';

type Strings = { [key: string]: string | Strings | Strings[] | string[] };
export type Source = { label: string; url: string };
export interface LessonText {
  name?: string;
  title?: string;
  lead?: string;
  theory?: string;
  core?: string;
  assume?: string;
  takeaways?: string[];
  where?: string;
  quiz?: { question: string; options: string[]; answer: number; feedback: string[] };
  terms?: { name: string; def: string; example: string }[];
  target?: string;
  hint?: string;
  sample?: string;
  inputs?: { label: string; options: string[] }[];
  fields?: string[];
  trade?: { a: string; b: string; text: string };
  sources?: Source[];
  strings?: Strings;
  [field: string]: unknown;
}
/** One module file: src/content/<lang>/<module>.json */
export interface ModuleContent {
  lessons?: Record<string, LessonText>;
  strings?: Strings;
  course?: Strings;
  sources?: Source[];
  [field: string]: unknown;
}
export type Content = Partial<Record<Language, ModuleContent | null>>;

const files = import.meta.glob<ModuleContent>('../content/*/*.json', { import: 'default' });
const cache = new Map<string, Promise<ModuleContent | null>>();

async function json(l: Language, name: string) {
  const k = `${l}/${name}`;
  if (!cache.has(k)) {
    const load = files[`../content/${l}/${name}.json`];
    cache.set(k, load ? load() : Promise.resolve(null));
  }
  return cache.get(k)!;
}

const loaded = new Set();
const flatten = (obj: object, prefix: string, out: Record<string, string> = {}) => {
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
function registerModule(l: Language, slug: string, data: ModuleContent) {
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
    const ui: object = (await json(l, 'ui')) ?? {};
    register(l, 'ui:', flatten(ui, ''));
    loaded.add(`${l}/ui`);
  }
}

/**
 * Load one module's content in both languages and register lesson strings.
 * Returns { bg, en } raw JSON (null where a language file does not exist yet).
 */
export async function loadModule(slug: string): Promise<Content> {
  const out: Content = {};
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
export function lessonText(content: Content, slug: string, l: Language, fallback: Language) {
  const cur = content[l]?.lessons?.[slug] ?? {};
  const fb = content[fallback]?.lessons?.[slug] ?? {};
  const text: LessonText = {},
    untranslated: string[] = [];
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
export function moduleField<K extends keyof ModuleContent>(
  content: Content,
  field: K,
  l: Language,
  fallback: Language,
): ModuleContent[K] {
  return content[l]?.[field] ?? content[fallback]?.[field];
}
