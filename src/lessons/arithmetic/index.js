import { bits, operations, signed, trace } from './model.js';

const initial = {
  signal: { voltage: 18 },
  threshold: { voltage: 14 },
  switch: { a: 0 },
  and: {},
  or: {},
  xor: {},
  sum: {},
  carry: {},
  'half-adder': {},
  'full-adder': { cin: 1 },
  'two-bits': { a: 1, b: 1 },
  byte: { a: 15 },
  subtract: { a: 5, b: 3 },
  overflow: { a: 127 },
  alu: { a: 9, b: 5 },
};

function circuit(probes, step) {
  return (
    '<div class="wires">' +
    probes
      .map(
        ({ input, gate, output }, i) =>
          `<button data-step="${i}" ${step === i ? 'aria-current="step"' : ''}>
      <span>${input}</span><b>${gate}</b><span>${output}</span>
    </button>`,
      )
      .join('') +
    '</div>'
  );
}

// Junction dots mark fan-out. Crossing wires without a dot are independent.
function adder(E, stage, step, title) {
  if (!stage) return '';
  const { a, b, cin, p, g, h, sum, carry } = stage;
  const full = cin !== undefined;
  const { svg, line, dot, rect, txt, M, B, W, G, N } = E;
  const color = v => (v ? M : B);
  const net = (path, v, i) => line(path, color(v), step === i ? 4 : 2);
  const gate = (x, y, name, i) =>
    rect(x, y, 62, 38, N, step === i ? G : W, 7, step === i ? 3 : 1) +
    txt(x + 31, y + 25, name, step === i ? G : W, 18);
  const input = (x, y, name, v) => txt(x, y, name + '=' + v, color(v), 18);
  const left =
    input(26, 35, 'A', a) +
    input(26, 59, 'B', b) +
    net('M47 29H100 M62 29V131H100', a) +
    dot(62, 29, 4, color(a)) +
    net('M47 53H100 M82 53V155H100', b) +
    dot(82, 53, 4, color(b)) +
    gate(100, 22, 'XOR', 0) +
    gate(100, 124, 'AND', 1);
  if (!full)
    return svg(
      270,
      184,
      title,
      left +
        net('M162 41H212', p, 0) +
        input(238, 47, 'S', p) +
        net('M162 143H212', g, 1) +
        input(238, 149, 'C', g),
      'adder-map',
    );
  return svg(
    468,
    184,
    title,
    left +
      net('M162 41H206V29H250 M206 41V92H250', p, 0) +
      dot(206, 41, 4, color(p)) +
      input(184, 28, 'P', p) +
      input(164, 81, 'Ci', cin) +
      net('M192 75H230V53H250 M230 75V116H250', cin) +
      dot(230, 75, 4, color(cin)) +
      gate(250, 22, 'XOR', 2) +
      gate(250, 85, 'AND', 3) +
      net('M312 41H412', sum, 2) +
      input(438, 47, 'S', sum) +
      net('M162 143H334V140H346', g, 1) +
      input(203, 166, 'G', g) +
      net('M312 104H325V116H346', h, 3) +
      input(336, 91, 'H', h) +
      gate(346, 109, 'OR', 4) +
      net('M408 128H421', carry, 4) +
      input(444, 134, 'C', carry),
    'adder-map',
  );
}

