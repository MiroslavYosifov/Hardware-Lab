import lessonLink from '../templates/lesson-link.html?raw';
import { renderTemplate } from './template.js';
import homePage from '../templates/home.html?raw';
import topicCard from '../templates/topic-card.html?raw';
// Landing page: the learning path, the deep dives and the learner's progress.
import { t, lang, other, LANG_NAMES } from '../core/i18n.js';
import { loadUi, loadModule } from '../core/content.js';
import { PATH, DEEP_DIVES } from '../lessons/registry.js';
import { ico, esc } from '../engines/shared/markup.js';
import { href } from './router.js';

export async function renderHome(root, { store }) {
  await loadUi();
  const l = lang(),
    { done, recent } = store.get();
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
    const lessonLinks = lessons
      .map(({ section, url, name, solved }, index) =>
        renderTemplate(lessonLink, {
          section:
            section && section !== lessons[index - 1]?.section ? '<h3>' + esc(section) + '</h3>' : '',
          url,
          name,
          number: String(index + 1).padStart(2, '0'),
          tick: solved ? ico('tick', 15) : '',
        }),
      )
      .join('');
    return renderTemplate(topicCard, {
      slug: m.slug,
      url: href(l, m.slug),
      number: m.num,
      arrow: ico('arrow', 16),
      title: t(`ui:modules.${m.slug}.title`),
      summary: t(`ui:modules.${m.slug}.summary`),
      meta:
        t('ui:shell.lessons', { n }) + (solved ? ' · ' + t('ui:shell.done', { done: solved, n }) : ''),
      percentage: (100 * solved) / Math.max(1, n),
      contents: t('ui:shell.contents'),
      down: ico('down', 16),
      lessonLinks,
    });
  };
  root.innerHTML = renderTemplate(homePage, {
    home: href(l),
    chip: ico('chip', 25),
    switchUrl: href(other()),
    language: other(),
    languageName: LANG_NAMES[other()],
    tagline: t('ui:shell.tagline'),
    intro: t('ui:shell.intro'),
    resumeUrl: latest?.url ?? href(l, resume.slug),
    resumeLabel: latest
      ? t('ui:shell.resume') + ' · ' + latest.name
      : t(started ? 'ui:shell.continue' : 'ui:shell.start'),
    arrow: ico('arrow', 16),
    down: ico('down', 15),
    path: t('ui:shell.path'),
    deep: t('ui:shell.deep_dives'),
    pathIntro: t('ui:shell.path_intro'),
    deepIntro: t('ui:shell.deep_intro'),
    pathCards: PATH.map(card).join(''),
    deepCards: DEEP_DIVES.map(card).join(''),
    footer: t('ui:shell.footer'),
  });
  for (const button of root.querySelectorAll('[data-section]')) {
    button.onclick = () => {
      const heading = root.querySelector('#' + button.dataset.section);
      heading.focus({ preventScroll: true });
      heading.scrollIntoView?.({ block: 'start' });
    };
  }
}
