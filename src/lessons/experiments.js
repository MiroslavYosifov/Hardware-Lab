import { scoped } from '../core/i18n.ts';
import { projectTrace } from './project-traces.js';
import { esc } from '../engines/sim/kit.js';

const ui = scoped('ui:experiment.');
export const experimentFields = [
  'name',
  'first',
  'second',
  'metric',
  'concept',
  'investigate',
  'section',
  'solution',
];

// Calculate the entire response surface. The two slices through the selected
// point compare one factor at a time, keeping the other one fixed.
export function addExperiments(E, models) {
  let state;
  E.bind(next => {
    state = next;
  });
  const { fmt, stack, row, label, segment, reset, box, lesson, track, stage, cue } = E;
  const number = n => fmt(n, 4);
  for (const [slug, model] of Object.entries(models)) {
    const { a, b, calculate, formula } = model;
    const field = key => E.tx(slug + '.' + key);
    const [name, first, second, metric, concept, investigate, section, solution] =
      experimentFields.map(field);
    const project = slug.endsWith('-project');
    const surface = a.map(x => b.map(y => calculate(x, y)));
    const variables = (x, y) => 'A = ' + number(x) + ' · B = ' + number(y);
    const substitute = (x, y) =>
      formula.replace(/decode_sRGB|[AB]/g, v =>
        v.length > 1 ? v : '(' + number(v === 'A' ? x : y) + ')',
      );
    const worked = (i, j) =>
      variables(a[i], b[j]) + ' → ' + substitute(a[i], b[j]) + ' ≈ ' + number(surface[i][j]);
    const options = list => list.map(n => [n, number(n)]);
    const equation = metric + ' = ' + formula;
    function slice(axis, list, selected, results) {
      const bound = Math.max(...results.map(Math.abs), 1e-10);
      return stage(
        list
          .map((v, k) =>
            track(
              axis + ' = ' + number(v),
              number(results[k]),
              [[Math.abs(results[k]), v === selected ? 'green' : 'steel']],
              bound,
            ),
          )
          .join(''),
      );
    }
    function render() {
      const i = a.indexOf(state.a),
        j = b.indexOf(state.b);
      const compareA = state.axis === 0;
      const comparison = compareA
        ? slice(
            'A',
            a,
            state.a,
            surface.map(line => line[j]),
          )
        : slice('B', b, state.b, surface[i]);
      const value = surface[i][j];
      return box(
        stack(
          row(label(ui('model')), reset()),
          row(label('A · ' + first), segment('a', options(a), first)),
          row(label('B · ' + second), segment('b', options(b), second)),
          row(label(metric), '<strong class="experiment-value">' + number(value) + '</strong>'),
          cue(esc(substitute(state.a, state.b))),
          row(
            label(ui('vary')),
            segment(
              'axis',
              [
                [0, 'A'],
                [1, 'B'],
              ],
              ui('vary'),
            ),
          ),
          comparison,
          cue(
            ui('hold') +
              ' ' +
              (compareA ? 'B = ' + number(state.b) : 'A = ' + number(state.a)) +
              (surface.flat().some(v => v < 0) ? ' · ' + ui('magnitude') : ''),
          ),
          project ? projectTrace(E, slug, state.mode) : '',
        ),
        esc(equation),
        ui('delta') + ' ' + number(value - surface[0][0]) + ' · ' + variables(a[0], b[0]),
      );
    }

    // Distractors are real outcomes for different inputs. Compare rounded
    // display values so every question has exactly one distinguishable answer.
    const index = E.lessons.length;
    const i = (index % 2) + 1,
      j = index % 2 ? index % 3 : 0;
    const correct = number(surface[i][j]);
    const choices = [...new Set(surface.flat().map(number))].filter(v => v !== correct).slice(-2);
    const answer = index % 3;
    choices.splice(answer, 0, correct);
    const study = {
      title: name,
      theory: concept,
      formula: equation,
      example: worked(0, 0),
      task: investigate,
      solution,
      research: ui('sensitivity'),
    };
    const matrix = E.table(
      ['A / B', ...b.map(number)],
      surface.map((line, k) => [number(a[k]), ...line.map(number)]),
    );
    lesson(
      name,
      name,
      concept.split('. ')[0] + (concept.includes('. ') ? '.' : ''),
      { a: a[1], b: b[1], axis: 0, mode: 0 },
      render,
      [ui('mechanism'), concept.split('. ').slice(1).join('. ') || concept],
      project ? investigate : ui('probe') + ' ' + variables(a[0], b[2]),
      [
        ui('matrix'),
        E.p('A · ' + first + ' / B · ' + second + ' → ' + metric) +
          '<div class="experiment-matrix">' +
          matrix +
          '</div>',
      ],
      [metric + ' · ' + variables(a[i], b[j]) + '?', choices, answer, choices.map(() => worked(i, j))],
      { group: section, study, project },
    );
  }
  return ui('guide');
}
