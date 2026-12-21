import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function twoCores(kit: LabKit) {
  const {
    tx,
    arr,
    stats,
    tools,
    strip,
    box,
    M,
    B,
    F,
    N,
    stack,
    row,
    sbar,
    stage,
    code,
    p,
    sel,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('two-cores.name'),
    tx('two-cores.title'),
    tx('two-cores.lead'),
    { step: 0, gap: 4, alt: 0 },
    () => {
      const { step: t, gap: g, alt: a } = s,
        seq = a ? 'AAAABBBB' : 'ABABABAB',
        own = ['—', '—'],
        counts = [0, 0],
        hist = [],
        words = g / 4;
      for (const who of seq.slice(0, t)) {
        const j = Number(who === 'B'),
          idx = j && g === 64 ? 1 : 0,
          old = own[idx];
        hist.push({ who, idx, switch: old !== '—' && old !== who });
        own[idx] = who;
        counts[j]++;
      }
      const e = hist.at(-1),
        moves = hist.filter(x => x.switch).length;
      return box(
        stack(
          row(
            sel(
              'gap',
              [
                [4, tx('two-cores.sasedni')],
                [64, tx('two-cores.na_64_b')],
              ],
              tx('two-cores.razstoyanie'),
            ),
            sel('alt', [tx('two-cores.reduvane'), tx('two-cores.na_grupi')], tx('two-cores.grafik')),
          ),
          code(
            <>
              Atomics.add(view, 0, 1)　 // A<br />
              {'Atomics.add(view, '}
              {words}, 1)　 // B
            </>,
          ),
          ...[0, 1].map(i =>
            stage(
              cat(
                sbar(
                  tx('two-cores.liniya') + i + ' · ' + 64 * i + '–' + (64 * i + 63) + ' B',
                  tx('two-cores.sobstvenik') + own[i],
                ),
                <div className="numbers" style={{ '--n': '16' }}>
                  {arr(16, j => {
                    const x = i * 16 + j;
                    return (
                      <span
                        style={{
                          display: 'grid',
                          placeItems: 'center',
                          minHeight: '26px',
                          background: `${x === 0 ? M : x === words ? B : F}`,
                          color: `${N}`,
                          borderRadius: '3px',
                          font: '13px var(--mono)',
                        }}
                      >
                        {x === 0 ? 'A' : x === words ? 'B' : ''}
                      </span>
                    );
                  })}
                </div>,
              ),
            ),
          ),
          strip(
            [...seq],
            hist.map(e => (e.switch ? 'miss' : 'hit')),
          ),
          stats(
            [tx('two-cores.broyach_a'), counts[0]],
            [tx('two-cores.broyach_b'), counts[1]],
            [tx('two-cores.smeni'), moves, 'gold'],
          ),
        ),
        !e
          ? tx('two-cores.dve_razlichni_promenlivi')
          : e.switch
            ? tx('two-cores.smyana_na_sobstvenostta')
            : tx('two-cores.zapis_ot_yadro') + e.who,
        e
          ? tx('two-cores.za_zapis_v_liniya_yadro', {
              p0: e.idx,
              p1: e.who,
              p2: e.switch
                ? tx('two-cores.iziskva_prava_ot_drugoto')
                : tx('two-cores.ima_prava_sled_tazi_stapka'),
            })
          : tx('two-cores.parvoto_pridobivane_ne_se'),
        tools(8, { fast: true }),
      );
    },
    ['False sharing', tx('two-cores.why.body')],
    tx('two-cores.try'),
    [tx('two-cores.extra.title'), p(tx('two-cores.extra.body.0'), tx('two-cores.extra.body.1'))],
    defaultQ(
      tx('two-cores.quiz.question'),
      ['3', '4', '0'],
      0,
      tx('two-cores.quiz.feedback.0'),
      tx('two-cores.quiz.feedback.1'),
      tx('two-cores.quiz.feedback.2'),
    ),
    { max: () => 8, keepStep: ['gap', 'alt'], delay: 1400 },
  );
}
