// Content checks (npm run check).
//
// Errors (exit code 1):
//   - a registry module without lesson code or source-language content
//   - lesson slugs: not kebab-case, duplicated, or code and content disagree
//   - a key used in code that exists in no language (the page would show the raw key)
//   - a translation key that the source language does not have (stale)
//   - {placeholders} that differ between languages
//   - a lesson field translated with a different shape (fallback works per field)
//     or with different non-text values (quiz answer index)
//   - a lesson "strings" key that shadows a lesson field
// Report:
//   - untranslated keys per file and language (pending translation)
//   - keys no code uses (with --strict these are errors too)
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { runnerImport } from 'vite';

const ROOT = resolve(import.meta.dirname, '..');
const SRC = join(ROOT, 'src');
const LANGS = ['bg', 'en'];
const strict = process.argv.includes('--strict');
const errors = [], notes = [];
const err = m => errors.push(m);

const read = f => readFileSync(f, 'utf8');
const json = (l, name) => {
  const f = join(SRC, 'content', l, name + '.json');
  return existsSync(f) ? JSON.parse(read(f)) : null;
};
/** String leaves that are data, not text: never translated, must match the source language. */
const VALUE_KEYS = new Set(['url']);
const flatten = (obj, prefix = '', out = {}) => {
  for (const [k, v] of Object.entries(obj ?? {})) {
    if (v && typeof v === 'object') flatten(v, `${prefix}${k}.`, out);
    else if (typeof v === 'string' && !VALUE_KEYS.has(k)) out[prefix + k] = v;
  }
  return out;
};
const holes = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
/** Non-text leaves (quiz answer index, source url …) as "path=value", which a translation must keep. */
const values = (obj, prefix = '', out = []) => {
  for (const [k, v] of Object.entries(obj ?? {})) {
    if (v && typeof v === 'object') values(v, `${prefix}${k}.`, out);
    else if (typeof v !== 'string' || VALUE_KEYS.has(k)) out.push(`${prefix}${k}=${v}`);
  }
  return out.sort().join('|');
};

