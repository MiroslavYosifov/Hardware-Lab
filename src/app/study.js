import { href } from './router.js';
import { esc } from '../engines/sim/kit.js';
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
    const link = ['electronics/cache-hierarchy','performance/cache-locality'].includes(key)
      ? `<a href="${href(lang,...cache.split('/'))}">${labels.lab} →</a>` : '';
    host.innerHTML = `<details class="study-panel">
      <summary>${labels.more} · ${esc(topic.title)}</summary>
      <div class="study-body">
        <p>${esc(topic.theory)}</p>
        <div class="study-equation">${esc(topic.formula)}</div>
        <h3>${labels.example}</h3><p>${esc(topic.example)}</p>
        <h3>${labels.task}</h3><p>${esc(topic.task)}</p>
        <details><summary>${labels.answer}</summary><p>${esc(topic.solution)}</p></details>
        ${key === cache ? '<div class="cache-experiment"></div>' : link}
        <h3>${labels.research}</h3><p>${esc(topic.research)}</p>
      </div>
    </details>`;
    if (key === cache) cacheExperiment(host.querySelector('.cache-experiment'), experiment, lang);
  };
}
