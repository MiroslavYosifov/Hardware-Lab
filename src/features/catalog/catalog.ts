import { loadModule } from '../../core/content.js';
import { MODULES, PATH } from '../../lessons/registry.js';
import { href } from '../../app/router';
import type { Language, Topic } from '../../types/course';
import type { ProgressStore } from '../../store/progress';

interface Entry {
  name: string;
  section?: string;
}
export async function loadCatalog(language: Language) {
  return Promise.all(
    MODULES.map(async ({ slug, source, num }) => {
      const content = (await loadModule(slug)) as Record<string, { lessons: Record<string, Entry> }>;
      const original: Record<string, Entry> = content[source].lessons;
      const lessons = Object.entries(original).map(([id, fallback]) => {
        const entry: Entry | undefined = content[language]?.lessons?.[id];
        return {
          key: slug + '/' + id,
          name: entry?.name ?? fallback.name,
          section: entry?.section ?? fallback.section,
          url: href(language, slug, id),
        };
      });
      return { slug, num, lessons };
    }),
  );
}
export type Catalog = Awaited<ReturnType<typeof loadCatalog>>;
export function summarize(catalog: Catalog, { done, recent }: ReturnType<ProgressStore['get']>) {
  const topics: Topic[] = catalog.map(topic => {
    const lessons = topic.lessons.map(l => ({ ...l, solved: !!done[l.key] }));
    return { ...topic, lessons, solved: lessons.filter(l => l.solved).length };
  });
  const path = topics.slice(0, PATH.length);
  return {
    path,
    deep: topics.slice(PATH.length),
    latest: catalog.flatMap(t => t.lessons).find(l => l.key === recent),
    started: topics.some(t => t.solved > 0),
    resume: path.find(t => t.solved < t.lessons.length) ?? path[0],
  };
}
