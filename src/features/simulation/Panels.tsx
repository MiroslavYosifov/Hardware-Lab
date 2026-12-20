import { scoped, collator } from '../../core/i18n';
import { Icon } from '../../components/ui/Icon';
import { Content } from '../../components/ui/Content';
import { out } from '../../engines/sim/kit.js';
import type { SimTopic } from '../lesson/course';
const tx = scoped('ui:');

export function Action({
  act,
  icon,
  hint,
  disabled,
}: {
  act: string;
  icon: 'reset' | 'back' | 'pause' | 'play' | 'end';
  hint: string;
  disabled?: boolean;
}) {
  return (
    <button className="icon" data-act={act} aria-label={hint} title={hint} disabled={disabled}>
      <Icon name={icon} size={17} />
    </button>
  );
}
export function Playback({ step, last, playing }: { step: number; last: number; playing: boolean }) {
  return (
    <div className="actions">
      <Action act="rewind" icon="reset" hint={tx('sim.kam_nachaloto')} disabled={!step && !playing} />
      <Action act="prev" icon="back" hint={tx('sim.nazad_s_edna_stapka')} disabled={!step} />
      <Action
        act="play"
        icon={playing ? 'pause' : 'play'}
        hint={playing ? tx('sim.pauza') : tx('sim.avtomatichno_izpalnenie')}
      />
      <Action act="end" icon="end" hint={tx('sim.kam_rezultata')} disabled={step === last} />
      <button className="primary" data-act="next">
        {step === last ? tx('sim.otnachalo') : step ? tx('sim.napred_2') : tx('sim.start')}{' '}
        <Icon name={step === last ? 'reset' : 'arrow'} />
      </button>
    </div>
  );
}
type Values = (string | number)[];
export function Compare({
  fields,
  previous,
  current,
  initial,
  whole,
  step,
}: {
  fields: string[];
  previous: Values;
  current: Values;
  initial: Values;
  whole: boolean;
  step: number;
}) {
  return (
    <div>
      <div className="compare">
        {fields.map((field, i) => {
          const v = String(out(current[i])),
            x = String(out((whole ? initial : previous)[i]));
          return (
            <div key={i} className={x === v ? '' : 'diff'}>
              <span>{field}</span>
              <b>
                {x !== v && (
                  <>
                    <span className="before">{x}</span> <i>→</i>{' '}
                  </>
                )}
                {v}
              </b>
            </div>
          );
        })}
      </div>
      {step > 1 && (
        <button className="period" data-act="span" aria-pressed={whole}>
          {whole ? tx('sim.sravni_s_predishnata_stapka') : tx('sim.sravni_s_nachaloto')}
        </button>
      )}
    </div>
  );
}
export function Prediction({
  question,
  answer,
  options,
  done,
  step,
  guess,
}: {
  question: string;
  answer: string;
  options: string[];
  done: boolean;
  step: number;
  guess: string | null;
}) {
  if (done) {
    if (guess === null)
      return (
        <div className="mini">
          {tx('sim.izpalneno_bez_prognoza')}{' '}
          <button className="text-btn" data-act="rewind">
            {tx('sim.nov_opit')}
          </button>
        </div>
      );
    const ok = guess === answer;
    return (
      <div className="pred">
        <span className={ok ? 'good' : 'bad'}>
          {ok ? tx('sim.vyarna_prognoza') : tx('sim.prognozata_ti_beshe') + guess} · {question} →{' '}
          {answer}
        </span>
        <span className="mini">{tx('sim.varni_edna_stapka_nazad_za')}</span>
      </div>
    );
  }
  if (step)
    return guess === null ? null : (
      <span className="mini">
        {tx('sim.tvoyata_prognoza_za_e', { question })} <b>{guess}</b>
        {tx('sim.proveri_ya_v_kraya')}
      </span>
    );
  const pool = options.filter(v => v !== answer);
  const start = pool.length ? options.indexOf(answer) % pool.length : 0;
  const choices = [...pool.slice(start).concat(pool.slice(0, start)).slice(0, 2), answer].sort(
    collator().compare,
  );
  return (
    <div className="pred">
      <b>{tx('sim.kakvo_predvizhdash_za_v', { question })}</b>
      <div className="answers">
        {choices.map(x => (
          <button key={x} data-predict={x} aria-pressed={guess === x}>
            {x}
          </button>
        ))}
        <span className="mini">
          {guess === null ? tx('sim.izberi_otgovor_predi_starta') : tx('sim.izpalni_opita_za_da')}
        </span>
      </div>
    </div>
  );
}
export function Trade({
  info,
  base,
  current,
  reference,
  live,
}: {
  info: string[];
  base: number[];
  current: number[];
  reference: string;
  live: string;
}) {
  return (
    <section className="trade">
      <div className="row spread">
        <h2>{tx('sim.kakvo_pechelish_i_kakvo')}</h2>
        <button className="utility" data-act="baseline">
          <Icon name="tick" size={15} /> {tx('sim.zapazi_za_sravnenie')}
        </button>
      </div>
      <div className="mini">
        A · {reference}
        <br />
        {tx('sim.b', { p0: live })}
      </div>
      <div className="pairs">
        {info.slice(0, 2).map((name, i) => (
          <div key={i}>
            <strong>{name}</strong>
            {[base[i], current[i]].map((v, j) => (
              <div key={j} className="mline">
                {j ? tx('sim.b_2') : 'A'}
                <div className="progress">
                  <div
                    className={j ? '' : 'ref'}
                    style={{ width: (100 * v) / Math.max(base[i], current[i], 0.001) + '%' }}
                  />
                </div>
                <strong>{out(v)}</strong>
              </div>
            ))}
          </div>
        ))}
      </div>
      <p>
        <Content html={info[2]} />
      </p>
      <div className="mini">{tx('sim.sravnenieto_e_za_tseliya')}</div>
    </section>
  );
}
export interface StepState {
  step: number;
  args: number[];
  guess: string | null;
  whole: boolean;
  open: boolean;
  checked: boolean;
  passed: boolean;
  reason?: string;
}
export function Challenge({
  lesson,
  done,
  solved,
  state,
}: {
  lesson: SimTopic;
  done: boolean;
  solved: boolean;
  state: StepState;
}) {
  let detail = state.reason;
  if (state.checked && !state.passed && lesson.test) {
    const candidates = lesson.combos
      .filter(lesson.test)
      .map(v => v.flatMap((x, i) => (x === state.args[i] ? [] : [lesson.inputs[i][0]])))
      .sort((a, b) => a.length - b.length);
    detail =
      tx('sim.proveri') +
      candidates[0].map(v => '„' + v + '“').join(tx('sim.i')) +
      tx('sim.sravni_rezultata_s_uslovieto');
  }
  return (
    <section className="exercise">
      <div className="challengeHead">
        <div className="tag">
          <Icon name="target" size={18} /> {tx('sim.samostoyatelna_zadacha')}
        </div>
        {solved && <span className="good">{tx('sim.reshena')}</span>}
      </div>
      <p>
        <Content html={lesson.target} />
      </p>
      <div className="row">
        <button className="primary" data-act="verify">
          {done ? tx('sim.proveri_reshenieto') : tx('sim.izpalni_i_proveri')}
        </button>
        <button className="text-btn" data-act="hint">
          {state.open ? tx('sim.skriy_podskazkata') : tx('sim.podskazka')}
        </button>
      </div>
      {state.open && (
        <p className="example">
          <Content html={lesson.hint} />
        </p>
      )}
      <div role="status">
        {state.checked &&
          (state.passed ? (
            <span className="good">{tx('sim.uspya_vsichki_usloviya_sa')}</span>
          ) : (
            <p className="bad">{tx('sim.oshte_ne', { p0: detail })}</p>
          ))}
      </div>
    </section>
  );
}
