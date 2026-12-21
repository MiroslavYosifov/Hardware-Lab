import { cat, joined } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function parallelThreads(kit: LabKit) {
  const { tx, fmt, range, stats, reset, box, stack, row, sbar, stage, p, sel, nodes, defaultQ, lesson } =
    kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('parallel-threads.name'),
    tx('parallel-threads.title'),
    tx('parallel-threads.lead'),
    { mode: 0, heavy: 6 },
    () => {
      const { mode, heavy: h } = s,
        seq = mode ? 'AAAAAAAABBBBBBBB' : 'ABABABABABABABAB';
      let cost = 0;
      const groups = [0, 1].map(g => {
        const a = seq.slice(8 * g, 8 * g + 8),
          c = Number(a.includes('A')) * h + Number(a.includes('B')) * 2;
        cost += c;
        return stage(
          cat(
            sbar(tx('parallel-threads.grupa') + (g + 1), tx('parallel-threads.stapki', { n: c })),
            joined(
              ['A', 'B'].map(k =>
                a.includes(k)
                  ? cat(
                      <div className="cue">
                        {tx('parallel-threads.pat', { k, p0: k === 'A' ? h : 2 })}
                      </div>,
                      nodes(
                        [...a].map(v => [
                          v === k ? k : '·',
                          v === k ? (k === 'A' ? 'live' : 'sky') : 'dead',
                        ]),
                      ),
                    )
                  : '',
              ),
              '',
            ),
          ),
        );
      });
      const occ = (h + 2) / cost;
      return box(
        stack(
          row(
            sel(
              'mode',
              [tx('parallel-threads.smeseni'), tx('parallel-threads.grupirani')],
              tx('parallel-threads.razpredelenie'),
            ),
            reset(),
          ),
          range('heavy', tx('parallel-threads.operatsii_po_pat_a'), 1, 12),
          ...groups,
          stats(
            [tx('parallel-threads.polezni_operatsii'), 8 * (h + 2)],
            [tx('parallel-threads.grupovi_stapki'), cost],
            [tx('parallel-threads.aktivni_pozitsii'), fmt(100 * occ, 1) + '%', 'mint'],
          ),
        ),
        mode
          ? tx('parallel-threads.vsyaka_grupa_vzema_edin_pat')
          : tx('parallel-threads.dvata_patya_se_izpalnyavat_s'),
        tx('parallel-threads.tochkata_e_neaktivna'),
      );
    },
    [tx('parallel-threads.why.title'), tx('parallel-threads.why.body')],
    tx('parallel-threads.try'),
    [
      tx('parallel-threads.extra.title'),
      p(tx('parallel-threads.extra.body.0'), tx('parallel-threads.extra.body.1')),
    ],
    defaultQ(
      tx('parallel-threads.quiz.question'),
      ['6', '4', '8'],
      2,
      tx('parallel-threads.quiz.feedback.0'),
      tx('parallel-threads.quiz.feedback.1'),
      tx('parallel-threads.quiz.feedback.2'),
    ),
  );
}
