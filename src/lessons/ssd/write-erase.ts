import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function writeErase(kit: LabKit) {
  const {
    tx,
    fmt,
    stats,
    tools,
    box,
    legend,
    stack,
    row,
    label,
    status,
    stage,
    p,
    sel,
    nodes,
    duo,
    route,
    defaultQ,
    lesson,
  } = kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('write-erase.name'),
    tx('write-erase.title'),
    tx('write-erase.lead'),
    { step: 0, trim: 0 },
    () => {
      const { step: t, trim } = s,
        move = trim ? 1 : 2,
        copy = t >= 4 ? move : 0,
        host = Math.min(t, 2),
        nand = host + copy;
      const old = ['A', 'B', 'C', 'D'].map((l, i) => [
        t === 5 ? '·' : l,
        t === 5 ? 'dead' : (i < t && i < 2) || (i === 2 && trim && t >= 3) || t >= 4 ? 'stale' : 'live',
      ]);
      const fresh = [
        t >= 1 ? 'A′' : '·',
        t >= 2 ? 'B′' : '·',
        t >= 4 ? (trim ? 'D' : 'C') : '·',
        t >= 4 && !trim ? 'D' : '·',
      ].map(a => [a, a === '·' ? 'dead' : 'live']);
      const phases: [string, string][] = [
        [tx('write-erase.palen_blok'), tx('write-erase.a_b_c_i_d_sa_validni')],
        [tx('write-erase.nova_versiya_na_a'), tx('write-erase.ftl_zapisva_a_na_svobodno')],
        [tx('write-erase.nova_versiya_na_b'), tx('write-erase.starata_b_veche_e_nevalidna')],
        trim
          ? [tx('write-erase.trim_za_c'), tx('write-erase.operatsionnata_sistema')]
          : [tx('write-erase.c_ostava_nuzhna'), tx('write-erase.bez_podskazka_za')],
        [
          tx('write-erase.sabirane_na_validnite'),
          tx('write-erase.kontrolerat_kopira_i', {
            p0: trim ? tx('write-erase.samo_d') : tx('write-erase.c_i_d'),
            move,
          }),
        ],
        [tx('write-erase.iztrivane_na_blok_0'), tx('write-erase.edna_operatsiya_po_iztrivane')],
      ];
      return box(
        stack(
          row(
            sel(
              'trim',
              [tx('write-erase.zapazi_c'), tx('write-erase.trim_za_c')],
              tx('write-erase.sadba_na_c'),
            ),
            status(tx('write-erase.waf_nand_host')),
          ),
          duo(
            stage(cat(label(tx('write-erase.blok_0')), nodes(old))),
            stage(cat(label(tx('write-erase.blok_1')), nodes(fresh))),
          ),
          legend(
            [tx('write-erase.validna'), 'green'],
            [tx('write-erase.nevalidna'), 'amber'],
            [tx('write-erase.svobodna'), 'steel'],
          ),
          route(
            [
              tx('write-erase.start'),
              'A′',
              'B′',
              'C',
              tx('write-erase.kopie'),
              tx('write-erase.iztriy'),
            ],
            t,
          ),
          stats(
            [tx('write-erase.ot_hosta'), host],
            [tx('write-erase.v_nand'), nand],
            ['WAF', host ? fmt(nand / host) + '×' : '—', 'mint'],
          ),
        ),
        ...phases[t],
        tools(5),
      );
    },
    [tx('write-erase.why.title'), tx('write-erase.why.body')],
    tx('write-erase.try'),
    [tx('write-erase.extra.title'), p(tx('write-erase.extra.body.0'), tx('write-erase.extra.body.1'))],
    defaultQ(
      tx('write-erase.quiz.question'),
      ['0,5×', '3×', '1,5×'],
      2,
      tx('write-erase.quiz.feedback.0'),
      tx('write-erase.quiz.feedback.1'),
      tx('write-erase.quiz.feedback.2'),
    ),
    { max: () => 5, keepStep: ['trim'], delay: 2800 },
  );
}
