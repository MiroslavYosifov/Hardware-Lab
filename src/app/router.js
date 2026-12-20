// Hash routes: #/<lang>[/<module>[/<lesson>]]. Hash routing needs no server
// configuration, so the static build works on GitHub Pages from any path.
import { LANGS } from '../core/i18n.js';

export const href = (...parts) => '#/' + parts.filter(Boolean).join('/');

/** Parse location.hash; `preferred` is used when the hash names no language. */
export function parseRoute(hash, preferred) {
  const [l, mod, lesson] = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (!LANGS.includes(l)) return { lang: preferred, mod: null, lesson: null, redirect: href(preferred) };
  return { lang: l, mod: mod ?? null, lesson: lesson ?? null };
}
