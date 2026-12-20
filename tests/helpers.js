import { setLang } from '../src/core/i18n.js';
import { openModule } from '../src/app/open.js';
import { createLocalStore } from '../src/core/storage.js';

/** Fresh document + storage, module mounted in Bulgarian (the legacy language). */
export async function mountFresh(slug, lang = 'bg') {
  localStorage.clear();
  setLang(lang);
  document.body.className = '';
  document.body.innerHTML = '<div id="app"></div>';
  const root = document.getElementById('app');
  const engine = await openModule(root, slug, { store: createLocalStore() });
  return { root, engine };
}

/** Compare a sweep result with golden hashes; returns the differing keys. */
export function diffKeys(got, want) {
  const bad = [];
  for (const k of Object.keys(want)) if (got[k] !== want[k]) bad.push(k);
  for (const k of Object.keys(got)) if (!(k in want)) bad.push('+' + k);
  return bad;
}
