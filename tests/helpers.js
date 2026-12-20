import { setLang } from '../src/core/i18n.ts';
import { LessonPage, loadLesson } from '../src/features/lesson/LessonPage';
import { createRoot } from 'react-dom/client';
import { createElement } from 'react';
import { flushSync } from 'react-dom';
import { createLocalStore } from '../src/store/progress.ts';

/** Fresh document + storage, module mounted in Bulgarian (the legacy language). */
export async function mountFresh(slug, lang = 'bg') {
  localStorage.clear();
  setLang(lang);
  document.body.className = '';
  document.body.innerHTML = '<div id="app"></div>';
  const root = document.getElementById('app');
  const tree = createRoot(root);
  const course = await loadLesson(slug, lang);
  let mounted;
  flushSync(() =>
    tree.render(
      createElement(LessonPage, {
        course,
        store: createLocalStore(),
        onReady: instance => {
          mounted = instance;
        },
      }),
    ),
  );
  const engine = {
    get lesson() {
      return mounted.lesson;
    },
    go: slug => flushSync(() => mounted.go(slug)),
    destroy: () => tree.unmount(),
  };
  return { root, engine };
}

/** Compare a sweep result with golden hashes; returns the differing keys. */
export function diffKeys(got, want) {
  const bad = [];
  for (const k of Object.keys(want)) if (got[k] !== want[k]) bad.push(k);
  for (const k of Object.keys(got)) if (!(k in want)) bad.push('+' + k);
  return bad;
}