// ── registry ────────────────────────────────────────────────────────────────
const registry = read(join(SRC, 'lessons', 'registry.ts'));
const MODULES = [...registry.matchAll(/\{ slug: '([\w-]+)', num: '[^']*', engine: '(\w+)', source: '(\w+)'/g)]
  .map(([, slug, engine, source]) => ({ slug, engine, source }));
if (MODULES.length === 0) err('registry: no modules found (did the PATH/DEEP_DIVES format change?)');

// ── keys as the app registers them (see src/core/content.ts) ────────────────
/** key → text, per language; `origin` remembers which source file/lang owns a key. */
const defined = { bg: new Map(), en: new Map() };
const noSources = []; // "module/lesson" without its own sources
const templateKeys = [];
const define = (l, prefix, obj) => { for (const [k, v] of Object.entries(flatten(obj))) defined[l].set(prefix + k, v); };

for (const l of LANGS) define(l, 'ui:', json(l, 'ui'));

// Optional bilingual theory panels are keyed by the complete lesson route.
for (const l of LANGS) {
  const study = json(l, 'study');
  if (!study) { err('Missing ' + l + '/study.json'); continue; }
  define(l, 'study:', study);
  for (const [route, topic] of Object.entries(study.lessons)) {
    const [mod, slug] = route.split('/');
    if (route !== mod + '/' + slug || !MODULES.some(m => m.slug === mod) || !json(l, mod)?.lessons?.[slug])
      err(l + '/study: unknown lesson ' + route);
    for (const field of ['title','theory','formula','example','task','solution','research'])
      if (!topic[field]?.trim()) err(l + '/study: missing ' + route + '.' + field);
  }
}
for (const key of new Set([...defined.bg.keys(), ...defined.en.keys()])) {
  if (!key.startsWith('study:')) continue;
  if (!defined.bg.get(key)?.trim() || !defined.en.get(key)?.trim()) err('Incomplete translation ' + key);
  templateKeys.push(key);
}

for (const m of MODULES) {
  const p = `mod:${m.slug}:`;
  const content = Object.fromEntries(LANGS.map(l => [l, json(l, m.slug)]));
  if (!content[m.source]) { err(`${m.slug}: no content/${m.source}/${m.slug}.json (source language)`); continue; }
  for (const l of LANGS) {
    const data = content[l];
    if (!data) continue;
    for (const [lesson, v] of Object.entries(data.lessons ?? {})) {
      const { strings, ...fields } = v;
      const f = flatten(fields), s = flatten(strings);
      for (const k of Object.keys(s)) if (k in f) err(`${l}/${m.slug}: lessons.${lesson}.strings.${k} shadows the field ${k}`);
      define(l, `${p}${lesson}.`, f);
      define(l, `${p}${lesson}.`, s);
    }
    define(l, `${p}_.`, data.strings);
    define(l, `${p}course.`, data.course);
  }

  // per-field shape: a translated field must have the same keys as the source field
  const tr = LANGS.find(l => l !== m.source);
  for (const [lesson, src] of Object.entries(content[m.source].lessons ?? {})) {
    const dst = content[tr]?.lessons?.[lesson];
    if (!dst) continue;
    for (const [field, v] of Object.entries(dst)) {
      if (field === 'strings' || typeof v !== 'object') continue;
      const a = Object.keys(flatten(src[field])).sort().join('|'), b = Object.keys(flatten(v)).sort().join('|');
      if (a !== b) err(`${tr}/${m.slug}: lessons.${lesson}.${field} has a different shape than in ${m.source}`);
      else if (values(src[field]) !== values(v)) err(`${tr}/${m.slug}: lessons.${lesson}.${field} changes a non-text value (e.g. quiz answer) of ${m.source}`);
    }
  }
  // lesson sources: a non-empty list of { label, url } with https links
  for (const [lesson, v] of Object.entries(content[m.source].lessons ?? {})) {
    if (v.sources === undefined) { noSources.push(`${m.slug}/${lesson}`); continue; }
    const ok = Array.isArray(v.sources) && v.sources.length > 0 &&
      v.sources.every(s => typeof s?.label === 'string' && s.label.trim() && /^https:\/\/\S+$/.test(s.url ?? ''));
    if (!ok) err(`${m.source}/${m.slug}: lessons.${lesson}.sources must be a list of { label, url: "https://…" }`);
  }
  for (const [lesson] of Object.entries(content[tr]?.lessons ?? {}))
    if (!content[m.source].lessons?.[lesson]) err(`${tr}/${m.slug}: lesson "${lesson}" does not exist in ${m.source}`);

  // slugs: code vs content
  const code = ['index.ts', 'index.tsx'].map(f => join(SRC, 'lessons', m.slug, f)).find(existsSync);
  if (!code) { err(`${m.slug}: no src/lessons/${m.slug}/index.ts(x)`); continue; }
  // Lesson models contain JSX and TypeScript helpers: load them through Vite.
  const def = (await runnerImport(code, { configFile: false, logLevel: 'error' })).module.default;
  const slugs = m.engine === 'sim' ? def.map(x => x.slug) : def.slugs;
  const have = Object.keys(content[m.source].lessons ?? {});
  for (const slug of Object.keys(def.experiments ?? {})) {
    for (const field of def.experimentFields) {
      const key = p + slug + '.' + field;
      for (const lang of LANGS) if (!defined[lang].get(key)?.trim()) err(lang + ': missing ' + key);
      templateKeys.push(key);
    }
  }
  // Shared lab templates read the same fields for every lesson.
  for (const field of def.lessonFields ?? []) {
    for (const slug of slugs) {
      const key = p + slug + '.' + field;
      if (!defined[m.source].has(key)) err('Missing field ' + key);
      templateKeys.push(key);
    }
  }
  for (const s of slugs) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)) err(`${m.slug}: slug "${s}" is not kebab-case`);
    if (!have.includes(s)) err(`${m.slug}: lesson "${s}" has code but no ${m.source} content`);
  }
  if (new Set(slugs).size !== slugs.length) err(`${m.slug}: duplicate lesson slugs`);
  for (const s of have) if (!slugs.includes(s)) err(`${m.slug}: content lesson "${s}" has no code`);
}

// ── source language per key, translation status, placeholders ───────────────
const sourceOf = key => {
  const mod = key.startsWith('mod:') && MODULES.find(m => key.startsWith(`mod:${m.slug}:`));
  if (mod) return mod.source;
  return defined.bg.has(key) ? 'bg' : 'en'; // ui.json: whichever language has it (both were written natively)
};
const pending = new Map(); // "lang file" → count
for (const key of new Set([...defined.bg.keys(), ...defined.en.keys()])) {
  const src = sourceOf(key);
  const tr = src === 'bg' ? 'en' : 'bg';
  const file = key.startsWith('ui:') ? 'ui' : key.split(':')[1];
  if (!defined[src].has(key)) { err(`${tr}/${file}: "${key}" exists only in the translation (stale key?)`); continue; }
  if (!defined[tr].has(key)) { const k = `${tr}/${file}`; pending.set(k, (pending.get(k) ?? 0) + 1); continue; }
  if (holes(defined.bg.get(key)) !== holes(defined.en.get(key))) err(`${key}: placeholders differ (bg {${holes(defined.bg.get(key))}} / en {${holes(defined.en.get(key))}})`);
  // fragments joined in code ("lose " + n + " cycles") need the same edge spaces in both languages
  const edges = v => (/^\s/.test(v) ? 'lead ' : '') + (/\s$/.test(v) ? 'trail' : '');
  if (edges(defined.bg.get(key)) !== edges(defined.en.get(key))) err(`${key}: leading/trailing space differs between bg and en`);
}

