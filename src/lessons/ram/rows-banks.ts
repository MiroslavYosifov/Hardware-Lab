import { cat } from '../../engines/shared/markup';
import type { LabKit, Markup, State } from '../types';
export default function rowsBanks(kit: LabKit) {
  const {
    tx,
    fmt,
    stats,
    tools,
    strip,
    box,
    legend,
    stack,
    row,
    status,
    sbar,
    stage,
    p,
    sel,
    nodes,
    duo,
    track,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('rows-banks.name'),
    tx('rows-banks.title'),
    tx('rows-banks.lead'),
    { step: 0, pattern: 0 },
    () => {
      const { step: t, pattern: p } = s,
        seq = Array.from({ length: 8 }, (_, i) => (p === 1 ? i >> 2 : i % 2)),
        open: (number | null)[] = [null, null],
        events: { r: number; bank: number; prev: number | null; cost: number }[] = [];
      seq.slice(0, t).forEach(r => {
        const bank = p === 2 ? r : 0,
          prev = open[bank],
          cost = prev === null ? 20 : prev === r ? 10 : 30;
        events.push({ r, bank, prev, cost });
        open[bank] = r;
      });
      const e = events.at(-1),
        time = events.reduce((a, b) => a + b.cost, 0),
        hits = events.filter(x => x.cost === 10).length;
      return box(
        stack(
          row(
            sel(
              'pattern',
              [tx('rows-banks.reduvane'), tx('rows-banks.grupirane'), tx('rows-banks.dve_banki')],
              tx('rows-banks.shema'),
            ),
            status(t + ' / 8'),
          ),
          duo(
            ...(open.map((r, b) =>
              stage(
                cat(
                  sbar(
                    tx('rows-banks.banka') + b,
                    r === null ? tx('rows-banks.zatvorena') : tx('rows-banks.red') + r,
                  ),
                  nodes([0, 1].map(i => [tx('rows-banks.red') + i, r === i ? 'live' : 'dead'])),
                ),
              ),
            ) as [Markup, Markup]),
          ),
          strip(
            seq.map(x => 'R' + x),
            events.map(e => (e.cost === 10 ? 'hit' : 'miss')),
          ),
          legend(
            ['PRE · 10 ns', 'amber'],
            ['ACT · 10 ns', 'ocean'],
            [tx('rows-banks.read_danni_10_ns'), 'green'],
          ),
          track(
            tx('rows-banks.posledno_chetene'),
            (e?.cost || 0) + ' ns',
            [
              [e?.cost === 30 ? 10 : 0, 'amber'],
              [(e?.cost ?? 0) >= 20 ? 10 : 0, 'ocean'],
              [e ? 10 : 0, 'green'],
            ],
            30,
          ),
          stats(
            [tx('rows-banks.savpadeniya'), hits],
            [tx('rows-banks.obshto'), time + ' ns', 'mint'],
            [tx('rows-banks.sredno'), t ? fmt(time / t) + ' ns' : '—'],
          ),
        ),
        !e
          ? tx('rows-banks.nyama_aktiven_red')
          : e.cost === 10
            ? tx('rows-banks.popadenie_v_otvoren_red')
            : e.cost === 20
              ? tx('rows-banks.parvo_aktivirane')
              : tx('rows-banks.konflikt_na_redove'),
        !e
          ? tx('rows-banks.procheti_parvite_dve')
          : tx('rows-banks.v_banka', {
              p0: e.bank,
              p1:
                e.cost === 30
                  ? tx('rows-banks.zatvaryame_stariya_red_pre')
                  : e.cost === 10
                    ? tx('rows-banks.red') + e.r + tx('rows-banks.e_aktiven_i_mozhem_vednaga')
                    : tx('rows-banks.aktivirame_red') + e.r + tx('rows-banks.posle_izdavame_read'),
            }),
        tools(8, { fast: true }),
      );
    },
    [tx('rows-banks.why.title'), tx('rows-banks.why.body')],
    tx('rows-banks.try'),
    [tx('rows-banks.extra.title'), p(tx('rows-banks.extra.body.0'), tx('rows-banks.extra.body.1'))],
    defaultQ(
      tx('rows-banks.quiz.question'),
      ['30 ns', '50 ns', '60 ns'],
      2,
      tx('rows-banks.quiz.feedback.0'),
      tx('rows-banks.quiz.feedback.1'),
      tx('rows-banks.quiz.feedback.2'),
    ),
    { max: () => 8, keepStep: ['pattern'], delay: 1500 },
  );
}
