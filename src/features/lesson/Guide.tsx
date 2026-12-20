import { useState } from 'react';
import type { Guide, Course, Term } from './course';
import { scoped } from '../../core/i18n';
import { Content } from '../../components/ui/Content';
import { Icon } from '../../components/ui/Icon';
import { ExportNotes } from './PersonalNotes';
import type { ProgressStore } from '../../store/progress';
const tx = scoped('ui:');
function Definition({ term }: { term: Term }) {
  return (
    <>
      <dt>{term.name}</dt>
      <dd>
        <Content html={term.def} />
        <p className="example">
          <strong>{tx('sim.primer')}</strong> · <Content html={term.ex} />
        </p>
      </dd>
    </>
  );
}
export function GuideBody({
  course,
  guide,
  active,
  store,
  confirm,
}: {
  course: Course;
  guide: Guide;
  active: number;
  store: ProgressStore;
  confirm: boolean;
}) {
  const [query, setQuery] = useState('');
  if (course.mode === 'lab') {
    const status = store.ok() ? tx('lab.brauzarat_pazi_poslednata') : tx('lab.mozhesh_da_izpolzvash');
    return (
      <Content
        html={course.guide
          .replace('id="storageText"></p>', 'id="storageText">' + status + '</p>')
          .replace(
            'id="clearConfirm" hidden',
            confirm ? 'id="clearConfirm"' : 'id="clearConfirm" hidden',
          )}
      />
    );
  }
  const { lessons, terms, sources } = course;
  if (guide.mode === 'term')
    return (
      <>
        <dl>
          <Definition term={terms[guide.index!]} />
        </dl>
        <button className="text-btn" data-act="guide">
          {tx('sim.kam_rechnika')}
        </button>
      </>
    );
  if (guide.mode === 'example')
    return (
      <>
        <pre className="src-code">{lessons[active].sample}</pre>
        <p>{tx('sim.primer_kam_temata_promeni')}</p>
      </>
    );
  if (guide.mode === 'review')
    return (
      <>
        <ExportNotes course={course} store={store} />
        <p>{tx('sim.natisni_tema_za_da_otvorish')}</p>
        {lessons.map((l, i) => (
          <button key={l.slug} className="nav-btn" data-go={i}>
            <Icon name={store.get().done[course.mod + '/' + l.slug] ? 'check' : 'target'} size={18} />{' '}
            {l.label} · {l.name}
          </button>
        ))}
        <details>
          <summary>
            {tx('sim.zapazvane_i_nulirane')}
            <Icon name="down" size={18} />
          </summary>
          <p>{tx('sim.pazyat_se_reshenite_zadachi')}</p>
          <button className="text-btn" data-act="clear">
            {tx('sim.nuliray_napredaka_v_tozi')}
          </button>
          <div id="confirm" hidden={!confirm}>
            <p>{tx('sim.shte_se_iztriyat_otmetkite_i')}</p>
            <button className="secondary" data-act="clearall">
              {tx('sim.potvarzhdavam')}
            </button>
          </div>
        </details>
      </>
    );
  const results = lessons.flatMap((l, i) => {
    const glossary = terms.filter(t => t.i === i);
    if (
      ![l.name, l.title, l.theory, l.core, l.assume, ...glossary.flatMap(x => [x.name, x.def])]
        .join(' ')
        .toLowerCase()
        .includes(query.toLowerCase().trim())
    )
      return [];
    return (
      <details key={l.slug}>
        <summary>
          {l.label} · {l.name}
          <Icon name="down" size={18} />
        </summary>
        <button className="text-btn" data-go={i}>
          {tx('sim.otvori_temata')}
        </button>
        <dl>
          {glossary.map((term, j) => (
            <Definition key={j} term={term} />
          ))}
        </dl>
      </details>
    );
  });
  return (
    <>
      <p>{tx('sim.parvo_procheti_teoriyata')}</p>
      <details>
        <summary>
          {tx('sim.iztochnitsi_i_granitsi')}
          <Icon name="down" size={18} />
        </summary>
        <p>{tx('sim.simulatsiite_sa_oprosteni')}</p>
        <ul>
          {sources.map(({ url, label }, i) => (
            <li key={i}>
              <a href={url} rel="noopener noreferrer" target="_blank">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </details>
      <input
        type="search"
        id="search"
        placeholder={tx('sim.tarsi_tema_ili_termin')}
        aria-label={tx('sim.tarsi')}
        value={query}
        onChange={e => setQuery(e.target.value)}
      />
      <div id="results">{results.length ? results : <p>{tx('sim.nyama_savpadeniya')}</p>}</div>
    </>
  );
}
