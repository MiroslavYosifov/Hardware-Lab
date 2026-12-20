// Landing page: the learning path, the deep dives and the learner's progress.
import { t, lang, other, LANG_NAMES } from '../core/i18n.js';
import { loadUi, loadModule } from '../core/content.js';
import { PATH, DEEP_DIVES } from '../lessons/registry.js';
import { ico, esc } from '../engines/sim/kit.js';
import { href } from './router.js';

/** Lesson slugs of a module, from its source-language content file. */
async function lessonSlugs(m) {
  const c = await loadModule(m.slug);
  return Object.keys(c[m.source]?.lessons ?? {});
}

export async function renderHome(root, { store }) {
  await loadUi();
  const l = lang(), done = store.get().done;
  const info = new Map();
  for (const m of [...PATH, ...DEEP_DIVES]) {
    const slugs = await lessonSlugs(m);
    info.set(m.slug, { n: slugs.length, solved: slugs.filter(s => done[`${m.slug}/${s}`]).length });
  }
  const started = [...info.values()].some(x => x.solved);
  const resume = PATH.find(m => info.get(m.slug).solved < info.get(m.slug).n) ?? PATH[0];

  const card = m => {
    const { n, solved } = info.get(m.slug);
    return `<li><a class="card" href="${href(l, m.slug)}">
 <span class="card-num">${esc(m.num)}</span>
 <strong>${esc(t(`ui:modules.${m.slug}.title`))}</strong>
 <p>${esc(t(`ui:modules.${m.slug}.summary`))}</p>
 <span class="card-meta">${t('ui:shell.lessons', { n })}${solved ? ' · ' + t('ui:shell.done', { done: solved, n }) : ''}</span>
 <span class="card-bar" aria-hidden="true"><i style="width:${(100 * solved) / Math.max(1, n)}%"></i></span>
</a></li>`;
  };

  root.innerHTML = `<div class="home">
<header class="home-top">
 <a class="brandlink" href="${href(l)}"><span class="logo">${ico('chip', 25)}</span>Hardware Lab</a>
 <a class="utility" href="${href(other())}" lang="${other()}">${LANG_NAMES[other()]}</a>
</header>
<main>
 <section class="hero">
  <h1>${esc(t('ui:shell.tagline'))}</h1>
  <p class="lead">${esc(t('ui:shell.intro'))}</p>
  <a class="primary" href="${href(l, resume.slug)}">${esc(t(started ? 'ui:shell.continue' : 'ui:shell.start'))} ${ico('arrow', 16)}</a>
 </section>
 <h2>${esc(t('ui:shell.path'))}</h2>
 <ol class="cards">${PATH.map(card).join('')}</ol>
 <h2>${esc(t('ui:shell.deep_dives'))}</h2>
 <p class="mini">${esc(t('ui:shell.deep_intro'))}</p>
 <ul class="cards deep">${DEEP_DIVES.map(card).join('')}</ul>
</main>
<footer class="home-foot"><p>${esc(t('ui:shell.footer'))}</p></footer>
</div>`;
}
