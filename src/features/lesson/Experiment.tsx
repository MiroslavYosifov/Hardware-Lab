import { scoped } from '../../core/i18n';
import { fmt } from '../../engines/shared/format.js';
import { projectTrace } from '../../lessons/project-traces.js';
import { Icon } from '../../components/ui/Icon';
import type { Experiment as Model } from './course';
const tx = scoped('ui:');

const number = (n: number) => fmt(n, 4);
function Options({
  label,
  name,
  options,
  selected,
}: {
  label: string;
  name: string;
  options: [number, string][];
  selected: number;
}) {
  return (
    <div className="segments" role="group" aria-label={label}>
      {options.map(([value, text]) => (
        <button key={value} data-k={name} data-v={value} aria-pressed={selected === value}>
          {text}
        </button>
      ))}
    </div>
  );
}
function Project({ slug, mode }: { slug: string; mode: number }) {
  const { headers, rows, left, right, note } = projectTrace(slug, mode);
  return (
    <div className="plate stack sm ">
      <div className="row spread">
        <span className="unit">{tx('experiment.reference')}</span>
        <Options
          name="mode"
          label={tx('experiment.reference')}
          options={[
            [0, left],
            [1, right],
          ]}
          selected={mode}
        />
      </div>
      <div className="project-table" role="region" tabIndex={0} aria-label={tx('experiment.reference')}>
        <table>
          <thead>
            <tr>
              {headers.map((value: string, i: number) => (
                <th key={i}>{value}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row: (string | number)[], i: number) => (
              <tr key={i}>
                {row.map((value, j) => (
                  <td key={j}>{typeof value === 'number' ? fmt(value, 2) : value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="cue">{note}</div>
    </div>
  );
}
export function Experiment({
  model,
  state,
  project,
}: {
  model: Model;
  state: Record<string, number>;
  project?: string;
}) {
  const { surface, a, b, metric, first, second } = model;
  const i = a.indexOf(state.a),
    j = b.indexOf(state.b);
  const axis = state.axis === 0 ? 'A' : 'B';
  const results = axis === 'A' ? surface.map(row => row[j]) : surface[i];
  const bound = Math.max(...results.map(Math.abs), 1e-10);
  const reset = tx('lab.nachalni_nastroyki');
  return (
    <section className="labbox" aria-label={tx('lab.interaktiven_model')}>
      <div className="dark ">
        <div className="stack">
          <div className="row spread">
            <span className="unit">{tx('experiment.model')}</span>
            <button className="icon" data-act="reset" title={reset} aria-label={reset}>
              <Icon name="reset" size={17} />
            </button>
          </div>
          {(['a', 'b'] as const).map(key => {
            const title = key === 'a' ? first : second;
            return (
              <div className="row spread" key={key}>
                <span className="unit">
                  {key.toUpperCase()} · {title}
                </span>
                <Options
                  name={key}
                  label={title}
                  options={model[key].map(n => [n, number(n)])}
                  selected={state[key]}
                />
              </div>
            );
          })}
          <div className="row spread">
            <span className="unit">{metric}</span>
            <strong className="experiment-value">{number(surface[i][j])}</strong>
          </div>
          <div className="cue">{model.substitute(state.a, state.b)}</div>
          <div className="row spread">
            <span className="unit">{tx('experiment.vary')}</span>
            <Options
              name="axis"
              label={tx('experiment.vary')}
              options={[
                [0, 'A'],
                [1, 'B'],
              ]}
              selected={state.axis}
            />
          </div>
          <div className="plate stack sm ">
            {(axis === 'A' ? a : b).map((v, k) => {
              const label = axis + ' = ' + number(v),
                value = number(results[k]);
              return (
                <div className="track" key={k}>
                  <div className="scene-label">
                    <span>{label}</span>
                    <b>{value}</b>
                  </div>
                  <div className="band" role="img" aria-label={label + ' ' + value}>
                    <i
                      className={v === state[axis.toLowerCase()] ? 'green' : 'steel'}
                      style={{ width: (100 * Math.abs(results[k])) / bound + '%' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="cue">
            {tx('experiment.hold')} {axis === 'A' ? 'B = ' + number(state.b) : 'A = ' + number(state.a)}
            {surface.flat().some(v => v < 0) ? ' · ' + tx('experiment.magnitude') : ''}
          </div>
          {project && <Project slug={project} mode={state.mode} />}
        </div>
      </div>
      <div className="explain">
        <div className="msg" aria-live="polite" aria-atomic="true">
          <h3>{model.equation}</h3>
          <p>
            {tx('experiment.delta')} {number(surface[i][j] - surface[0][0])} ·{' '}
            {model.variables(a[0], b[0])}
          </p>
        </div>
      </div>
    </section>
  );
}