// ── keys used by code ───────────────────────────────────────────────────────
const files = dir => readdirSync(dir, { withFileTypes: true, recursive: true })
  .filter(d => d.isFile() && /\.[jt]sx?$/.test(d.name)).map(d => join(d.parentPath ?? d.path, d.name));
const used = new Set();
const labTemplate = ['experiments.tsx','project-traces.ts'].map(file=>read(join(SRC,'lessons',file))).join('\n');
for (const [,key] of labTemplate.matchAll(/'([a-zA-Z0-9]+)'/g)) {
  if (defined.bg.has('ui:experiment.'+key)) used.add('ui:experiment.'+key);
}
for (const [,key] of labTemplate.matchAll(/\bui\('([\w]+)'\)/g)) used.add('ui:experiment.' + key);
const scan = (file, prefix) => {
  const src = read(file);
  for (const [, , k] of src.matchAll(/\btx\((["'])(.+?)\1/g)) used.add(prefix + k);
  for (const [, , k] of src.matchAll(/(["'])((?:ui|mod):[\w.:-]+)\1/g)) used.add(k); // full keys anywhere, e.g. in a ternary
};
for (const dir of ['engines','app','features','components','hooks']) {
  for (const file of files(join(SRC,dir))) scan(file,'ui:');
}
scan(join(SRC,'main.tsx'),'ui:');
for (const m of MODULES) {
  const dir = join(SRC, 'lessons', m.slug);
  if (existsSync(dir)) for (const file of files(dir)) scan(file, `mod:${m.slug}:`);
}
// keys built at run time
for (const m of MODULES) used.add(`ui:modules.${m.slug}.title`).add(`ui:modules.${m.slug}.summary`);
for (const l of LANGS) used.add(`ui:shell.language_${l}`);

for (const key of used) if (!defined.bg.has(key) && !defined.en.has(key)) err(`"${key}" is used in code but defined in no language`);

// sim lesson fields are read structurally by src/app/open.ts, not through t()
const simField = key => {
  const m = MODULES.find(x => x.engine === 'sim' && key.startsWith(`mod:${x.slug}:`));
  if (!m) return false;
  const [lesson, field] = key.slice(`mod:${m.slug}:`.length).split('.');
  return json(m.source, m.slug)?.lessons?.[lesson]?.[field] !== undefined && field !== 'strings';
};
// every engine: lesson sources are rendered by src/app/open.ts
const sourcesField = key => /^mod:[\w-]+:[\w-]+\.sources\./.test(key);
for (const key of templateKeys) used.add(key);
const unused = [...new Set([...defined.bg.keys(), ...defined.en.keys()])]
  .filter(k => !used.has(k) && !simField(k) && !sourcesField(k) && !/^mod:[\w-]+:course\.guide/.test(k));

// ── report ──────────────────────────────────────────────────────────────────
const total = l => defined[l].size;
notes.push(`keys: bg ${total('bg')}, en ${total('en')}; used by code ${used.size}`);
if (noSources.length) notes.push(`lessons without their own sources: ${noSources.length}`);
if (pending.size) {
  notes.push('pending translation:');
  for (const [k, n] of [...pending].sort()) notes.push(`  ${k.padEnd(18)} ${n}`);
}
if (unused.length) {
  notes.push(`unused keys: ${unused.length}${strict ? '' : ' (npm run check -- --strict to fail on these)'}`);
  for (const k of unused.slice(0, 40)) notes.push('  ' + k);
  if (unused.length > 40) notes.push(`  … ${unused.length - 40} more`);
  if (strict) err(`${unused.length} unused keys`);
}
console.log(notes.join('\n'));
if (errors.length) {
  console.error(`\n${errors.length} error(s):\n` + errors.map(e => '  ✗ ' + e).join('\n'));
  process.exit(1);
}
console.log('\n✓ content OK');
