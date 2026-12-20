import { useState } from 'react';
import { usePlayback } from '../../hooks/usePlayback';
import { scoped, t } from '../../core/i18n';
import { initial, trace, type Topic, type Inputs } from '../../lessons/arithmetic/model';
import { getLabels } from '../../lessons/arithmetic/labels';
import { Reset, Playback } from '../../components/simulation/Controls';
import { AdderDiagram } from './AdderDiagram';
import { ArithmeticInputs } from './Inputs';

const tx = scoped('ui:');
interface Snapshot {
  inputs: Inputs;
  step: number;
}
function defaults(slug: Topic): Snapshot {
  return { inputs: { a: 1, b: 1, cin: 0, voltage: 0, op: 0, ...initial[slug] }, step: 0 };
}

// Remember each lesson's controls for this visit. Playback belongs only to the visible board.
export function ArithmeticLab({ slug }: { slug?: string }) {
  const [saved, setSaved] = useState<Partial<Record<Topic, Snapshot>>>({});
  if (!slug || !Object.hasOwn(initial, slug)) return null;
  const topic = slug as Topic;
  return (
    <Board
      key={topic}
      slug={topic}
      state={saved[topic] ?? defaults(topic)}
      save={snapshot => setSaved(previous => ({ ...previous, [topic]: snapshot }))}
    />
  );
}

interface BoardProps {
  slug: Topic;
  state: Snapshot;
  save: (state: Snapshot) => void;
}
function Board({ slug, state, save }: BoardProps) {
  const { step, inputs } = state;
  const labels = getLabels();
  const { probes, value, stage } = trace(slug, inputs, labels.probes);
  const last = probes.length - 1;
  const probe = probes[step];
  const diagram = stage ?? probe.stage;
  const { playing, toggle, pause } = usePlayback(
    step,
    last,
    next => save({ ...state, step: next }),
    3200,
  );
  function update(next: Snapshot) {
    pause();
    save(next);
  }
  function go(step: number) {
    update({ ...state, step });
  }
  return (
    <section className="labbox" aria-label={tx('lab.interaktiven_model')}>
      <div className="dark logic-board">
        <div className="stack">
          <div className="row spread">
            <div className="row spread">
              <div className="tag">{labels.probe}</div>
              <span className="status">{tx('lab.stapka_2', { p0: step + 1, n: probes.length })}</span>
            </div>
            <Reset onClick={() => update(defaults(slug))} />
          </div>
          <ArithmeticInputs
            slug={slug}
            values={inputs}
            labels={labels}
            change={(key, value) =>
              update({
                inputs: { ...inputs, [key]: value },
                step: key === 'op' && value !== inputs.op ? 0 : step,
              })
            }
          />
          <div className="row spread">
            <span className="unit">{labels.result}</span>
            <strong className="wire-value">{value}</strong>
          </div>
          {diagram && (
            <AdderDiagram
              title={t(`mod:arithmetic:${slug}.name`)}
              stage={diagram}
              step={stage ? step : -1}
            />
          )}
          <div className="wires">
            {probes.map(({ input, gate, output }, i) => (
              <button
                key={i}
                data-step={i}
                aria-current={step === i ? 'step' : undefined}
                onClick={() => go(i)}
              >
                <span>{input}</span>
                <b>{gate}</b>
                <span>{output}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="explain">
        <div className="msg" aria-live={playing ? 'off' : 'polite'} aria-atomic="true">
          <h3>
            {probe.input} → {probe.gate} → {probe.output}
          </h3>
          <p>{probe.detail}</p>
        </div>
        <Playback step={step} last={last} playing={playing} go={go} toggle={toggle} />
      </div>
    </section>
  );
}
