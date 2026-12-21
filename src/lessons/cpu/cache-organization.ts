import { cat } from '../../engines/shared/markup';
import type { LabKit, State } from '../types';
export default function cacheOrganization(kit: LabKit) {
  const { tx, stats, tools, strip, box, stack, row, cue, sbar, stage, p, sel, nodes, defaultQ, lesson } =
    kit;
  let s: State;
  kit.bind(state => {
    s = state;
  });
  lesson(
    tx('cache-organization.name'),
    tx('cache-organization.title'),
    tx('cache-organization.lead'),
    { step: 0, ways: 1, dist: 256 },
    () => {
      const { step: t, ways: w, dist: d } = s,
        sets = 4 / w,
        slots: (number | null)[] = Array(4).fill(null),
        age: number[] = Array(4).fill(-1),
        history: {
          a: number;
          set: number;
          tag: number;
          hit: boolean;
          prev: number | null;
          ix: number;
        }[] = [],
        seq = Array.from({ length: 8 }, (_, i) => (i % 2 ? d : 0));
      seq.slice(0, t).forEach((a, i) => {
        const block = a / 64,
          set = block % sets,
          tag = Math.floor(block / sets),
          ids = Array.from({ length: w }, (_, j) => set * w + j);
        const found = ids.find(k => slots[k] === a),
          hit = found !== undefined;
        const ix = found ?? ids.reduce((x, y) => (age[x] < age[y] ? x : y));
        const prev = slots[ix];
        slots[ix] = a;
        age[ix] = i;
        history.push({ a, set, tag, hit, prev, ix });
      });
      const e = history.at(-1),
        hits = history.filter(x => x.hit).length;
      return box(
        stack(
          row(
            sel(
              'ways',
              [
                [1, tx('cache-organization.direkten')],
                [2, '2-way'],
                [4, '4-way'],
              ],
              tx('cache-organization.asotsiativnost'),
            ),
            sel(
              'dist',
              [
                [64, '+64 B'],
                [128, '+128 B'],
                [256, '+256 B'],
              ],
              tx('cache-organization.adres_b'),
            ),
          ),
          stage(
            cat(
              sbar(
                'A = 0 B · B = ' + d + ' B',
                (sets === 1 ? tx('cache-organization.1_grupa') : sets + tx('cache-organization.grupi')) +
                  ' × ' +
                  w,
              ),
              nodes(
                slots.map((v, i) => [
                  v === null ? '·' : v === 0 ? 'A' : 'B',
                  i === e?.ix ? 'hot' : v === null ? 'dead' : 'live',
                  tx('cache-organization.grupa') + Math.floor(i / w),
                ]),
              ),
              cue(tx('cache-organization.grupa_adres_64_zakragleno')),
            ),
          ),
          strip(
            seq.map(x => (x ? 'B' : 'A')),
            history.map(x => (x.hit ? 'hit' : 'miss')),
          ),
          stats(
            [tx('cache-organization.popadeniya'), hits, 'mint'],
            [tx('cache-organization.propuski'), t - hits, 'gold'],
            [tx('cache-organization.kapatsitet'), '256 B'],
          ),
        ),
        !e
          ? tx('cache-organization.prazen_kesh')
          : e.hit
            ? tx('cache-organization.popadenie')
            : e.prev === null
              ? tx('cache-organization.parvo_zarezhdane')
              : tx('cache-organization.konflikt_i_izmestvane'),
        e
          ? tx('cache-organization.adres_b_popada_v_grupa_s', {
              p0: e.a,
              p1: e.set,
              p2: e.tag,
              p3: e.hit
                ? tx('cache-organization.liniyata_veche_e_tam')
                : e.prev === null
                  ? tx('cache-organization.ima_svobodno_myasto')
                  : tx('cache-organization.predishnata_liniya_za_adres') +
                    e.prev +
                    tx('cache-organization.b_se_izhvarlya'),
            })
          : tx('cache-organization.v_direktniya_kesh_vsyaka'),
        tools(8, { fast: true }),
      );
    },
    [tx('cache-organization.why.title'), tx('cache-organization.why.body')],
    tx('cache-organization.try'),
    [
      tx('cache-organization.extra.title'),
      p(tx('cache-organization.extra.body.0'), tx('cache-organization.extra.body.1')),
    ],
    defaultQ(
      tx('cache-organization.quiz.question'),
      ['64', '128', '256'],
      2,
      tx('cache-organization.quiz.feedback.0'),
      tx('cache-organization.quiz.feedback.1'),
      tx('cache-organization.quiz.feedback.2'),
    ),
    { max: () => 8, keepStep: ['ways', 'dist'] },
  );
}
