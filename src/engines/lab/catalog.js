import { scoped } from '../../core/i18n.ts';
import { ico } from '../shared/markup.js';
import { createLabKit } from './kit.js';

const tx = scoped('ui:');

// Bind the course's calculation functions to the snapshot selected by React.
export function labCatalog(mod, unit, define) {
  const lessons = [],
    binders = [];
  const narrow = matchMedia('(max-width:620px)');
  let playing = false;
  const E = createLabKit({ mod, unit, lessons, narrow, binders, isPlaying: () => playing });

  const course = define(E) ?? {};
  lessons.forEach((l, i) => {
    l.slug = define.slugs[i];
  });

  const guideHTML =
    course.guide ??
    `<p>${course.intro ?? tx('lab.pet_temi_za_izbiray_stapkite', { p0: course.topic.toLowerCase() })}</p>
<details open><summary>${tx('lab.osnovni_ponyatiya')} ${ico('down')}</summary><dl>${course.terms.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl></details>
<details><summary>${tx('lab.merni_edinitsi_i_dopuskaniya')} ${ico('down')}</summary><p>${tx('lab.1_bayt_b_sadarzha_8_bita_b_1')}</p><p>${tx('lab.stoynostite_v_primerite_sa')}</p></details>
<details><summary>${tx('lab.materiali_za_zadalbochavane')} ${ico('down')}</summary><ul>${course.refs.map(([a, b]) => `<li><a href="${b}" rel="noopener noreferrer" target="_blank">${a}</a></li>`).join('')}</ul><p>${tx('lab.za_vanshnite_materiali_e')}</p></details>
<details><summary>${tx('lab.napredak')} ${ico('down')}</summary><p id="storageText"></p><button class="text-btn" data-act="clearAsk">${tx('lab.izchisti_napredaka_za', { unit })}</button>
<div id="clearConfirm" hidden><p>${tx('lab.da_izchistya_li_zapazenite')}</p><div class="row"><button class="secondary" data-act="clearCancel">${tx('lab.otkaz')}</button><button class="primary" data-act="clear">${tx('lab.izchisti')}</button></div></div></details>`;
  return {
    ...course,
    lessons,
    guide: guideHTML,
    bind(state, running) {
      playing = running;
      for (const bind of binders) bind(state);
    },
  };
}
