// Landing page: the learning path, the deep dives and the learner's progress.
import { t, lang, other, LANG_NAMES } from '../core/i18n.js';
import { loadUi, loadModule } from '../core/content.js';
import { PATH, DEEP_DIVES } from '../lessons/registry.js';
import { ico, esc } from '../engines/sim/kit.js';
import { href } from './router.js';

export async function renderHome(root, { store }) {
  await loadUi();
  const l = lang(), {done, recent} = store.get();
  const info = new Map();
  let latest;
  for (const m of [...PATH, ...DEEP_DIVES]) {
    const c = await loadModule(m.slug);
    const lessons = Object.entries(c[m.source].lessons).map(([slug, source]) => {
      const key = m.slug + '/' + slug;
      const name = c[l]?.lessons?.[slug]?.name ?? source.name;
      const url = href(l, m.slug, slug);
      if (recent === key) latest = { name, url };
      return { name, url, solved: done[key], section: c[l]?.lessons?.[slug]?.section ?? source.section };
    });
    info.set(m.slug, { lessons, n: lessons.length, solved: lessons.filter(x => x.solved).length });
  }
  const started = [...info.values()].some(x => x.solved);
  const resume = PATH.find(m => info.get(m.slug).solved < info.get(m.slug).n) ?? PATH[0];

  const card = m => {
    const { n, solved, lessons } = info.get(m.slug);
    return `<li class="topic-card"><a class="card" id="topic-${m.slug}" href="${href(l, m.slug)}">
 <span class="card-num">${esc(m.num)} ${ico('arrow',16)}</span>
 <strong>${esc(t(`ui:modules.${m.slug}.title`))}</strong>
 <p>${esc(t(`ui:modules.${m.slug}.summary`))}</p>
 <span class="card-meta">${t('ui:shell.lessons', { n })}${solved ? ' · ' + t('ui:shell.done', { done: solved, n }) : ''}</span>
 <span class="card-bar" aria-hidden="true"><i style="width:${(100 * solved) / Math.max(1, n)}%"></i></span>
</a>
<details class="lesson-list">
 <summary>${t('ui:shell.contents')} ${ico('down',16)}</summary>
 <ol>${lessons.map(({name,url,solved,section},i)=>`<li>${section && section !== lessons[i-1]?.section ? '<h3>'+esc(section)+'</h3>' : ''}<a href="${url}"><span>${String(i+1).padStart(2,'0')}</span>${esc(name)}${solved ? ico('tick',15) : ''}</a></li>`).join('')}</ol>
</details></li>`;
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
  <a class="primary" href="${latest?.url ?? href(l, resume.slug)}">${latest ? t('ui:shell.resume') + ' · ' + esc(latest.name) : esc(t(started ? 'ui:shell.continue' : 'ui:shell.start'))} ${ico('arrow', 16)}</a>
 </section>
 <nav class="course-jumps">
  <button data-section="path">${t('ui:shell.path')} ${ico('down',15)}</button>
  <button data-section="deep">${t('ui:shell.deep_dives')} ${ico('down',15)}</button>
 </nav>
 <h2 id="path" tabindex="-1">${esc(t('ui:shell.path'))}</h2>
 <p class="mini">${esc(t('ui:shell.path_intro'))}</p>
 <ol class="cards">${PATH.map(card).join('')}</ol>
 <h2 id="deep" tabindex="-1">${esc(t('ui:shell.deep_dives'))}</h2>
 <p class="mini">${esc(t('ui:shell.deep_intro'))}</p>
 <ul class="cards deep">${DEEP_DIVES.map(card).join('')}</ul>
</main>
<footer class="home-foot"><p>${esc(t('ui:shell.footer'))}</p></footer>
</div>`;
  for (const button of root.querySelectorAll('[data-section]')) {
    button.onclick = () => {
      const heading = root.querySelector('#' + button.dataset.section);
      heading.focus({preventScroll:true});
      heading.scrollIntoView?.({block:'start'});
    };
  }
}
