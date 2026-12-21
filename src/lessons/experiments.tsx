import { scoped } from '../core/i18n';
import type { ExperimentModels, LabKit } from './types';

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
export function addExperiments(E: LabKit, models: ExperimentModels) {
  const { fmt, lesson } = E;
  const number = (n: number) => fmt(n, 4);
  for (const [slug, model] of Object.entries(models)) {
    const { a, b, calculate, formula } = model;
    const field = (key: string) => E.tx(slug + '.' + key);
    const [name, first, second, metric, concept, investigate, section, solution] =
      experimentFields.map(field);
    const project = slug.endsWith('-project');
    const surface = a.map(x => b.map(y => calculate(x, y)));
    const variables = (x: number, y: number) => 'A = ' + number(x) + ' · B = ' + number(y);
    const substitute = (x: number, y: number) =>
      formula.replace(/decode_sRGB|[AB]/g, v =>
        v.length > 1 ? v : '(' + number(v === 'A' ? x : y) + ')',
      );
    const worked = (i: number, j: number) =>
      variables(a[i], b[j]) + ' → ' + substitute(a[i], b[j]) + ' ≈ ' + number(surface[i][j]);
    const equation = metric + ' = ' + formula;
    const experiment = { a, b, surface, first, second, metric, equation, substitute, variables };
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
      null,
      [ui('mechanism'), concept.split('. ').slice(1).join('. ') || concept],
      project ? investigate : ui('probe') + ' ' + variables(a[0], b[2]),
      [
        ui('matrix'),
        <>
          {E.p('A · ' + first + ' / B · ' + second + ' → ' + metric)}
          <div className="experiment-matrix">{matrix}</div>
        </>,
      ],
      [metric + ' · ' + variables(a[i], b[j]) + '?', choices, answer, choices.map(() => worked(i, j))],
      { group: section, study, project, experiment },
    );
  }
  return ui('guide');
}
