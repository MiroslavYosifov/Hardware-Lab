import { CacheLab } from '../cpu/CacheLab';
import { href } from '../../app/router';
import type { Study, StudyData, Language } from '../../types/course';

export interface StudySelection {
  slug?: string;
  local?: Study;
}
export function StudyPanel({
  data,
  selection,
  mod,
  language,
}: {
  data: StudyData;
  selection: StudySelection;
  mod: string;
  language: Language;
}) {
  const key = mod + '/' + selection.slug;
  const topic = selection.local ?? data.lessons[key];
  if (!topic) return null;
  const { labels } = data;
  return (
    <details key={key} className="study-panel">
      <summary>
        {labels.more} · {topic.title}
      </summary>
      <div className="study-body">
        <p>{topic.theory}</p>
        <div className="study-equation">{topic.formula}</div>
        <h3>{labels.example}</h3>
        <p>{topic.example}</p>
        <h3>{labels.task}</h3>
        <p>{topic.task}</p>
        <details>
          <summary>{labels.answer}</summary>
          <p>{topic.solution}</p>
        </details>
        {key === 'cpu/cache-organization' && <CacheLab labels={data.experiment} language={language} />}
        {['electronics/cache-hierarchy', 'performance/cache-locality'].includes(key) && (
          <a href={href(language, 'cpu', 'cache-organization')}>{labels.lab} →</a>
        )}
        <h3>{labels.research}</h3>
        <p>{topic.research}</p>
      </div>
    </details>
  );
}
