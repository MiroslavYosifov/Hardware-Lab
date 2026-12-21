import { useState, type MouseEvent } from 'react';
import { scoped } from '../../core/i18n';
import { Icon } from '../../components/ui/Icon';
import { child } from '../../engines/shared/markup';
import { num, out, defaultDiagram } from '../../engines/sim/kit';
import { usePlayback } from '../../hooks/usePlayback';
import type { Row, SimTopic } from '../lesson/course';
import { Action, Challenge, Compare, Playback, Prediction, Trade, type StepState } from './Panels';

const tx = scoped('ui:');
export interface SimulationProps {
  lesson: SimTopic;
  lessons: SimTopic[];
  done: number[];
  finish: () => void;
}
export function AssemblyTasks({ lessons, lesson, done }: Omit<SimulationProps, 'finish'>) {
  if (lesson.group !== 5) return null;
  return (
    <section className="exercise project">
      <div className="row spread">
        <h2>{tx('machine.proverki_na_kompyutara')}</h2>
        <strong>
          {done.length} / {lessons.length}
        </strong>
      </div>
      <div className="mini">{tx('machine.otmetkata_pokazva_uspeshen')}</div>
      <div className="partlist">
        {lessons.map((l, i) => (
          <button
            key={i}
            data-go={i}
            className={done.includes(i) ? 'ok' : ''}
            aria-current={l === lesson ? 'true' : undefined}
          >
            {done.includes(i) ? '✓' : num(i + 1)} · {l.name}
          </button>
        ))}
      </div>
    </section>
  );
}
export const initialStep: StepState = {
  step: 0,
  args: [],
  guess: null,
  whole: false,
  open: false,
  checked: false,
  passed: false,
};
export interface SimState extends StepState {
  base: number[];
}
/** Measured fields of a row (after the step name and its explanation). */
const values = (row: Row) => row.slice(2);

export function Simulation({
  lesson,
  lessons,
  done,
  finish,
  memory,
}: SimulationProps & { memory: Map<string, SimState> }) {
  const fresh = () => ({
    ...initialStep,
    args: lesson.inputs.map(() => 0),
    base: lesson.inputs.map(() => 0),
  });
  const [state, setState] = useState<SimState>(() => memory.get(lesson.slug) ?? fresh());
  const { args, step, whole, guess } = state;
  const run = lesson.model(...args);
  const { rows } = run;
  const last = rows.length - 1,
    item = rows[step],
    ended = step === last;
  function update(delta: Partial<SimState>) {
    const next = { ...state, ...delta };
    memory.set(lesson.slug, next);
    setState(next);
  }
  function move(value: number) {
    const step = Math.max(0, Math.min(last, value));
    update({ step, checked: false, guess: step ? guess : null });
  }
  const { pause, playing, toggle } = usePlayback(step, last, move, 2600);
  function click(event: MouseEvent) {
    const button = (event.target as Element).closest('button');
    if (!button || button.disabled) return;
    const ds = button.dataset;
    if (ds.act === 'play') return toggle();
    pause();
    if (ds.opt !== undefined) {
      const next = [...args];
      next[+ds.opt] = Number(ds.val);
      return update({ args: next, guess: null, checked: false, step: 0 });
    }
    if (ds.predict !== undefined) return update({ guess: ds.predict });
    if (ds.step !== undefined) return move(+ds.step);
    switch (ds.act) {
      case 'span':
        return update({ whole: !whole });
      case 'reset':
        return update(fresh());
      case 'next':
        return move(ended ? 0 : step + 1);
      case 'prev':
        return move(step - 1);
      case 'end':
        return move(last);
      case 'rewind':
        return move(0);
      case 'hint':
        return update({ open: !state.open });
      case 'baseline':
        return update({ base: args });
      case 'verify': {
        const passed = !!lesson.test?.(args);
        update({ step: last, checked: true, passed });
        if (passed) finish();
      }
    }
  }
  const describe = (values: number[]) => lesson.inputs.map((v, i) => v[values[i] + 1]).join(' · ');
  const diagram = lesson.visual
    ? lesson.visual(args, step, rows)
    : (lesson.diagram ?? defaultDiagram)(lesson, args, step, rows, run);
  return (
    <>
      <div id="lab" onClick={click}>
        <section className="labbox">
          <div className="dark">
            <div className="labhead">
              <div className="tag">{lesson.name}</div>
              <div className="row">
                <span className="status">
                  {step ? tx('sim.stapka', { t: step, max: last }) : tx('sim.gotovnost')}
                </span>
                <Action act="reset" icon="reset" hint={tx('sim.varni_nachalnite_nastroyki')} />
              </div>
            </div>
            <div className="settings">
              {lesson.inputs.map(([name, ...options], i) => (
                <div key={i} className="field">
                  <span>{name}</span>
                  <div className="segments" role="group" aria-label={name}>
                    {options.map((option, j) => (
                      <button key={j} data-opt={i} data-val={j} aria-pressed={args[i] === j}>
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="draw">{child(diagram)}</div>
            <div className="path">
              {rows.map(([name], i) => (
                <button
                  key={i}
                  className={i < step ? 'trail' : ''}
                  data-step={i}
                  aria-current={i === step ? 'step' : undefined}
                >
                  <span>{num(i)}</span>
                  {name}
                </button>
              ))}
            </div>
          </div>
          <div className="stepbody">
            <div className="msg" aria-live={playing ? 'off' : 'polite'}>
              <h3>{item[0]}</h3>
              <p>{child(item[1])}</p>
            </div>
            <div className="row spread">
              <span className="tiny">{step ? tx('sim.predi_sled') : tx('sim.nachalno_sastoyanie')}</span>
              <span className="nowstep">
                {step ? num(whole ? 0 : step - 1) + ' → ' + num(step) : '00'}
              </span>
            </div>
            <Compare
              fields={lesson.fields}
              previous={values(rows[Math.max(0, step - 1)])}
              current={values(item)}
              initial={values(rows[0])}
              whole={whole}
              step={step}
            />
            <Prediction
              question={lesson.fields[2]}
              answer={String(out(rows[last][4]))}
              options={lesson.answers}
              done={ended}
              step={step}
              guess={guess}
            />
            <Playback step={step} last={last} playing={playing} />
          </div>
        </section>
      </div>
      <div id="notes" onClick={click}>
        <Challenge
          lesson={lesson}
          done={ended}
          solved={done.includes(lessons.indexOf(lesson))}
          state={state}
        />
        <Trade
          info={lesson.trade}
          base={lesson.model(...state.base).cost}
          current={run.cost}
          reference={describe(state.base)}
          live={describe(args)}
        />
      </div>
      <div id="check">
        <AssemblyTasks lessons={lessons} lesson={lesson} done={done} />
      </div>
    </>
  );
}
