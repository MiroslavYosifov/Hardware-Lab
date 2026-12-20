import { useLayoutEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { loadUi } from '../core/content.js';
import { clearMissing, has, missingKeys, other, setLang, t } from '../core/i18n';
import { moduleBySlug } from '../lessons/registry.js';
import { moduleTitle } from './open.js';
import { applyViewStyles } from './styles.js';
import { loadCatalog, type Catalog } from '../features/catalog/catalog';
import { Home } from '../features/catalog/Home';
import { LessonPage, loadLesson } from '../features/lesson/LessonPage';
import type { ProgressStore } from '../store/progress';
import type { Language } from '../types/course';
import { href } from './router';

type Page =
  | { kind: 'home'; catalog: Catalog }
  | { kind: 'lesson'; course: Awaited<ReturnType<typeof loadLesson>> }
  | { kind: 'missing' }
  | { kind: 'failed' };
type Props = { store: ProgressStore };

function preferredLanguage(store: ProgressStore) {
  return store.get().lang ?? (/^bg\b/i.test(navigator.language) ? 'bg' : 'en');
}

export function App({ store }: Props) {
  return (
    <Routes>
      <Route path="/:language/:mod?/:lesson?" element={<CourseRoute store={store} />} />
      <Route path="*" element={<Navigate to={'/' + preferredLanguage(store)} replace />} />
    </Routes>
  );
}

function CourseRoute({ store }: Props) {
  const { language, mod, lesson } = useParams();
  const previous = useRef<string | undefined>(undefined);
  const [dismissed, setDismissed] = useState(false);
  const [fallback, setFallback] = useState(false);
  useLayoutEffect(() => {
    setDismissed(false);
  }, [language]);
  const returningTo = previous.current;
  useLayoutEffect(() => {
    previous.current = mod;
  }, [mod]);

  if (language !== 'bg' && language !== 'en')
    return <Navigate replace to={'/' + preferredLanguage(store)} />;
  return (
    <>
      <PageView
        key={language + '/' + mod}
        language={language}
        mod={mod}
        lesson={lesson}
        store={store}
        previous={returningTo}
        onFallback={setFallback}
      />
      <div id="notice" role="status" className="notice" hidden={!fallback || dismissed}>
        {fallback && !dismissed && (
          <>
            <span>
              {t('ui:shell.untranslated', { language: t(`ui:shell.language_${other(language)}`) })}
            </span>
            <button
              type="button"
              aria-label={t('ui:shell.close')}
              title={t('ui:shell.close')}
              onClick={() => setDismissed(true)}
            >
              ×
            </button>
          </>
        )}
      </div>
    </>
  );
}
type ViewProps = Props & {
  language: Language;
  mod?: string;
  lesson?: string;
  previous?: string;
  onFallback: (value: boolean) => void;
};
function PageView({ language, mod, lesson, store, previous, onFallback }: ViewProps) {
  const navigate = useNavigate();
  const [page, setPage] = useState<Page>();
  const focusTopic = useRef(previous);
  useLayoutEffect(() => {
    let current = true;
    setLang(language);
    onFallback(false);
    if (store.get().lang !== language)
      store.update(d => {
        d.lang = language;
      });
    async function load() {
      await loadUi();
      if (!current) return;
      const module = mod ? moduleBySlug(mod) : null;
      applyViewStyles(module);
      document.title = mod && module ? moduleTitle(mod) + ' · Hardware Lab' : 'Hardware Lab';
      const result: Page = !mod
        ? { kind: 'home', catalog: await loadCatalog(language) }
        : module
          ? { kind: 'lesson', course: await loadLesson(mod, language) }
          : { kind: 'missing' };
      if (current) setPage(result);
    }
    load().catch(error => {
      if (current) {
        console.error(error);
        setPage({ kind: 'failed' });
      }
    });
    return () => {
      current = false;
    };
  }, [language, mod, store, onFallback]);
  useLayoutEffect(() => {
    if (!page) return;
    const card =
      page.kind === 'home' &&
      focusTopic.current &&
      document.getElementById('topic-' + focusTopic.current);
    if (card) {
      card.focus({ preventScroll: true });
      card.scrollIntoView?.({ block: 'center' });
    } else window.scrollTo(0, 0);
    if (page.kind !== 'lesson') {
      onFallback(missingKeys().length > 0);
      clearMissing();
    }
  }, [page, onFallback]);
  if (!page)
    return (
      <p className="boot" role="status">
        {has('ui:shell.loading', language) ? t('ui:shell.loading') : '…'}
      </p>
    );
  if (page.kind === 'home') return <Home catalog={page.catalog} language={language} store={store} />;
  if (page.kind !== 'lesson')
    return (
      <main className="home">
        <p className="lead">
          {page.kind === 'failed'
            ? language === 'bg'
              ? 'Грешка при зареждане.'
              : 'Could not load this page.'
            : t('ui:shell.not_found')}
        </p>
        <a href={href(language)}>{t('ui:shell.home')}</a>
      </main>
    );
  return (
    <LessonPage
      store={store}
      course={page.course}
      lesson={lesson}
      onModule={slug => navigate('/' + language + '/' + slug)}
      onLang={slug => navigate('/' + other(language) + '/' + mod + '/' + slug)}
      onRoute={(slug, initial, engine) => {
        const target = href(language, mod, slug);
        if (location.hash !== target) navigate(target.slice(1), { replace: initial });
        onFallback(missingKeys().length > 0 || !!engine.untranslated?.(slug).length);
        clearMissing();
      }}
    />
  );
}
