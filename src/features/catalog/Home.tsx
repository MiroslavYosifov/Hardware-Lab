import { useStore } from 'zustand';
import { t, other, LANG_NAMES } from '../../core/i18n';
import { href } from '../../app/router';
import { Brand } from '../../components/layout/Brand';
import { Icon } from '../../components/ui/Icon';
import { TopicCard } from './TopicCard';
import { summarize, type Catalog } from './catalog';
import type { ProgressStore } from '../../store/progress';
import type { Language } from '../../types/course';
import styles from './Home.module.css';

function jump(id: string) {
  const heading = document.getElementById(id);
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView?.({ block: 'start' });
}
export function Home({
  catalog,
  language,
  store,
}: {
  catalog: Catalog;
  language: Language;
  store: ProgressStore;
}) {
  const progress = useStore(store);
  const { latest, resume, started, path, deep } = summarize(catalog, progress);
  const next = other(language);
  return (
    <div className={'home ' + styles.page}>
      <header className="home-top flex items-center justify-between">
        <Brand home={href(language)} />
        <a className="utility" href={href(next)} lang={next}>
          {LANG_NAMES[next]}
        </a>
      </header>
      <main>
        <section className="hero">
          <h1>{t('ui:shell.tagline')}</h1>
          <p className="lead">{t('ui:shell.intro')}</p>
          <a className="primary" href={latest?.url ?? href(language, resume.slug)}>
            {latest
              ? t('ui:shell.resume') + ' · ' + latest.name
              : t(started ? 'ui:shell.continue' : 'ui:shell.start')}{' '}
            <Icon name="arrow" />
          </a>
        </section>
        <nav className="course-jumps flex flex-wrap">
          <button data-section="path" onClick={() => jump('path')}>
            {t('ui:shell.path')} <Icon name="down" size={15} />
          </button>
          <button data-section="deep" onClick={() => jump('deep')}>
            {t('ui:shell.deep_dives')} <Icon name="down" size={15} />
          </button>
        </nav>
        <h2 id="path" tabIndex={-1}>
          {t('ui:shell.path')}
        </h2>
        <p className="mini">{t('ui:shell.path_intro')}</p>
        <ol className="cards grid items-start">
          {path.map(topic => (
            <TopicCard key={topic.slug} topic={topic} language={language} />
          ))}
        </ol>
        <h2 id="deep" tabIndex={-1}>
          {t('ui:shell.deep_dives')}
        </h2>
        <p className="mini">{t('ui:shell.deep_intro')}</p>
        <ul className="cards deep grid items-start">
          {deep.map(topic => (
            <TopicCard key={topic.slug} topic={topic} language={language} />
          ))}
        </ul>
      </main>
      <footer className="home-foot">
        <p>{t('ui:shell.footer')}</p>
      </footer>
    </div>
  );
}
