import lesson from '../../templates/lesson.html?raw';
import { renderTemplate } from '../../app/template.js';
import { scoped } from '../../core/i18n.js';
import { ico, esc } from './markup.js';
const tx = scoped('ui:');

export function mountLessonShell(root, opts, total, mode) {
  const lab = mode === 'lab';
  const home = opts.home ?? '#/';
  const topicsLink = `<a class="all-topics" href="${esc(home)}">${ico('back', 18)} ${esc(tx('shell.home'))}</a>`;
  root.innerHTML = renderTemplate(lesson, {
    home,
    topicsLink,
    chip: ico('chip', 25),
    total,
    contents: lab ? tx('lab.sadarzhanie') : tx('sim.sadarzhanie'),
    series: lab ? (opts.series ?? '') : '',
    heading: lab ? (opts.heading ?? opts.unit) : '',
    progress: lab ? tx('lab.resheni_vaprosi') : tx('sim.resheni_zadachi'),
    navigation: lab ? tx('lab.temi') : tx('sim.temi_nav'),
    language: opts.langLabel?.code ?? '',
    languageName: opts.langLabel?.text ?? '',
    guide: lab ? tx('lab.spravochnik') : tx('sim.spravochnik'),
    close: lab ? tx('lab.zatvori_spravochnika') : tx('sim.zatvori_spravochnika'),
    feedback: lab ? '<div id="feedback"></div>' : '',
  });
  return topicsLink;
}
