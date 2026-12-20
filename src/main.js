// App entry: hash router → home page or one module (sim / lab engine),
// per-engine stylesheet, language switch and the "not translated yet" notice.
import { applyViewStyles } from './app/styles.js';
import { setLang, lang, other, t, LANG_NAMES, missingKeys, clearMissing } from './core/i18n.js';
import { loadUi } from './core/content.js';
import { createLocalStore } from './core/storage.js';
import { moduleBySlug } from './lessons/registry.js';
import { openModule, moduleTitle } from './app/open.js';
import { renderHome } from './app/home.js';
import { href, parseRoute } from './app/router.js';

const app = document.getElementById('app');
const notice = document.getElementById('notice');
const store = createLocalStore();
const view = { lang: null, mod: undefined, engine: null, mounting: false };
let seq = 0;

const preferred = () => store.get().lang ?? (/^bg\b/i.test(navigator.language ?? '') ? 'bg' : 'en');

/** Show the notice when the page used fallback text (keys via t(), sim fields via the engine). */
function updateNotice() {
  const fields = view.engine?.untranslated?.(view.engine.lesson) ?? [];
  const show = (missingKeys().length > 0 || fields.length > 0) && !view.noticeOff;
  notice.hidden = !show;
  if (show) {
    notice.replaceChildren(document.createElement('span'), document.createElement('button'));
    notice.firstChild.textContent = t('ui:shell.untranslated', {
      language: t(`ui:shell.language_${other()}`),
    });
    Object.assign(notice.lastChild, { type: 'button', textContent: '×', title: t('ui:shell.close') });
    notice.lastChild.setAttribute('aria-label', t('ui:shell.close'));
  }
  clearMissing();
}

notice.addEventListener('click', e => {
  if (e.target.closest('button')) {
    view.noticeOff = true;
    notice.hidden = true;
  }
});

/** Called by an engine whenever it shows a lesson: keep the URL in step without re-rendering. */
function routed(l, mod, slug) {
  const target = href(l, mod, slug);
  if (location.hash !== target) history[view.mounting ? 'replaceState' : 'pushState'](null, '', target);
  if (!view.mounting) queueMicrotask(updateNotice); // render() updates it once the mount finishes
}

function notFound() {
  app.innerHTML = `<div class="home"><main><p class="lead">${t('ui:shell.not_found')}</p><p><a href="${href(lang())}">${t('ui:shell.home')}</a></p></main></div>`;
}

async function render() {
  const my = ++seq;
  const route = parseRoute(location.hash, preferred());
  if (route.redirect) history.replaceState(null, '', route.redirect);
  const { lang: l, mod, lesson } = route;
  const previous = view.mod;

  // Same module, same language: just move to the lesson.
  if (view.engine && l === view.lang && mod === view.mod) {
    if (lesson && lesson !== view.engine.lesson) view.engine.go(lesson);
    return;
  }

  view.engine?.destroy();
  view.engine = null;
  if (l !== view.lang) view.noticeOff = false; // a dismissed notice stays dismissed until the language changes
  view.lang = l;
  view.mod = mod;
  setLang(l);
  if (store.get().lang !== l)
    store.update(d => {
      d.lang = l;
    });
  await loadUi();
  if (my !== seq) return;

  const m = mod ? moduleBySlug(mod) : null;
  applyViewStyles(m);

  if (!mod) {
    document.title = 'Hardware Lab';
    await renderHome(app, { store });
    if (my === seq) {
      updateNotice();
      const card = previous && document.getElementById('topic-' + previous);
      if (card) {
        card.focus({ preventScroll: true });
        card.scrollIntoView?.({ block: 'center' });
      } else window.scrollTo(0, 0);
    }
    return;
  }
  if (!m) {
    document.title = 'Hardware Lab';
    notFound();
    return;
  }

  document.title = `${moduleTitle(mod)} · Hardware Lab`;
  app.innerHTML = `<p class="boot">${t('ui:shell.loading')}</p>`;
  view.mounting = true;
  try {
    const engine = await openModule(app, mod, {
      store,
      start: lesson,
      home: href(l),
      langLabel: { code: other(), text: LANG_NAMES[other()] },
      onRoute: slug => routed(l, mod, slug),
      onModule: slug => {
        location.hash = href(l, slug);
      },
      onLang: () => {
        location.hash = href(other(), mod, view.engine?.lesson);
      },
    });
    if (my !== seq) {
      engine.destroy();
      return;
    }
    view.engine = engine;
    window.scrollTo(0, 0);
    updateNotice();
  } finally {
    view.mounting = false;
  }
}

window.addEventListener('hashchange', render);
render();
