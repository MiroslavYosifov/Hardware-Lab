import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function branchPrediction(kit: LabKit) {
  const {
    tx,
    range,
    stats,
    tools,
    strip,
    box,
    legend,
    stack,
    row,
    label,
    cue,
    sbar,
    stage,
    p,
    sel,
    nodes,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  function guesses() {
    const seq = ['111111000000', '101010101010', '111011101110'][s.mode];
    let x = s.bits === 1 ? 0 : 1;
    return [...seq].map(v => {
      const guess = x >= (s.bits === 1 ? 1 : 2),
        hit = +guess === +v,
        old = x;
      x = s.bits === 1 ? +v : Math.max(0, Math.min(3, x + (+v ? 1 : -1)));
      return { v: +v, hit, guess: +guess, x, old };
    });
  }
  lesson(
    tx('branch-prediction.name'),
    tx('branch-prediction.title'),
    tx('branch-prediction.lead'),
    { mode: 0, step: 0, bits: 1, penalty: 4 },
    () => {
      const { step: t, bits: b } = s,
        h = guesses(),
        past = h.slice(0, t),
        e = past.at(-1),
        miss = past.filter(x => !x.hit).length,
        cur = e?.x ?? b - 1;
      return box(
        stack(
          row(
            sel(
              'mode',
              [
                tx('branch-prediction.na_grupi'),
                tx('branch-prediction.reduvane'),
                tx('branch-prediction.tsikal'),
              ],
              tx('branch-prediction.vhod'),
            ),
            sel(
              'bits',
              [
                [1, tx('branch-prediction.1_bit')],
                [2, tx('branch-prediction.2_bita')],
              ],
              tx('branch-prediction.prediktor'),
            ),
          ),
          range('penalty', tx('branch-prediction.penalty'), 1, 20),
          sbar(tx('branch-prediction.realen_rezultat_1_oznachava'), t + ' / 12'),
          strip(
            h.map(x => x.v),
            past.map(x => (x.hit ? 'hit' : 'miss')),
          ),
          legend([tx('branch-prediction.vyarno'), 'green'], [tx('branch-prediction.greshno'), 'amber']),
          stage(
            cat(
              label(tx('branch-prediction.sastoyanie_sled_stapkata')),
              nodes(
                (b === 1 ? ['0', '1'] : ['00', '01', '10', '11']).map((v, i) => [
                  v,
                  i === cur ? 'hot' : '',
                  i < b ? tx('branch-prediction.bez_skok') : tx('branch-prediction.skok'),
                ]),
              ),
              cue(
                b === 1
                  ? tx('branch-prediction.pomni_posledniya_rezultat')
                  : tx('branch-prediction.pri_skok_uvelichava_broyacha'),
              ),
            ),
          ),
          stats(
            [tx('branch-prediction.vyarno'), t - miss],
            [tx('branch-prediction.greshki'), miss, 'gold'],
            [tx('branch-prediction.zagubeni_taktove'), miss * s.penalty],
          ),
        ),
        e
          ? tx('branch-prediction.prognoza_rezultat', { p0: e.guess, p1: e.v })
          : tx('branch-prediction.sledvashtata_prognoza_e_0'),
        e
          ? (e.hit
              ? tx('branch-prediction.yadroto_e_tragnalo_po')
              : tx('branch-prediction.rabotata_po_greshniya_pat_se', { n: s.penalty })) +
              tx('branch-prediction.sledvashta_prognoza_pri_nov') +
              Number(cur >= b) +
              '.'
          : tx('branch-prediction.zapochvame_ot_bez_skok_pri'),
        tools(12, { fast: true }),
      );
    },
    [tx('branch-prediction.why.title'), tx('branch-prediction.why.body')],
    tx('branch-prediction.try'),
    [
      tx('branch-prediction.extra.title'),
      p(tx('branch-prediction.extra.body.0'), tx('branch-prediction.extra.body.1')),
    ],
    defaultQ(
      tx('branch-prediction.quiz.question'),
      ['0', '1', tx('branch-prediction.quiz.options.2')],
      1,
      tx('branch-prediction.quiz.feedback.0'),
      tx('branch-prediction.quiz.feedback.1'),
      tx('branch-prediction.quiz.feedback.2'),
    ),
    { max: () => 12, keepStep: ['bits', 'mode', 'penalty'], delay: 1050 },
  );
}
