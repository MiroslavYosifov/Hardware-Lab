import { renderTemplate } from './template.js';
import studyPanel from '../templates/study.html?raw';
import { href } from './router.js';
import { esc } from '../engines/shared/markup.js';
import { cacheExperiment } from '../lessons/cpu/cache-study.js';

const files = import.meta.glob('../content/*/study.json', { import: 'default' });
const cache = 'cpu/cache-organization';

export async function loadStudy(mod, lang) {
  const { labels, lessons, experiment } = await files[`../content/${lang}/study.json`]();
  return (host, slug, localStudy) => {
    const key = mod + '/' + slug;
    const topic = localStudy ?? lessons[key];
    host.replaceChildren();
    if (!topic) return;
    const link = ['electronics/cache-hierarchy', 'performance/cache-locality'].includes(key)
      ? `<a href="${href(lang, ...cache.split('/'))}">${esc(labels.lab)} →</a>`
      : '';
    host.innerHTML = renderTemplate(studyPanel, {
      ...topic,
      more: labels.more,
      exampleLabel: labels.example,
      taskLabel: labels.task,
      answer: labels.answer,
      researchLabel: labels.research,
      experiment: key === cache ? '<div class="cache-experiment"></div>' : link,
    });
    if (key === cache) cacheExperiment(host.querySelector('.cache-experiment'), experiment, lang);
  };
}