export default function define(E) {
  const { tx, segment, range, label, row, reset, stack, box, tools, stepHead } = E;
  let state;
  E.bind(s => {
    state = s;
  });
  const groups = [tx('_.signals'), tx('_.gates'), tx('_.addition'), tx('_.words')];
  const labels = {
    ground: tx('_.ground'),
    voltage: tx('_.voltage'),
    unknown: tx('_.unknown'),
    level: tx('_.level'),
    on: tx('_.on'),
    off: tx('_.off'),
    invert: tx('_.invert'),
    nand: tx('_.nand'),
    nor: tx('_.nor'),
    not: tx('_.not'),
    or: tx('_.or'),
    and: tx('_.and'),
    parity: tx('_.parity'),
    generate: tx('_.generate'),
    propagate: tx('_.propagate'),
    merge: tx('_.merge'),
    complement: tx('_.complement'),
    stage: tx('_.stage'),
    overflow: tx('_.overflow'),
    parallel: tx('_.parallel'),
    select: tx('_.select'),
  };

  define.slugs.forEach((slug, i) => {
    const t = key => tx(slug + '.' + key);
    const group = groups[i < 3 ? 0 : i < 6 ? 1 : i < 10 ? 2 : 3];
    const model = () => trace(slug, state, labels);
    const width = slug === 'two-bits' ? 2 : 8;
    const bit = (key, name) =>
      row(
        label(name),
        segment(
          key,
          [
            [0, '0'],
            [1, '1'],
          ],
          name,
        ),
      );
    const operand = key =>
      range(
        key,
        key.toUpperCase(),
        0,
        2 ** width - 1,
        1,
        '',
        n =>
          bits(n, width) +
          ' · ' +
          n +
          (['overflow', 'alu'].includes(slug) ? ' (' + signed(n) + ')' : ''),
      );
    function inputs() {
      if ('voltage' in initial[slug])
        return range('voltage', tx('_.source'), 0, 33, 1, ' V', n => (n / 10).toFixed(1));
      if (slug === 'switch') return bit('a', 'G');
      if (i < 10)
        return row(bit('a', 'A'), bit('b', 'B'), slug === 'full-adder' ? bit('cin', 'Ci') : '');
      return stack(
        slug === 'alu'
          ? segment(
              'op',
              operations.map((name, i) => [i, name]),
              tx('_.operation'),
            )
          : '',
        operand('a'),
        operand('b'),
      );
    }
    function render() {
      const { probes, value, stage } = model();
      const probe = probes[state.step];
      const display =
        slug === 'signal' || slug === 'threshold'
          ? `<div class="volt-scale"><i style="left:${(state.voltage / 33) * 100}%"></i></div>` +
            row(label('0 V'), label('0.8 V'), label('2.0 V'), label('3.3 V'))
          : '';
      return box(
        stack(
          row(stepHead(tx('_.probe'), probes.length), reset()),
          inputs(),
          display,
          row(label(tx('_.result')), `<strong class="wire-value">${value}</strong>`),
          adder(E, stage ?? probe.stage, stage ? state.step : -1, t('name')),
          circuit(probes, state.step),
        ),
        probe.input + ' → ' + probe.gate + ' → ' + probe.output,
        probe.detail,
        tools(probes.length - 1, { fast: true }),
        'logic-board',
      );
    }
    E.lesson(
      t('name'),
      t('title'),
      t('lead'),
      { step: 0, a: 1, b: 1, cin: 0, op: 0, ...initial[slug] },
      render,
      [tx('_.why'), t('why')],
      t('task'),
      [tx('_.example'), E.p(t('example'))],
      [
        t('question'),
        [t('choices.0'), t('choices.1'), t('choices.2')],
        Number(t('correct')),
        [t('reason'), t('reason'), t('reason')],
      ],
      {
        group,
        max: () => model().probes.length - 1,
        delay: 3200,
        keepStep: ['a', 'b', 'cin', 'voltage'],
      },
    );
  });

  return {
    topic: tx('course.topic'),
    intro: tx('course.intro'),
    terms: [
      ['S', tx('course.sum')],
      ['C', tx('course.carry')],
      ['FA', tx('course.fa')],
      ['V', tx('course.v')],
      ['Z', tx('course.z')],
    ],
    refs: [['Nand2Tetris · Boolean Arithmetic', 'https://www.nand2tetris.org/project02']],
    final: [tx('course.final.0'), tx('course.final.1'), tx('course.final.2')],
  };
}
define.slugs = Object.keys(initial);
define.lessonFields = [
  'name',
  'title',
  'lead',
  'why',
  'task',
  'example',
  'question',
  'choices.0',
  'choices.1',
  'choices.2',
  'correct',
  'reason',
];
