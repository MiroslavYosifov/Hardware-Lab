import { Icon } from '../../components/ui/Icon';
import { t } from '../../core/i18n';
import { href } from '../../app/router';
import type { Topic, Language } from '../../types/course';

export function TopicCard({ topic, language }: { topic: Topic; language: Language }) {
  const { slug, num, solved, lessons } = topic;
  const n = lessons.length;
  return (
    <li className="topic-card min-w-0 rounded-card bg-surface">
      <a
        className="card relative flex flex-col gap-1.5 rounded-card no-underline"
        id={'topic-' + slug}
        href={href(language, slug)}
      >
        <span className="card-num flex items-center justify-between">
          {num}
          <Icon name="arrow" />
        </span>
        <strong>{t(`ui:modules.${slug}.title`)}</strong>
        <p>{t(`ui:modules.${slug}.summary`)}</p>
        <span className="card-meta">
          {t('ui:shell.lessons', { n })}
          {solved > 0 && ' · ' + t('ui:shell.done', { done: solved, n })}
        </span>
        <span className="card-bar absolute overflow-hidden" aria-hidden="true">
          <i
            className="block h-full bg-action"
            style={{ width: (100 * solved) / Math.max(1, n) + '%' }}
          />
        </span>
      </a>
      <details className="lesson-list">
        <summary>
          {t('ui:shell.contents')} <Icon name="down" />
        </summary>
        <ol>
          {lessons.map(({ name, url, solved, section }, i) => (
            <li key={url}>
              {section && section !== lessons[i - 1]?.section && <h3>{section}</h3>}
              <a href={url} className="flex items-center no-underline hover:underline">
                <span>{String(i + 1).padStart(2, '0')}</span>
                {name}
                {solved && <Icon name="tick" size={15} />}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </li>
  );
}
